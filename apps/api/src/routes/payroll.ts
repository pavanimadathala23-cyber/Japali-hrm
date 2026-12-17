import { Router } from 'express';
import {
  AttendanceStatus,
  computePayslipAmounts,
  hasPermission,
  runPayrollSchema,
  upsertSalaryStructureSchema,
} from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { recordAuditLog } from '../lib/audit.js';
import { createPresignedDownloadUrl, uploadBufferToS3 } from '../lib/s3.js';
import { generatePayslipPdfBuffer } from '../lib/payslipPdf.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const payrollRouter = Router();

payrollRouter.use(authenticate);

payrollRouter.put('/structures', requirePermission('payroll:manage'), async (req, res, next) => {
  try {
    const input = upsertSalaryStructureSchema.parse(req.body);
    const employee = await prisma.employee.findUnique({ where: { id: input.employeeId } });
    if (!employee) throw new AppError(404, 'EMPLOYEE_NOT_FOUND', 'Employee not found');

    const structure = await prisma.salaryStructure.upsert({
      where: { employeeId: employee.id },
      update: {
        basicPay: input.basicPay,
        hra: input.hra,
        allowances: input.allowances,
        fixedDeductions: input.fixedDeductions,
        overtimeHourlyRate: input.overtimeHourlyRate,
      },
      create: {
        companyId: employee.companyId,
        employeeId: employee.id,
        basicPay: input.basicPay,
        hra: input.hra,
        allowances: input.allowances,
        fixedDeductions: input.fixedDeductions,
        overtimeHourlyRate: input.overtimeHourlyRate,
      },
    });

    res.status(200).json({ success: true, data: structure });
  } catch (err) {
    next(err);
  }
});

payrollRouter.post('/run', requirePermission('payroll:manage'), async (req, res, next) => {
  try {
    const input = runPayrollSchema.parse(req.body);
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    if (!companyId) throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');

    const start = new Date(Date.UTC(input.year, input.month - 1, 1));
    const end = new Date(Date.UTC(input.year, input.month, 0));
    const workingDaysInMonth = end.getUTCDate();

    const structures = await prisma.salaryStructure.findMany({ where: { companyId } });
    const run = await prisma.payrollRun.create({
      data: {
        companyId,
        year: input.year,
        month: input.month,
        status: 'FINALIZED',
        runById: req.user!.sub,
        finalizedAt: new Date(),
      },
    });

    let totalNetPay = 0;
    const payslips = [];

    for (const s of structures) {
      const attendance = await prisma.attendanceRecord.findMany({
        where: { employeeId: s.employeeId, date: { gte: start, lte: end } },
      });

      const overtimeMinutes = attendance.reduce((sum, r) => sum + r.overtimeMinutes, 0);
      const unpaidAbsentDays = attendance.filter((r) => r.status === AttendanceStatus.ABSENT).length;
      const bonus = input.bonusesByEmployeeId?.[s.employeeId] ?? 0;

      const amounts = computePayslipAmounts({
        basicPay: s.basicPay,
        hra: s.hra,
        allowances: s.allowances,
        fixedDeductions: s.fixedDeductions,
        overtimeHourlyRate: s.overtimeHourlyRate,
        overtimeMinutes,
        workingDaysInMonth,
        unpaidAbsentDays,
        bonus,
      });

      const emp = await prisma.employee.findUnique({ where: { id: s.employeeId } });
      const pdfStorageKey = `companies/${companyId}/payroll/${input.year}-${String(input.month).padStart(2, '0')}/${emp?.employeeCode ?? s.employeeId}.pdf`;

      if (emp) {
        const pdfBuf = await generatePayslipPdfBuffer({
          companyName: 'Japali',
          employeeCode: emp.employeeCode,
          employeeName: `${emp.firstName} ${emp.lastName}`,
          designation: emp.designation,
          year: input.year,
          month: input.month,
          ...amounts,
        });
        await uploadBufferToS3(pdfStorageKey, pdfBuf, 'application/pdf').catch(() => {
          // Non-fatal in offline/local tests without MinIO running
        });
      }

      const slip = await prisma.payslip.create({
        data: {
          payrollRunId: run.id,
          companyId,
          employeeId: s.employeeId,
          year: input.year,
          month: input.month,
          grossFixed: amounts.grossFixed,
          overtimePay: amounts.overtimePay,
          bonus: amounts.bonus,
          attendanceDeduction: amounts.attendanceDeduction,
          totalEarnings: amounts.totalEarnings,
          totalDeductions: amounts.totalDeductions,
          netPay: amounts.netPay,
          pdfStorageKey,
        },
      });
      totalNetPay += amounts.netPay;
      payslips.push(slip);
    }

    const updatedRun = await prisma.payrollRun.update({
      where: { id: run.id },
      data: { totalNetPay: Math.round(totalNetPay * 100) / 100 },
    });

    await recordAuditLog({
      companyId,
      actorId: req.user!.sub,
      action: 'PAYROLL_FINALIZED',
      entityType: 'PayrollRun',
      entityId: run.id,
      afterJson: { year: input.year, month: input.month, totalNetPay, count: payslips.length },
      ipAddress: req.ip,
    });

    res.status(201).json({ success: true, data: { run: updatedRun, payslips } });
  } catch (err) {
    next(err);
  }
});

payrollRouter.get('/runs', requirePermission('payroll:manage'), async (req, res, next) => {
  try {
    const runs = await prisma.payrollRun.findMany({
      where: { companyId: req.user!.companyId },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
      take: 24,
    });
    res.status(200).json({ success: true, data: runs });
  } catch (err) {
    next(err);
  }
});

payrollRouter.get('/payslips/me', requirePermission('payroll:read:self'), async (req, res, next) => {
  try {
    const payslips = await prisma.payslip.findMany({
      where: { employeeId: req.user!.employeeId },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
      take: 24,
    });
    res.status(200).json({ success: true, data: payslips });
  } catch (err) {
    next(err);
  }
});

payrollRouter.get('/payslips/:id/download-url', async (req, res, next) => {
  try {
    const slip = await prisma.payslip.findUnique({ where: { id: req.params.id } });
    if (!slip) throw new AppError(404, 'PAYSLIP_NOT_FOUND', 'Payslip not found');

    const isOwner = slip.employeeId === req.user!.employeeId;
    const isPayrollAdmin = hasPermission(req.user!.role, 'payroll:manage');
    if (!isOwner && !isPayrollAdmin) {
      throw new AppError(403, 'FORBIDDEN', 'You are not authorized to access this salary slip');
    }
    if (!slip.pdfStorageKey) {
      throw new AppError(404, 'PAYSLIP_PDF_MISSING', 'Payslip PDF has not been generated');
    }

    const downloadUrl = await createPresignedDownloadUrl(slip.pdfStorageKey);
    res.status(200).json({ success: true, data: { downloadUrl, expiresInSeconds: 60 } });
  } catch (err) {
    next(err);
  }
});

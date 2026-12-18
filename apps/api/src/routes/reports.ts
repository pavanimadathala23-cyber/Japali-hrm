import { Router } from 'express';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { ReportType, reportQuerySchema } from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { authenticate, requirePermission } from '../middleware/auth.js';

export const reportsRouter = Router();

reportsRouter.use(authenticate, requirePermission('reports:export'));

interface ReportPayload {
  title: string;
  columns: string[];
  rows: (string | number)[][];
}

async function buildReportData(params: {
  companyId?: string;
  type: ReportType;
  from?: string;
  to?: string;
  departmentId?: string;
}): Promise<ReportPayload> {
  const startDate = params.from ? new Date(`${params.from}T00:00:00.000Z`) : undefined;
  const endDate = params.to ? new Date(`${params.to}T23:59:59.999Z`) : undefined;

  if (
    params.type === ReportType.ATTENDANCE ||
    params.type === ReportType.WORKING_HOURS ||
    params.type === ReportType.LATE_ARRIVALS ||
    params.type === ReportType.OVERTIME
  ) {
    const records = await prisma.attendanceRecord.findMany({
      where: {
        companyId: params.companyId,
        date: startDate || endDate ? { gte: startDate, lte: endDate } : undefined,
        status: params.type === ReportType.LATE_ARRIVALS ? 'LATE' : undefined,
        overtimeMinutes: params.type === ReportType.OVERTIME ? { gt: 0 } : undefined,
        employee: params.departmentId ? { departmentId: params.departmentId } : undefined,
      },
      include: {
        employee: { select: { employeeCode: true, firstName: true, lastName: true } },
      },
      orderBy: { date: 'desc' },
      take: 500,
    });

    return {
      title: `Smart HRMS — ${params.type.replace('_', ' ')} Report`,
      columns: ['Date', 'Emp Code', 'Employee', 'Status', 'Late (m)', 'Work (m)', 'OT (m)'],
      rows: records.map((r) => [
        r.date.toISOString().slice(0, 10),
        r.employee.employeeCode,
        `${r.employee.firstName} ${r.employee.lastName}`,
        r.status,
        r.lateMinutes,
        r.totalWorkMinutes,
        r.overtimeMinutes,
      ]),
    };
  }

  if (params.type === ReportType.LEAVE) {
    const leaves = await prisma.leaveRequest.findMany({
      where: { companyId: params.companyId },
      include: { employee: { select: { employeeCode: true, firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
    return {
      title: 'Smart HRMS — Leave Report',
      columns: ['Emp Code', 'Employee', 'Type', 'Start', 'End', 'Days', 'Status'],
      rows: leaves.map((l) => [
        l.employee.employeeCode,
        `${l.employee.firstName} ${l.employee.lastName}`,
        l.leaveType,
        l.startDate.toISOString().slice(0, 10),
        l.endDate.toISOString().slice(0, 10),
        l.totalDays,
        l.status,
      ]),
    };
  }

  if (params.type === ReportType.TASKS) {
    const tasks = await prisma.task.findMany({
      where: { companyId: params.companyId, departmentId: params.departmentId },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
    return {
      title: 'Smart HRMS — Tasks Report',
      columns: ['Title', 'Priority', 'Status', 'Overdue'],
      rows: tasks.map((t) => [t.title, t.priority, t.status, t.isOverdue ? 'YES' : 'NO']),
    };
  }

  if (params.type === ReportType.PERFORMANCE) {
    const reviews = await prisma.performanceReview.findMany({
      where: { companyId: params.companyId },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
    return {
      title: 'Smart HRMS — Performance Report',
      columns: ['Employee ID', 'Period Type', 'Period', 'Score', 'Feedback'],
      rows: reviews.map((r) => [r.employeeId, r.periodType, r.periodLabel, r.score, r.feedback]),
    };
  }

  const payslips = await prisma.payslip.findMany({
    where: { companyId: params.companyId },
    orderBy: [{ year: 'desc' }, { month: 'desc' }],
    take: 500,
  });
  return {
    title: 'Smart HRMS — Payroll Report',
    columns: ['Employee ID', 'Year', 'Month', 'Gross', 'OT Pay', 'Deductions', 'Net Pay'],
    rows: payslips.map((p) => [
      p.employeeId,
      p.year,
      p.month,
      p.grossFixed,
      p.overtimePay,
      p.totalDeductions,
      p.netPay,
    ]),
  };
}

reportsRouter.get('/preview', async (req, res, next) => {
  try {
    const query = reportQuerySchema.parse(req.query);
    const data = await buildReportData({
      companyId: req.user!.companyId,
      type: query.type,
      from: query.from,
      to: query.to,
      departmentId: query.departmentId,
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

reportsRouter.get('/export', async (req, res, next) => {
  try {
    const query = reportQuerySchema.parse(req.query);
    const report = await buildReportData({
      companyId: req.user!.companyId,
      type: query.type,
      from: query.from,
      to: query.to,
      departmentId: query.departmentId,
    });

    const filenameBase = `japali-${query.type.toLowerCase()}-${new Date().toISOString().slice(0, 10)}`;

    if (query.format === 'xlsx') {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Report');
      sheet.addRow(report.columns);
      for (const row of report.rows) {
        sheet.addRow(row);
      }
      const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      res.setHeader('Content-Disposition', `attachment; filename="${filenameBase}.xlsx"`);
      res.status(200).send(buffer);
      return;
    }

    if (query.format === 'pdf') {
      const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
        const doc = new PDFDocument({ size: 'A4', margin: 40, compress: true });
        const chunks: Buffer[] = [];
        doc.on('data', (c: Buffer) => chunks.push(c));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        doc.fontSize(16).fillColor('#9E0B0F').text(report.title);
        doc.moveDown(0.5);
        doc.fontSize(10).fillColor('#2A1210').text(report.columns.join(' | '));
        doc.moveDown(0.4);
        for (const row of report.rows.slice(0, 100)) {
          doc.text(row.join(' | '));
        }
        doc.end();
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filenameBase}.pdf"`);
      res.status(200).send(pdfBuffer);
      return;
    }

    res.status(200).json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
});

import { Router } from 'express';
import {
  applyLeaveSchema,
  AttendanceStatus,
  createLeavePolicySchema,
  hasPermission,
  LeaveStatus,
  LeaveType,
  reviewLeaveSchema,
} from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { recordAuditLog } from '../lib/audit.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const leavesRouter = Router();

leavesRouter.use(authenticate);

function enumerateDates(start: Date, end: Date): Date[] {
  const days: Date[] = [];
  const cur = new Date(start.getTime());
  while (cur <= end) {
    days.push(new Date(cur.getTime()));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return days;
}

leavesRouter.get('/policies', async (req, res, next) => {
  try {
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    const policies = await prisma.leavePolicy.findMany({
      where: companyId ? { companyId } : undefined,
      orderBy: { leaveType: 'asc' },
    });
    res.status(200).json({ success: true, data: policies });
  } catch (err) {
    next(err);
  }
});

leavesRouter.post('/policies', requirePermission('branch:manage'), async (req, res, next) => {
  try {
    const input = createLeavePolicySchema.parse(req.body);
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    if (!companyId) {
      throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');
    }

    const policy = await prisma.leavePolicy.upsert({
      where: { companyId_leaveType: { companyId, leaveType: input.leaveType } },
      update: {
        annualLimit: input.annualLimit,
        requiresDocumentAfterDays: input.requiresDocumentAfterDays,
      },
      create: {
        companyId,
        leaveType: input.leaveType,
        annualLimit: input.annualLimit,
        requiresDocumentAfterDays: input.requiresDocumentAfterDays,
      },
    });
    res.status(201).json({ success: true, data: policy });
  } catch (err) {
    next(err);
  }
});

leavesRouter.get('/balances', async (req, res, next) => {
  try {
    const year = Number(req.query.year) || new Date().getUTCFullYear();
    const targetEmployeeId =
      typeof req.query.employeeId === 'string' && hasPermission(req.user!.role, 'employee:read:all')
        ? req.query.employeeId
        : req.user!.employeeId;

    if (!targetEmployeeId) {
      throw new AppError(400, 'EMPLOYEE_REQUIRED', 'Employee profile required');
    }

    const balances = await prisma.leaveBalance.findMany({
      where: { employeeId: targetEmployeeId, year },
      orderBy: { leaveType: 'asc' },
    });
    res.status(200).json({ success: true, data: balances });
  } catch (err) {
    next(err);
  }
});

leavesRouter.post('/', requirePermission('leave:apply'), async (req, res, next) => {
  try {
    const input = applyLeaveSchema.parse(req.body);
    const employee = await prisma.employee.findUnique({
      where: { userId: req.user!.sub },
      include: { shift: true },
    });
    if (!employee) {
      throw new AppError(404, 'EMPLOYEE_NOT_FOUND', 'Employee profile not found');
    }

    const startDate = new Date(`${input.startDate}T00:00:00.000Z`);
    const endDate = new Date(`${input.endDate}T00:00:00.000Z`);
    if (endDate < startDate) {
      throw new AppError(400, 'INVALID_DATE_RANGE', 'End date must be on or after start date');
    }

    // Check overlapping pending/approved leave requests
    const overlap = await prisma.leaveRequest.findFirst({
      where: {
        employeeId: employee.id,
        status: { in: [LeaveStatus.PENDING, LeaveStatus.APPROVED] },
        startDate: { lte: endDate },
        endDate: { gte: startDate },
      },
    });
    if (overlap) {
      throw new AppError(409, 'LEAVE_OVERLAP', 'You already have a leave request covering these dates');
    }

    const holidays = await prisma.holidayCalendar.findMany({
      where: {
        companyId: employee.companyId,
        date: { gte: startDate, lte: endDate },
      },
    });
    const holidaySet = new Set(holidays.map((h) => h.date.toISOString().slice(0, 10)));
    const weeklyOffs = new Set(employee.shift?.weeklyOffDays ?? [0]);

    const workingDays = enumerateDates(startDate, endDate).filter((d) => {
      const iso = d.toISOString().slice(0, 10);
      return !holidaySet.has(iso) && !weeklyOffs.has(d.getUTCDay());
    });

    if (workingDays.length === 0) {
      throw new AppError(400, 'NO_WORKING_DAYS', 'Selected dates contain only holidays or weekly offs');
    }

    const totalDays = workingDays.length;
    if (input.leaveType !== LeaveType.UNPAID) {
      const year = startDate.getUTCFullYear();
      const balance = await prisma.leaveBalance.findUnique({
        where: {
          employeeId_year_leaveType: {
            employeeId: employee.id,
            year,
            leaveType: input.leaveType,
          },
        },
      });
      if (balance && balance.allocated - balance.used < totalDays) {
        throw new AppError(400, 'INSUFFICIENT_LEAVE_BALANCE', 'Insufficient leave balance');
      }
    }

    const leave = await prisma.leaveRequest.create({
      data: {
        companyId: employee.companyId,
        employeeId: employee.id,
        leaveType: input.leaveType,
        startDate,
        endDate,
        totalDays,
        reason: input.reason,
        attachmentKey: input.attachmentKey ?? null,
      },
    });

    res.status(201).json({ success: true, data: leave });
  } catch (err) {
    next(err);
  }
});

leavesRouter.get('/', async (req, res, next) => {
  try {
    const role = req.user!.role;
    const canApprove = hasPermission(role, 'leave:approve');
    const canReadAll = hasPermission(role, 'employee:read:all');

    const whereClause = canApprove
      ? {
          companyId: req.user!.companyId,
          employee: !canReadAll && req.user!.departmentId ? { departmentId: req.user!.departmentId } : undefined,
        }
      : { employeeId: req.user!.employeeId };

    const leaves = await prisma.leaveRequest.findMany({
      where: whereClause,
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            department: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.status(200).json({ success: true, data: leaves });
  } catch (err) {
    next(err);
  }
});

leavesRouter.patch('/:id/review', requirePermission('leave:approve'), async (req, res, next) => {
  try {
    const input = reviewLeaveSchema.parse(req.body);
    const leave = await prisma.leaveRequest.findUnique({
      where: { id: req.params.id },
      include: { employee: true },
    });
    if (!leave) {
      throw new AppError(404, 'LEAVE_NOT_FOUND', 'Leave request not found');
    }
    if (leave.status !== LeaveStatus.PENDING) {
      throw new AppError(409, 'ALREADY_REVIEWED', 'Leave request already reviewed');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const rev = await tx.leaveRequest.update({
        where: { id: leave.id },
        data: {
          status: input.status as LeaveStatus,
          reviewedById: req.user!.sub,
          reviewNote: input.reviewNote ?? null,
          reviewedAt: new Date(),
        },
      });

      if (input.status === 'APPROVED') {
        if (leave.leaveType !== LeaveType.UNPAID) {
          const year = leave.startDate.getUTCFullYear();
          await tx.leaveBalance.updateMany({
            where: {
              employeeId: leave.employeeId,
              year,
              leaveType: leave.leaveType,
            },
            data: { used: { increment: leave.totalDays } },
          });
        }

        const dates = enumerateDates(leave.startDate, leave.endDate);
        for (const d of dates) {
          await tx.attendanceRecord.upsert({
            where: { employeeId_date: { employeeId: leave.employeeId, date: d } },
            create: {
              companyId: leave.companyId,
              employeeId: leave.employeeId,
              shiftId: leave.employee.shiftId,
              date: d,
              status: AttendanceStatus.ON_LEAVE,
              notes: `Approved ${leave.leaveType} leave`,
            },
            update: {
              status: AttendanceStatus.ON_LEAVE,
              notes: `Approved ${leave.leaveType} leave`,
            },
          });
        }
      }

      return rev;
    });

    await recordAuditLog({
      companyId: leave.companyId,
      actorId: req.user!.sub,
      action: `LEAVE_${input.status}`,
      entityType: 'LeaveRequest',
      entityId: leave.id,
      beforeJson: { status: leave.status },
      afterJson: { status: updated.status, totalDays: leave.totalDays },
      ipAddress: req.ip,
    });

    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  AttendanceStatus,
  checkInSchema,
  checkOutSchema,
  computeCheckoutMetrics,
  computeLateMinutes,
  CorrectionStatus,
  createCorrectionSchema,
  hasPermission,
  isIpInAllowedCidrs,
  normalizeIp,
  reviewCorrectionSchema,
} from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { recordAuditLog } from '../lib/audit.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const attendanceRouter = Router();

const checkInLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 100 : 10,
  standardHeaders: true,
  legacyHeaders: false,
});

attendanceRouter.use(authenticate);

function getLocalDateAndMinutes(now: Date, timeZone: string): { dateOnly: Date; minutesOfDay: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const isoDate = `${map.year}-${map.month}-${map.day}`;
  const hour = Number(map.hour === '24' ? '0' : map.hour);
  const minute = Number(map.minute);

  return {
    dateOnly: new Date(`${isoDate}T00:00:00.000Z`),
    minutesOfDay: hour * 60 + minute,
  };
}

async function loadEmployeeWithNetwork(userId: string) {
  const employee = await prisma.employee.findUnique({
    where: { userId },
    include: {
      branch: { include: { allowedIps: { where: { isActive: true } } } },
      shift: true,
    },
  });
  if (!employee) {
    throw new AppError(404, 'EMPLOYEE_NOT_FOUND', 'Employee profile not found');
  }
  return employee;
}

attendanceRouter.get('/network-status', async (req, res, next) => {
  try {
    const employee = await loadEmployeeWithNetwork(req.user!.sub);
    const clientIp = normalizeIp(req.ip ?? '');
    const allowedCidrs = employee.branch.allowedIps.map((ip) => ip.cidr);
    const isAllowed = isIpInAllowedCidrs(clientIp, allowedCidrs);

    const { dateOnly } = getLocalDateAndMinutes(new Date(), employee.branch.timezone);
    const todayRecord = await prisma.attendanceRecord.findUnique({
      where: { employeeId_date: { employeeId: employee.id, date: dateOnly } },
      include: { breaks: { orderBy: { startedAt: 'desc' } } },
    });

    res.status(200).json({
      success: true,
      data: {
        clientIp,
        isAllowedNetwork: isAllowed,
        branch: { id: employee.branch.id, name: employee.branch.name, code: employee.branch.code },
        shift: employee.shift,
        today: todayRecord,
      },
    });
  } catch (err) {
    next(err);
  }
});

attendanceRouter.post(
  '/check-in',
  checkInLimiter,
  requirePermission('attendance:checkin'),
  async (req, res, next) => {
    try {
      const input = checkInSchema.parse(req.body ?? {});
      const employee = await loadEmployeeWithNetwork(req.user!.sub);
      const clientIp = normalizeIp(req.ip ?? '');
      const allowedCidrs = employee.branch.allowedIps.map((ip) => ip.cidr);

      if (!isIpInAllowedCidrs(clientIp, allowedCidrs)) {
        throw new AppError(
          403,
          'IP_NOT_ALLOWED',
          `Check-in blocked: IP ${clientIp} is not on ${employee.branch.name} allowed office network`,
        );
      }

      const now = new Date();
      const { dateOnly, minutesOfDay } = getLocalDateAndMinutes(now, employee.branch.timezone);

      const existing = await prisma.attendanceRecord.findUnique({
        where: { employeeId_date: { employeeId: employee.id, date: dateOnly } },
      });

      if (existing?.checkInAt) {
        throw new AppError(409, 'ALREADY_CHECKED_IN', 'You have already checked in today');
      }

      const lateMinutes = employee.shift
        ? computeLateMinutes(minutesOfDay, employee.shift.startTime, employee.shift.graceMinutes)
        : 0;
      const status = lateMinutes > 0 ? AttendanceStatus.LATE : AttendanceStatus.PRESENT;

      const record = await prisma.attendanceRecord.create({
        data: {
          companyId: employee.companyId,
          employeeId: employee.id,
          shiftId: employee.shiftId,
          date: dateOnly,
          checkInAt: now,
          checkInIp: clientIp,
          deviceId: input.deviceId ?? null,
          status,
          lateMinutes,
          notes: input.notes ?? null,
        },
      });

      await recordAuditLog({
        companyId: employee.companyId,
        actorId: req.user!.sub,
        action: 'ATTENDANCE_CHECK_IN',
        entityType: 'AttendanceRecord',
        entityId: record.id,
        afterJson: { checkInAt: now, checkInIp: clientIp, status, lateMinutes },
        ipAddress: clientIp,
      });

      res.status(201).json({ success: true, data: record });
    } catch (err) {
      next(err);
    }
  },
);

attendanceRouter.post('/break/start', requirePermission('attendance:checkin'), async (req, res, next) => {
  try {
    const employee = await loadEmployeeWithNetwork(req.user!.sub);
    const now = new Date();
    const { dateOnly } = getLocalDateAndMinutes(now, employee.branch.timezone);

    const record = await prisma.attendanceRecord.findUnique({
      where: { employeeId_date: { employeeId: employee.id, date: dateOnly } },
      include: { breaks: { where: { endedAt: null } } },
    });

    if (!record || !record.checkInAt || record.checkOutAt) {
      throw new AppError(400, 'NOT_CHECKED_IN', 'Must be actively checked in to start a break');
    }
    if (record.breaks.length > 0) {
      throw new AppError(409, 'BREAK_ALREADY_ACTIVE', 'A break is already in progress');
    }

    const brk = await prisma.attendanceBreak.create({
      data: { attendanceId: record.id, startedAt: now },
    });

    res.status(201).json({ success: true, data: brk });
  } catch (err) {
    next(err);
  }
});

attendanceRouter.post('/break/end', requirePermission('attendance:checkin'), async (req, res, next) => {
  try {
    const employee = await loadEmployeeWithNetwork(req.user!.sub);
    const now = new Date();
    const { dateOnly } = getLocalDateAndMinutes(now, employee.branch.timezone);

    const record = await prisma.attendanceRecord.findUnique({
      where: { employeeId_date: { employeeId: employee.id, date: dateOnly } },
      include: { breaks: { where: { endedAt: null } } },
    });

    const activeBreak = record?.breaks[0];
    if (!record || !activeBreak) {
      throw new AppError(400, 'NO_ACTIVE_BREAK', 'No active break found');
    }

    const durationMins = Math.max(
      0,
      Math.round((now.getTime() - activeBreak.startedAt.getTime()) / 60000),
    );

    const [updatedBreak, updatedRecord] = await prisma.$transaction([
      prisma.attendanceBreak.update({
        where: { id: activeBreak.id },
        data: { endedAt: now, durationMins },
      }),
      prisma.attendanceRecord.update({
        where: { id: record.id },
        data: { totalBreakMinutes: record.totalBreakMinutes + durationMins },
      }),
    ]);

    res.status(200).json({
      success: true,
      data: { break: updatedBreak, totalBreakMinutes: updatedRecord.totalBreakMinutes },
    });
  } catch (err) {
    next(err);
  }
});

attendanceRouter.post('/check-out', requirePermission('attendance:checkin'), async (req, res, next) => {
  try {
    const input = checkOutSchema.parse(req.body ?? {});
    const employee = await loadEmployeeWithNetwork(req.user!.sub);
    const clientIp = normalizeIp(req.ip ?? '');
    const now = new Date();
    const { dateOnly, minutesOfDay } = getLocalDateAndMinutes(now, employee.branch.timezone);

    const record = await prisma.attendanceRecord.findUnique({
      where: { employeeId_date: { employeeId: employee.id, date: dateOnly } },
      include: { breaks: { where: { endedAt: null } } },
    });

    if (!record || !record.checkInAt) {
      throw new AppError(400, 'NOT_CHECKED_IN', 'Cannot check out before checking in');
    }
    if (record.checkOutAt) {
      throw new AppError(409, 'ALREADY_CHECKED_OUT', 'You have already checked out today');
    }

    let extraBreakMins = 0;
    const openBreak = record.breaks[0];
    if (openBreak) {
      extraBreakMins = Math.max(0, Math.round((now.getTime() - openBreak.startedAt.getTime()) / 60000));
      await prisma.attendanceBreak.update({
        where: { id: openBreak.id },
        data: { endedAt: now, durationMins: extraBreakMins },
      });
    }

    const totalBreakMinutes = record.totalBreakMinutes + extraBreakMins;
    const metrics = computeCheckoutMetrics({
      checkInAt: record.checkInAt,
      checkOutAt: now,
      totalBreakMinutes,
      shiftEndHHMM: employee.shift?.endTime,
      checkOutMinutesOfDay: minutesOfDay,
      overtimeAfterMinutes: employee.shift?.overtimeAfterMinutes,
    });

    const updated = await prisma.attendanceRecord.update({
      where: { id: record.id },
      data: {
        checkOutAt: now,
        checkOutIp: clientIp,
        totalBreakMinutes,
        totalWorkMinutes: metrics.totalWorkMinutes,
        earlyLeaveMinutes: metrics.earlyLeaveMinutes,
        overtimeMinutes: metrics.overtimeMinutes,
        notes: input.notes ?? record.notes,
      },
    });

    await recordAuditLog({
      companyId: employee.companyId,
      actorId: req.user!.sub,
      action: 'ATTENDANCE_CHECK_OUT',
      entityType: 'AttendanceRecord',
      entityId: updated.id,
      afterJson: {
        checkOutAt: now,
        checkOutIp: clientIp,
        totalWorkMinutes: metrics.totalWorkMinutes,
        overtimeMinutes: metrics.overtimeMinutes,
      },
      ipAddress: clientIp,
    });

    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

attendanceRouter.get('/me', async (req, res, next) => {
  try {
    const employee = await loadEmployeeWithNetwork(req.user!.sub);
    const records = await prisma.attendanceRecord.findMany({
      where: { employeeId: employee.id },
      include: { breaks: true },
      orderBy: { date: 'desc' },
      take: 31,
    });
    res.status(200).json({ success: true, data: records });
  } catch (err) {
    next(err);
  }
});

attendanceRouter.get('/team', async (req, res, next) => {
  try {
    const role = req.user!.role;
    const canReadAll = hasPermission(role, 'attendance:read:all');
    const canReadDept = hasPermission(role, 'attendance:read:dept');
    if (!canReadAll && !canReadDept) {
      throw new AppError(403, 'FORBIDDEN', 'Insufficient permissions to view team attendance');
    }

    const dateStr =
      typeof req.query.date === 'string'
        ? req.query.date
        : new Date().toISOString().slice(0, 10);
    const dateOnly = new Date(`${dateStr}T00:00:00.000Z`);
    const departmentId = canReadAll
      ? typeof req.query.departmentId === 'string'
        ? req.query.departmentId
        : undefined
      : req.user!.departmentId;

    const records = await prisma.attendanceRecord.findMany({
      where: {
        companyId: req.user!.companyId,
        date: dateOnly,
        employee: departmentId ? { departmentId } : undefined,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            designation: true,
            department: { select: { id: true, name: true } },
            branch: { select: { id: true, name: true, code: true } },
          },
        },
      },
      orderBy: { checkInAt: 'asc' },
      take: 200,
    });

    res.status(200).json({ success: true, data: records });
  } catch (err) {
    next(err);
  }
});

attendanceRouter.get('/calendar', async (req, res, next) => {
  try {
    const monthParam =
      typeof req.query.month === 'string'
        ? req.query.month
        : new Date().toISOString().slice(0, 7); // YYYY-MM
    const [year, month] = monthParam.split('-').map(Number);
    const startDate = new Date(Date.UTC(year, (month ?? 1) - 1, 1));
    const endDate = new Date(Date.UTC(year, month ?? 1, 0));

    const employee = await loadEmployeeWithNetwork(req.user!.sub);
    const targetEmployeeId =
      typeof req.query.employeeId === 'string' && hasPermission(req.user!.role, 'attendance:read:all')
        ? req.query.employeeId
        : employee.id;

    const records = await prisma.attendanceRecord.findMany({
      where: {
        employeeId: targetEmployeeId,
        date: { gte: startDate, lte: endDate },
      },
      orderBy: { date: 'asc' },
    });

    res.status(200).json({ success: true, data: records });
  } catch (err) {
    next(err);
  }
});

attendanceRouter.post('/corrections', async (req, res, next) => {
  try {
    const input = createCorrectionSchema.parse(req.body);
    const employee = await loadEmployeeWithNetwork(req.user!.sub);

    const requestRecord = await prisma.attendanceCorrectionRequest.create({
      data: {
        companyId: employee.companyId,
        employeeId: employee.id,
        date: new Date(`${input.date}T00:00:00.000Z`),
        requestedCheckInAt: input.requestedCheckInAt ? new Date(input.requestedCheckInAt) : null,
        requestedCheckOutAt: input.requestedCheckOutAt ? new Date(input.requestedCheckOutAt) : null,
        reason: input.reason,
      },
    });

    res.status(201).json({ success: true, data: requestRecord });
  } catch (err) {
    next(err);
  }
});

attendanceRouter.get('/corrections', async (req, res, next) => {
  try {
    const role = req.user!.role;
    const canApprove = hasPermission(role, 'attendance:approve');
    const canReadAll = hasPermission(role, 'attendance:read:all');

    const whereClause = canApprove
      ? {
          companyId: req.user!.companyId,
          employee: !canReadAll && req.user!.departmentId ? { departmentId: req.user!.departmentId } : undefined,
        }
      : { employeeId: req.user!.employeeId };

    const corrections = await prisma.attendanceCorrectionRequest.findMany({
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

    res.status(200).json({ success: true, data: corrections });
  } catch (err) {
    next(err);
  }
});

attendanceRouter.patch(
  '/corrections/:id/review',
  requirePermission('attendance:approve'),
  async (req, res, next) => {
    try {
      const input = reviewCorrectionSchema.parse(req.body);
      const correction = await prisma.attendanceCorrectionRequest.findUnique({
        where: { id: req.params.id },
        include: { employee: { include: { shift: true } } },
      });

      if (!correction) {
        throw new AppError(404, 'CORRECTION_NOT_FOUND', 'Correction request not found');
      }
      if (correction.status !== CorrectionStatus.PENDING) {
        throw new AppError(409, 'ALREADY_REVIEWED', 'Correction request has already been reviewed');
      }

      const reviewedAt = new Date();

      const updatedCorrection = await prisma.$transaction(async (tx) => {
        const rev = await tx.attendanceCorrectionRequest.update({
          where: { id: correction.id },
          data: {
            status: input.status as CorrectionStatus,
            reviewedById: req.user!.sub,
            reviewNote: input.reviewNote ?? null,
            reviewedAt,
          },
        });

        if (input.status === 'APPROVED') {
          const existingAttendance = await tx.attendanceRecord.findUnique({
            where: {
              employeeId_date: {
                employeeId: correction.employeeId,
                date: correction.date,
              },
            },
          });

          const checkInAt = correction.requestedCheckInAt ?? existingAttendance?.checkInAt ?? null;
          const checkOutAt = correction.requestedCheckOutAt ?? existingAttendance?.checkOutAt ?? null;

          let totalWorkMinutes = existingAttendance?.totalWorkMinutes ?? 0;
          let overtimeMinutes = existingAttendance?.overtimeMinutes ?? 0;
          if (checkInAt && checkOutAt) {
            const metrics = computeCheckoutMetrics({
              checkInAt,
              checkOutAt,
              totalBreakMinutes: existingAttendance?.totalBreakMinutes ?? 0,
              overtimeAfterMinutes: correction.employee.shift?.overtimeAfterMinutes,
            });
            totalWorkMinutes = metrics.totalWorkMinutes;
            overtimeMinutes = metrics.overtimeMinutes;
          }

          await tx.attendanceRecord.upsert({
            where: {
              employeeId_date: {
                employeeId: correction.employeeId,
                date: correction.date,
              },
            },
            create: {
              companyId: correction.companyId,
              employeeId: correction.employeeId,
              shiftId: correction.employee.shiftId,
              date: correction.date,
              checkInAt,
              checkOutAt,
              status: AttendanceStatus.PRESENT,
              totalWorkMinutes,
              overtimeMinutes,
              notes: `Approved correction: ${correction.reason}`,
            },
            update: {
              checkInAt,
              checkOutAt,
              status: AttendanceStatus.PRESENT,
              totalWorkMinutes,
              overtimeMinutes,
              notes: `Approved correction: ${correction.reason}`,
            },
          });

          await tx.auditLog.create({
            data: {
              companyId: correction.companyId,
              actorId: req.user!.sub,
              action: 'ATTENDANCE_CORRECTION_APPROVED',
              entityType: 'AttendanceCorrectionRequest',
              entityId: correction.id,
              beforeJson: existingAttendance ?? undefined,
              afterJson: { checkInAt, checkOutAt, totalWorkMinutes, overtimeMinutes },
              ipAddress: req.ip ?? null,
            },
          });
        }

        return rev;
      });

      res.status(200).json({ success: true, data: updatedCorrection });
    } catch (err) {
      next(err);
    }
  },
);

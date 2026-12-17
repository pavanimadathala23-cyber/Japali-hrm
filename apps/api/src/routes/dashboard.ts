import { Router } from 'express';
import { AttendanceStatus, CorrectionStatus, LeaveStatus, TaskStatus } from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';

export const dashboardRouter = Router();

dashboardRouter.use(authenticate);

dashboardRouter.get('/summary', async (req, res, next) => {
  try {
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    const todayIso = new Date().toISOString().slice(0, 10);
    const todayDate = new Date(`${todayIso}T00:00:00.000Z`);

    const [
      totalEmployees,
      activeEmployees,
      todayAttendance,
      pendingLeaves,
      pendingCorrections,
      activeTasks,
      latestPayroll,
    ] = await Promise.all([
      prisma.employee.count({ where: { companyId } }),
      prisma.employee.count({ where: { companyId, status: { in: ['ACTIVE', 'PROBATION'] } } }),
      prisma.attendanceRecord.findMany({
        where: { companyId, date: todayDate },
        select: { status: true },
      }),
      prisma.leaveRequest.count({ where: { companyId, status: LeaveStatus.PENDING } }),
      prisma.attendanceCorrectionRequest.count({
        where: { companyId, status: CorrectionStatus.PENDING },
      }),
      prisma.task.count({
        where: {
          companyId,
          status: { in: [TaskStatus.NEW, TaskStatus.ASSIGNED, TaskStatus.IN_PROGRESS] },
        },
      }),
      prisma.payrollRun.findFirst({
        where: { companyId },
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
      }),
    ]);

    const presentToday = todayAttendance.filter(
      (a) => a.status === AttendanceStatus.PRESENT || a.status === AttendanceStatus.LATE,
    ).length;
    const lateToday = todayAttendance.filter((a) => a.status === AttendanceStatus.LATE).length;
    const onLeaveToday = todayAttendance.filter((a) => a.status === AttendanceStatus.ON_LEAVE).length;
    const absentToday = Math.max(0, activeEmployees - presentToday - onLeaveToday);

    res.status(200).json({
      success: true,
      data: {
        date: todayIso,
        totalEmployees,
        activeEmployees,
        presentToday,
        lateToday,
        onLeaveToday,
        absentToday,
        pendingLeaves,
        pendingCorrections,
        pendingApprovals: pendingLeaves + pendingCorrections,
        activeTasks,
        latestPayroll,
      },
    });
  } catch (err) {
    next(err);
  }
});

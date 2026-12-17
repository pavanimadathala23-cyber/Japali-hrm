import { Router } from 'express';
import {
  AttendanceStatus,
  computeMonthlyPerformanceScore,
  createGoalSchema,
  createKpiSchema,
  createPerformanceReviewSchema,
  hasPermission,
  TaskStatus,
} from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const performanceRouter = Router();

performanceRouter.use(authenticate);

performanceRouter.get('/kpis', async (req, res, next) => {
  try {
    const kpis = await prisma.kpiDefinition.findMany({
      where: { companyId: req.user!.companyId },
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ success: true, data: kpis });
  } catch (err) {
    next(err);
  }
});

performanceRouter.post('/kpis', requirePermission('performance:manage'), async (req, res, next) => {
  try {
    const input = createKpiSchema.parse(req.body);
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    if (!companyId) throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');

    const kpi = await prisma.kpiDefinition.create({
      data: { companyId, ...input },
    });
    res.status(201).json({ success: true, data: kpi });
  } catch (err) {
    next(err);
  }
});

performanceRouter.get('/goals', async (req, res, next) => {
  try {
    const targetEmployeeId =
      typeof req.query.employeeId === 'string' && hasPermission(req.user!.role, 'performance:manage')
        ? req.query.employeeId
        : req.user!.employeeId;

    const goals = await prisma.performanceGoal.findMany({
      where: { employeeId: targetEmployeeId ?? undefined },
      orderBy: { targetDate: 'asc' },
    });
    res.status(200).json({ success: true, data: goals });
  } catch (err) {
    next(err);
  }
});

performanceRouter.post('/goals', requirePermission('performance:manage'), async (req, res, next) => {
  try {
    const input = createGoalSchema.parse(req.body);
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    if (!companyId) throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');

    const goal = await prisma.performanceGoal.create({
      data: {
        companyId,
        employeeId: input.employeeId,
        title: input.title,
        targetDate: new Date(`${input.targetDate}T00:00:00.000Z`),
        progressPercent: input.progressPercent,
      },
    });
    res.status(201).json({ success: true, data: goal });
  } catch (err) {
    next(err);
  }
});

performanceRouter.post(
  '/monthly-summary',
  requirePermission('performance:manage'),
  async (req, res, next) => {
    try {
      const employeeId = String(req.body.employeeId ?? '');
      const month = String(req.body.month ?? new Date().toISOString().slice(0, 7));
      if (!employeeId) throw new AppError(400, 'EMPLOYEE_REQUIRED', 'employeeId is required');

      const [year, m] = month.split('-').map(Number);
      const start = new Date(Date.UTC(year, (m ?? 1) - 1, 1));
      const end = new Date(Date.UTC(year, m ?? 1, 0, 23, 59, 59));

      const [attendanceRows, tasks] = await Promise.all([
        prisma.attendanceRecord.findMany({
          where: { employeeId, date: { gte: start, lte: end } },
        }),
        prisma.task.findMany({
          where: { assigneeId: employeeId, createdAt: { gte: start, lte: end } },
        }),
      ]);

      const presentDays = attendanceRows.filter(
        (r) => r.status === AttendanceStatus.PRESENT || r.status === AttendanceStatus.LATE,
      ).length;
      const lateDays = attendanceRows.filter((r) => r.status === AttendanceStatus.LATE).length;
      const completedTasks = tasks.filter((t) => t.status === TaskStatus.COMPLETED).length;

      const score = computeMonthlyPerformanceScore({
        presentDays,
        lateDays,
        completedTasks,
        totalTasks: tasks.length,
      });

      res.status(200).json({
        success: true,
        data: {
          employeeId,
          month,
          presentDays,
          lateDays,
          completedTasks,
          totalTasks: tasks.length,
          score,
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

performanceRouter.get('/reviews', async (req, res, next) => {
  try {
    const canManage = hasPermission(req.user!.role, 'performance:manage');
    const employeeId =
      canManage && typeof req.query.employeeId === 'string'
        ? req.query.employeeId
        : canManage
          ? undefined
          : req.user!.employeeId;

    const reviews = await prisma.performanceReview.findMany({
      where: {
        companyId: req.user!.companyId,
        employeeId,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.status(200).json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
});

performanceRouter.post(
  '/reviews',
  requirePermission('performance:manage'),
  async (req, res, next) => {
    try {
      const input = createPerformanceReviewSchema.parse(req.body);
      const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
      if (!companyId) throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');

      const review = await prisma.performanceReview.create({
        data: {
          companyId,
          employeeId: input.employeeId,
          reviewerId: req.user!.sub,
          periodType: input.periodType,
          periodLabel: input.periodLabel,
          score: input.score,
          feedback: input.feedback,
        },
      });
      res.status(201).json({ success: true, data: review });
    } catch (err) {
      next(err);
    }
  },
);

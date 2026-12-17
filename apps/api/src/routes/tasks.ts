import { Router } from 'express';
import {
  addTaskCommentSchema,
  createProjectSchema,
  createTaskSchema,
  hasPermission,
  TaskStatus,
  updateTaskStatusSchema,
} from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { recordAuditLog } from '../lib/audit.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const tasksRouter = Router();

tasksRouter.use(authenticate);

tasksRouter.get('/projects', async (req, res, next) => {
  try {
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    const projects = await prisma.project.findMany({
      where: companyId ? { companyId, isActive: true } : { isActive: true },
      include: { department: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ success: true, data: projects });
  } catch (err) {
    next(err);
  }
});

tasksRouter.post('/projects', requirePermission('task:create'), async (req, res, next) => {
  try {
    const input = createProjectSchema.parse(req.body);
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    if (!companyId) {
      throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');
    }

    const project = await prisma.project.create({
      data: {
        companyId,
        name: input.name,
        description: input.description ?? null,
        departmentId: input.departmentId ?? null,
      },
    });
    res.status(201).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
});

tasksRouter.post('/', requirePermission('task:create'), async (req, res, next) => {
  try {
    const input = createTaskSchema.parse(req.body);
    const creator = await prisma.employee.findUnique({ where: { userId: req.user!.sub } });
    if (!creator) {
      throw new AppError(404, 'EMPLOYEE_NOT_FOUND', 'Creator employee profile not found');
    }

    const status = input.assigneeId ? TaskStatus.ASSIGNED : TaskStatus.NEW;
    const task = await prisma.task.create({
      data: {
        companyId: creator.companyId,
        projectId: input.projectId ?? null,
        departmentId: input.departmentId ?? null,
        assigneeId: input.assigneeId ?? null,
        createdById: creator.id,
        title: input.title,
        description: input.description ?? null,
        priority: input.priority,
        status,
        dueAt: input.dueAt ? new Date(input.dueAt) : null,
      },
      include: {
        assignee: { select: { id: true, employeeCode: true, firstName: true, lastName: true } },
        project: { select: { id: true, name: true } },
      },
    });

    await recordAuditLog({
      companyId: creator.companyId,
      actorId: req.user!.sub,
      action: 'TASK_CREATED',
      entityType: 'Task',
      entityId: task.id,
      afterJson: { title: task.title, priority: task.priority, status: task.status },
      ipAddress: req.ip,
    });

    res.status(201).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
});

tasksRouter.get('/', async (req, res, next) => {
  try {
    const canReadAll = hasPermission(req.user!.role, 'employee:read:all');
    const canReadDept = hasPermission(req.user!.role, 'employee:read:dept');
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;

    const whereScope = canReadAll
      ? { companyId: req.user!.companyId }
      : canReadDept
        ? {
            companyId: req.user!.companyId,
            OR: [{ departmentId: req.user!.departmentId }, { assigneeId: req.user!.employeeId }],
          }
        : {
            companyId: req.user!.companyId,
            OR: [{ assigneeId: req.user!.employeeId }, { departmentId: req.user!.departmentId }],
          };

    const tasks = await prisma.task.findMany({
      where: {
        ...whereScope,
        status: status as never,
      },
      include: {
        assignee: { select: { id: true, employeeCode: true, firstName: true, lastName: true } },
        department: { select: { id: true, name: true } },
        project: { select: { id: true, name: true } },
        comments: { orderBy: { createdAt: 'desc' }, take: 5 },
      },
      orderBy: [{ isOverdue: 'desc' }, { createdAt: 'desc' }],
      take: 100,
    });

    res.status(200).json({ success: true, data: tasks });
  } catch (err) {
    next(err);
  }
});

tasksRouter.patch('/:id/status', async (req, res, next) => {
  try {
    const input = updateTaskStatusSchema.parse(req.body);
    const task = await prisma.task.findUnique({ where: { id: req.params.id } });
    if (!task) {
      throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found');
    }

    const isAssignee = task.assigneeId === req.user!.employeeId;
    const isManager = hasPermission(req.user!.role, 'task:create');
    if (!isAssignee && !isManager) {
      throw new AppError(403, 'FORBIDDEN', 'You are not allowed to update this task');
    }

    const completedAt = input.status === TaskStatus.COMPLETED ? new Date() : null;
    const isOverdue =
      input.status === TaskStatus.COMPLETED
        ? false
        : task.dueAt
          ? task.dueAt < new Date()
          : false;

    const updated = await prisma.task.update({
      where: { id: task.id },
      data: {
        status: input.status,
        completedAt,
        isOverdue,
        reviewNote: input.reviewNote ?? task.reviewNote,
      },
    });

    await recordAuditLog({
      companyId: task.companyId,
      actorId: req.user!.sub,
      action: 'TASK_STATUS_UPDATED',
      entityType: 'Task',
      entityId: task.id,
      beforeJson: { status: task.status },
      afterJson: { status: updated.status },
      ipAddress: req.ip,
    });

    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

tasksRouter.post('/:id/comments', async (req, res, next) => {
  try {
    const input = addTaskCommentSchema.parse(req.body);
    const task = await prisma.task.findUnique({ where: { id: req.params.id } });
    if (!task) {
      throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found');
    }

    const comment = await prisma.taskComment.create({
      data: {
        taskId: task.id,
        authorId: req.user!.sub,
        body: input.body,
      },
    });
    res.status(201).json({ success: true, data: comment });
  } catch (err) {
    next(err);
  }
});

tasksRouter.post('/flag-overdue', requirePermission('task:create'), async (req, res, next) => {
  try {
    const result = await prisma.task.updateMany({
      where: {
        companyId: req.user!.companyId,
        dueAt: { lt: new Date() },
        status: { notIn: [TaskStatus.COMPLETED, TaskStatus.REJECTED] },
        isOverdue: false,
      },
      data: { isOverdue: true },
    });

    res.status(200).json({ success: true, data: { flaggedCount: result.count } });
  } catch (err) {
    next(err);
  }
});

import { Router } from 'express';
import { createAnnouncementSchema } from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { dispatchNotification } from '../lib/notifications.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const notificationsRouter = Router();

notificationsRouter.use(authenticate);

notificationsRouter.get('/me', async (req, res, next) => {
  try {
    const items = await prisma.notification.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    res.status(200).json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

notificationsRouter.patch('/:id/read', async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { id: req.params.id, userId: req.user!.sub },
      data: { readAt: new Date() },
    });
    res.status(200).json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    next(err);
  }
});

notificationsRouter.get('/announcements', async (req, res, next) => {
  try {
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    const announcements = await prisma.announcement.findMany({
      where: companyId ? { companyId } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    res.status(200).json({ success: true, data: announcements });
  } catch (err) {
    next(err);
  }
});

notificationsRouter.post(
  '/announcements',
  requirePermission('employee:write'),
  async (req, res, next) => {
    try {
      const input = createAnnouncementSchema.parse(req.body);
      const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
      if (!companyId) throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');

      const announcement = await prisma.announcement.create({
        data: {
          companyId,
          departmentId: input.departmentId ?? null,
          branchId: input.branchId ?? null,
          createdById: req.user!.sub,
          title: input.title,
          message: input.message,
        },
      });

      const targetEmployees = await prisma.employee.findMany({
        where: {
          companyId,
          departmentId: input.departmentId ?? undefined,
          branchId: input.branchId ?? undefined,
          status: { in: ['ACTIVE', 'PROBATION', 'ON_NOTICE'] },
        },
        select: { userId: true },
      });

      const delivery = await dispatchNotification({
        companyId,
        userIds: targetEmployees.map((e) => e.userId),
        title: input.title,
        body: input.message,
        category: 'ANNOUNCEMENT',
        sendPush: input.sendPush,
        sendEmail: input.sendEmail,
      });

      res.status(201).json({ success: true, data: { announcement, delivery } });
    } catch (err) {
      next(err);
    }
  },
);

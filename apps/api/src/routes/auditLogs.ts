import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, requirePermission } from '../middleware/auth.js';

export const auditLogsRouter = Router();

auditLogsRouter.use(authenticate, requirePermission('audit:read'));

auditLogsRouter.get('/', async (req, res, next) => {
  try {
    const action = typeof req.query.action === 'string' ? req.query.action.trim() : undefined;
    const entityType =
      typeof req.query.entityType === 'string' ? req.query.entityType.trim() : undefined;

    const logs = await prisma.auditLog.findMany({
      where: {
        companyId: req.user!.companyId,
        action: action || undefined,
        entityType: entityType || undefined,
      },
      include: {
        actor: { select: { id: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    res.status(200).json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
});

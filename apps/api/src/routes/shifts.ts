import { Router } from 'express';
import { createShiftSchema } from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { recordAuditLog } from '../lib/audit.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const shiftsRouter = Router();

shiftsRouter.use(authenticate);

shiftsRouter.get('/', async (req, res, next) => {
  try {
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    const shifts = await prisma.shift.findMany({
      where: companyId ? { companyId } : undefined,
      orderBy: { createdAt: 'asc' },
    });
    res.status(200).json({ success: true, data: shifts });
  } catch (err) {
    next(err);
  }
});

shiftsRouter.post('/', requirePermission('branch:manage'), async (req, res, next) => {
  try {
    const input = createShiftSchema.parse(req.body);
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    if (!companyId) {
      throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');
    }

    const shift = await prisma.shift.create({
      data: { companyId, ...input },
    });

    await recordAuditLog({
      companyId,
      actorId: req.user?.sub,
      action: 'SHIFT_CREATED',
      entityType: 'Shift',
      entityId: shift.id,
      afterJson: shift,
      ipAddress: req.ip,
    });

    res.status(201).json({ success: true, data: shift });
  } catch (err) {
    next(err);
  }
});

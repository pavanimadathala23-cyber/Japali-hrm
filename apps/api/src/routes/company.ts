import { Router } from 'express';
import { updateCompanySchema } from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { recordAuditLog } from '../lib/audit.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const companyRouter = Router();

companyRouter.use(authenticate);

companyRouter.get('/', async (req, res, next) => {
  try {
    const company = req.user?.companyId
      ? await prisma.company.findUnique({ where: { id: req.user.companyId } })
      : await prisma.company.findFirst();

    if (!company) {
      throw new AppError(404, 'COMPANY_NOT_FOUND', 'Company profile not found');
    }

    res.status(200).json({ success: true, data: company });
  } catch (err) {
    next(err);
  }
});

companyRouter.patch('/', requirePermission('company:manage'), async (req, res, next) => {
  try {
    const input = updateCompanySchema.parse(req.body);
    const existing = req.user?.companyId
      ? await prisma.company.findUnique({ where: { id: req.user.companyId } })
      : await prisma.company.findFirst();

    if (!existing) {
      throw new AppError(404, 'COMPANY_NOT_FOUND', 'Company profile not found');
    }

    const updated = await prisma.company.update({
      where: { id: existing.id },
      data: input,
    });

    await recordAuditLog({
      companyId: existing.id,
      actorId: req.user?.sub,
      action: 'COMPANY_UPDATED',
      entityType: 'Company',
      entityId: existing.id,
      beforeJson: existing,
      afterJson: updated,
      ipAddress: req.ip,
    });

    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

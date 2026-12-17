import { Router } from 'express';
import { createBranchIpSchema, createBranchSchema } from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { recordAuditLog } from '../lib/audit.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const branchesRouter = Router();

branchesRouter.use(authenticate);

branchesRouter.get('/', async (req, res, next) => {
  try {
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    const branches = await prisma.branch.findMany({
      where: companyId ? { companyId } : undefined,
      include: { allowedIps: { orderBy: { createdAt: 'desc' } } },
      orderBy: { createdAt: 'asc' },
    });
    res.status(200).json({ success: true, data: branches });
  } catch (err) {
    next(err);
  }
});

branchesRouter.post('/', requirePermission('branch:manage'), async (req, res, next) => {
  try {
    const input = createBranchSchema.parse(req.body);
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    if (!companyId) {
      throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');
    }

    const branch = await prisma.branch.create({
      data: { companyId, ...input },
      include: { allowedIps: true },
    });

    await recordAuditLog({
      companyId,
      actorId: req.user?.sub,
      action: 'BRANCH_CREATED',
      entityType: 'Branch',
      entityId: branch.id,
      afterJson: branch,
      ipAddress: req.ip,
    });

    res.status(201).json({ success: true, data: branch });
  } catch (err) {
    next(err);
  }
});

branchesRouter.post('/:branchId/ips', requirePermission('branch:manage'), async (req, res, next) => {
  try {
    const input = createBranchIpSchema.parse(req.body);
    const branch = await prisma.branch.findUnique({ where: { id: req.params.branchId } });
    if (!branch) {
      throw new AppError(404, 'BRANCH_NOT_FOUND', 'Branch not found');
    }

    const branchIp = await prisma.branchIp.create({
      data: {
        branchId: branch.id,
        cidr: input.cidr,
        label: input.label,
      },
    });

    await recordAuditLog({
      companyId: branch.companyId,
      actorId: req.user?.sub,
      action: 'BRANCH_IP_ADDED',
      entityType: 'BranchIp',
      entityId: branchIp.id,
      afterJson: branchIp,
      ipAddress: req.ip,
    });

    res.status(201).json({ success: true, data: branchIp });
  } catch (err) {
    next(err);
  }
});

branchesRouter.delete('/:branchId/ips/:ipId', requirePermission('branch:manage'), async (req, res, next) => {
  try {
    const existing = await prisma.branchIp.findUnique({
      where: { id: req.params.ipId },
      include: { branch: true },
    });
    if (!existing || existing.branchId !== req.params.branchId) {
      throw new AppError(404, 'BRANCH_IP_NOT_FOUND', 'Branch IP not found');
    }

    await prisma.branchIp.delete({ where: { id: existing.id } });

    await recordAuditLog({
      companyId: existing.branch.companyId,
      actorId: req.user?.sub,
      action: 'BRANCH_IP_REMOVED',
      entityType: 'BranchIp',
      entityId: existing.id,
      beforeJson: existing,
      ipAddress: req.ip,
    });

    res.status(200).json({ success: true, message: 'Branch IP removed' });
  } catch (err) {
    next(err);
  }
});

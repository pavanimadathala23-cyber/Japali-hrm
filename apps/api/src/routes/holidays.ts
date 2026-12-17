import { Router } from 'express';
import { createHolidaySchema } from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const holidaysRouter = Router();

holidaysRouter.use(authenticate);

holidaysRouter.get('/', async (req, res, next) => {
  try {
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    const holidays = await prisma.holidayCalendar.findMany({
      where: companyId ? { companyId } : undefined,
      include: { branch: { select: { id: true, name: true, code: true } } },
      orderBy: { date: 'asc' },
    });
    res.status(200).json({ success: true, data: holidays });
  } catch (err) {
    next(err);
  }
});

holidaysRouter.post('/', requirePermission('branch:manage'), async (req, res, next) => {
  try {
    const input = createHolidaySchema.parse(req.body);
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    if (!companyId) {
      throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');
    }

    const holiday = await prisma.holidayCalendar.create({
      data: {
        companyId,
        name: input.name,
        date: new Date(`${input.date}T00:00:00.000Z`),
        branchId: input.branchId ?? null,
        isOptional: input.isOptional,
      },
    });
    res.status(201).json({ success: true, data: holiday });
  } catch (err) {
    next(err);
  }
});

holidaysRouter.delete('/:id', requirePermission('branch:manage'), async (req, res, next) => {
  try {
    await prisma.holidayCalendar.delete({ where: { id: req.params.id } });
    res.status(200).json({ success: true, message: 'Holiday removed' });
  } catch (err) {
    next(err);
  }
});

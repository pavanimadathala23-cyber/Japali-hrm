import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';

export const departmentsRouter = Router();

departmentsRouter.use(authenticate);

departmentsRouter.get('/', async (req, res, next) => {
  try {
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    const departments = await prisma.department.findMany({
      where: companyId ? { companyId, isActive: true } : { isActive: true },
      orderBy: { name: 'asc' },
    });
    res.status(200).json({ success: true, data: departments });
  } catch (err) {
    next(err);
  }
});

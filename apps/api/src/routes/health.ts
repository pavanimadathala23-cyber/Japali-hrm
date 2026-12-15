import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  let dbStatus: 'up' | 'down' = 'down';
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = 'up';
  } catch {
    dbStatus = 'down';
  }

  res.status(200).json({
    success: true,
    data: {
      service: 'smart-hrms-api',
      status: 'ok',
      database: dbStatus,
      timestamp: new Date().toISOString(),
    },
  });
});

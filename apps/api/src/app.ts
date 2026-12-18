import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { pinoHttp } from 'pino-http';
import { corsOrigins, env } from './config/env.js';
import { logger } from './config/logger.js';
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { companyRouter } from './routes/company.js';
import { branchesRouter } from './routes/branches.js';
import { shiftsRouter } from './routes/shifts.js';
import { holidaysRouter } from './routes/holidays.js';
import { departmentsRouter } from './routes/departments.js';
import { employeesRouter } from './routes/employees.js';
import { attendanceRouter } from './routes/attendance.js';
import { leavesRouter } from './routes/leaves.js';
import { documentsRouter } from './routes/documents.js';
import { tasksRouter } from './routes/tasks.js';
import { departmentOpsRouter } from './routes/departmentOps.js';
import { performanceRouter } from './routes/performance.js';
import { payrollRouter } from './routes/payroll.js';
import { notificationsRouter } from './routes/notifications.js';
import { dashboardRouter } from './routes/dashboard.js';
import { reportsRouter } from './routes/reports.js';
import { auditLogsRouter } from './routes/auditLogs.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  // Trust exact proxy hops (Nginx on Bluehost VPS) so req.ip cannot be spoofed via X-Forwarded-For
  app.set('trust proxy', env.TRUST_PROXY_HOPS);

  app.use(helmet());
  app.use(
    cors({
      origin: corsOrigins,
      credentials: true,
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(pinoHttp({ logger }));

  app.use(
    '/api',
    rateLimit({
      windowMs: 60 * 1000,
      max: process.env.NODE_ENV === 'test' ? 1000 : 180,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );

  app.use('/health', healthRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/company', companyRouter);
  app.use('/api/v1/branches', branchesRouter);
  app.use('/api/v1/shifts', shiftsRouter);
  app.use('/api/v1/holidays', holidaysRouter);
  app.use('/api/v1/departments', departmentsRouter);
  app.use('/api/v1/employees', employeesRouter);
  app.use('/api/v1/attendance', attendanceRouter);
  app.use('/api/v1/leaves', leavesRouter);
  app.use('/api/v1/documents', documentsRouter);
  app.use('/api/v1/tasks', tasksRouter);
  app.use('/api/v1/dept-ops', departmentOpsRouter);
  app.use('/api/v1/performance', performanceRouter);
  app.use('/api/v1/payroll', payrollRouter);
  app.use('/api/v1/notifications', notificationsRouter);
  app.use('/api/v1/dashboard', dashboardRouter);
  app.use('/api/v1/reports', reportsRouter);
  app.use('/api/v1/audit-logs', auditLogsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

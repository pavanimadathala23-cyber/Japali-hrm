import { Router } from 'express';
import {
  createCampaignSchema,
  createDeliverableSchema,
  createItTicketSchema,
  createLeadSchema,
  logCallActivitySchema,
  logDeploymentSchema,
} from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const departmentOpsRouter = Router();

departmentOpsRouter.use(authenticate);

// ---------- TELECALLING ----------
departmentOpsRouter.get('/telecalling/leads', async (req, res, next) => {
  try {
    const leads = await prisma.telecallingLead.findMany({
      where: { companyId: req.user!.companyId },
      include: { callLogs: { orderBy: { calledAt: 'desc' }, take: 3 } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.status(200).json({ success: true, data: leads });
  } catch (err) {
    next(err);
  }
});

departmentOpsRouter.post('/telecalling/leads', async (req, res, next) => {
  try {
    const input = createLeadSchema.parse(req.body);
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    if (!companyId) throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');

    const lead = await prisma.telecallingLead.create({
      data: {
        companyId,
        assignedToId: input.assignedToId ?? req.user!.employeeId ?? null,
        name: input.name,
        phone: input.phone,
        source: input.source ?? null,
      },
    });
    res.status(201).json({ success: true, data: lead });
  } catch (err) {
    next(err);
  }
});

departmentOpsRouter.post('/telecalling/calls', async (req, res, next) => {
  try {
    const input = logCallActivitySchema.parse(req.body);
    const employeeId = req.user!.employeeId;
    if (!employeeId) throw new AppError(400, 'EMPLOYEE_REQUIRED', 'Employee profile required');

    const nextStatus =
      input.outcome === 'CONVERTED'
        ? 'CONVERTED'
        : input.outcome === 'NOT_INTERESTED'
          ? 'LOST'
          : input.outcome === 'CALLBACK' || input.outcome === 'INTERESTED'
            ? 'FOLLOW_UP'
            : 'CONTACTED';

    const [callLog, updatedLead] = await prisma.$transaction([
      prisma.telecallingCallLog.create({
        data: {
          leadId: input.leadId,
          employeeId,
          outcome: input.outcome,
          durationSeconds: input.durationSeconds,
          notes: input.notes ?? null,
        },
      }),
      prisma.telecallingLead.update({
        where: { id: input.leadId },
        data: {
          status: nextStatus,
          nextFollowUpAt: input.nextFollowUpAt ? new Date(input.nextFollowUpAt) : undefined,
        },
      }),
    ]);

    res.status(201).json({ success: true, data: { callLog, lead: updatedLead } });
  } catch (err) {
    next(err);
  }
});

// ---------- DIGITAL MARKETING ----------
departmentOpsRouter.get('/marketing/campaigns', async (req, res, next) => {
  try {
    const campaigns = await prisma.marketingCampaign.findMany({
      where: { companyId: req.user!.companyId },
      include: { deliverables: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.status(200).json({ success: true, data: campaigns });
  } catch (err) {
    next(err);
  }
});

departmentOpsRouter.post('/marketing/campaigns', async (req, res, next) => {
  try {
    const input = createCampaignSchema.parse(req.body);
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    if (!companyId) throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');

    const campaign = await prisma.marketingCampaign.create({
      data: {
        companyId,
        clientName: input.clientName,
        campaignName: input.campaignName,
        channel: input.channel,
        startDate: new Date(`${input.startDate}T00:00:00.000Z`),
        endDate: input.endDate ? new Date(`${input.endDate}T00:00:00.000Z`) : null,
      },
    });
    res.status(201).json({ success: true, data: campaign });
  } catch (err) {
    next(err);
  }
});

departmentOpsRouter.post('/marketing/deliverables', async (req, res, next) => {
  try {
    const input = createDeliverableSchema.parse(req.body);
    const deliverable = await prisma.marketingDeliverable.create({ data: input });
    res.status(201).json({ success: true, data: deliverable });
  } catch (err) {
    next(err);
  }
});

// ---------- IT & DEVELOPMENT ----------
departmentOpsRouter.get('/it/tickets', async (req, res, next) => {
  try {
    const tickets = await prisma.itTicket.findMany({
      where: { companyId: req.user!.companyId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.status(200).json({ success: true, data: tickets });
  } catch (err) {
    next(err);
  }
});

departmentOpsRouter.post('/it/tickets', async (req, res, next) => {
  try {
    const input = createItTicketSchema.parse(req.body);
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    if (!companyId) throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');

    const ticket = await prisma.itTicket.create({
      data: {
        companyId,
        projectId: input.projectId ?? null,
        reporterId: req.user!.employeeId ?? req.user!.sub,
        title: input.title,
        ticketType: input.ticketType,
        severity: input.severity,
        description: input.description ?? null,
      },
    });
    res.status(201).json({ success: true, data: ticket });
  } catch (err) {
    next(err);
  }
});

departmentOpsRouter.get('/it/deployments', async (req, res, next) => {
  try {
    const deployments = await prisma.itDeploymentLog.findMany({
      where: { companyId: req.user!.companyId },
      orderBy: { deployedAt: 'desc' },
      take: 50,
    });
    res.status(200).json({ success: true, data: deployments });
  } catch (err) {
    next(err);
  }
});

departmentOpsRouter.post('/it/deployments', async (req, res, next) => {
  try {
    const input = logDeploymentSchema.parse(req.body);
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    if (!companyId) throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');

    const deployment = await prisma.itDeploymentLog.create({
      data: {
        companyId,
        projectId: input.projectId ?? null,
        deployedBy: req.user!.employeeId ?? req.user!.sub,
        version: input.version,
        environment: input.environment,
        status: input.status,
        commitSha: input.commitSha ?? null,
        notes: input.notes ?? null,
      },
    });
    res.status(201).json({ success: true, data: deployment });
  } catch (err) {
    next(err);
  }
});

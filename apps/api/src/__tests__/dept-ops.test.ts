import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { RoleCode } from '@hrms/shared';
import { signAccessToken } from '../lib/jwt.js';

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    $transaction: vi.fn(async (ops: Promise<unknown>[]) => Promise.all(ops)),
    telecallingLead: { findMany: vi.fn(), create: vi.fn(), update: vi.fn() },
    telecallingCallLog: { create: vi.fn() },
    marketingCampaign: { findMany: vi.fn(), create: vi.fn() },
    marketingDeliverable: { create: vi.fn() },
    itTicket: { findMany: vi.fn(), create: vi.fn() },
    itDeploymentLog: { findMany: vi.fn(), create: vi.fn() },
  },
}));

vi.mock('../lib/prisma.js', () => ({ prisma: mockPrisma }));

import { createApp } from '../app.js';

describe('Department Operations (Telecalling, Marketing, IT & Dev)', () => {
  const app = createApp();
  const empToken = signAccessToken({
    sub: 'u-1',
    role: RoleCode.EMPLOYEE,
    sessionId: 's-1',
    companyId: 'comp-1',
    employeeId: 'emp-1',
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('logs a Telecalling conversion call and updates lead status to CONVERTED', async () => {
    mockPrisma.telecallingCallLog.create.mockResolvedValue({ id: 'call-1', outcome: 'CONVERTED' });
    mockPrisma.telecallingLead.update.mockResolvedValue({ id: 'lead-1', status: 'CONVERTED' });

    const res = await request(app)
      .post('/api/v1/dept-ops/telecalling/calls')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ leadId: 'lead-1', outcome: 'CONVERTED', durationSeconds: 240 });

    expect(res.status).toBe(201);
    expect(res.body.data.lead.status).toBe('CONVERTED');
  });

  it('creates a Digital Marketing campaign', async () => {
    mockPrisma.marketingCampaign.create.mockResolvedValue({
      id: 'camp-1',
      clientName: 'Japali',
      campaignName: 'Q1 SEO Growth',
      channel: 'SEO',
    });

    const res = await request(app)
      .post('/api/v1/dept-ops/marketing/campaigns')
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        clientName: 'Japali',
        campaignName: 'Q1 SEO Growth',
        channel: 'SEO',
        startDate: '2026-12-20',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.channel).toBe('SEO');
  });

  it('logs an IT & Development deployment', async () => {
    mockPrisma.itDeploymentLog.create.mockResolvedValue({
      id: 'dep-1',
      version: 'v1.0.0',
      environment: 'PRODUCTION',
      status: 'SUCCESS',
    });

    const res = await request(app)
      .post('/api/v1/dept-ops/it/deployments')
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        version: 'v1.0.0',
        environment: 'PRODUCTION',
        status: 'SUCCESS',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.environment).toBe('PRODUCTION');
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { isIpInAllowedCidrs, normalizeIp, RoleCode } from '@hrms/shared';
import { signAccessToken } from '../lib/jwt.js';

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    company: { findFirst: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
    branch: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn() },
    branchIp: { create: vi.fn(), findUnique: vi.fn(), delete: vi.fn() },
    shift: { findMany: vi.fn(), create: vi.fn() },
    holidayCalendar: { findMany: vi.fn(), create: vi.fn(), delete: vi.fn() },
    auditLog: { create: vi.fn().mockResolvedValue({}) },
  },
}));

vi.mock('../lib/prisma.js', () => ({ prisma: mockPrisma }));

import { createApp } from '../app.js';

describe('IP & CIDR Verification Utility', () => {
  it('normalizes IPv6-mapped IPv4 and loopback addresses', () => {
    expect(normalizeIp('::ffff:203.0.113.10')).toBe('203.0.113.10');
    expect(normalizeIp('::1')).toBe('127.0.0.1');
  });

  it('matches exact IPv4 and IPv4 CIDR ranges accurately', () => {
    const allowed = ['203.0.113.10/32', '192.168.10.0/24'];
    expect(isIpInAllowedCidrs('203.0.113.10', allowed)).toBe(true);
    expect(isIpInAllowedCidrs('::ffff:203.0.113.10', allowed)).toBe(true);
    expect(isIpInAllowedCidrs('192.168.10.42', allowed)).toBe(true);
    expect(isIpInAllowedCidrs('192.168.11.42', allowed)).toBe(false);
    expect(isIpInAllowedCidrs('not-an-ip', allowed)).toBe(false);
  });
});

describe('Branches & Shifts RBAC', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('denies EMPLOYEE from creating a branch IP (403)', async () => {
    const empToken = signAccessToken({
      sub: 'user-emp',
      role: RoleCode.EMPLOYEE,
      sessionId: 'sess-1',
      companyId: 'comp-1',
    });

    const res = await request(app)
      .post('/api/v1/branches/branch-1/ips')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ cidr: '203.0.113.10/32', label: 'HQ Fiber' });

    expect(res.status).toBe(403);
  });

  it('allows SUPER_ADMIN to create a shift (201)', async () => {
    const adminToken = signAccessToken({
      sub: 'user-admin',
      role: RoleCode.SUPER_ADMIN,
      sessionId: 'sess-2',
      companyId: 'comp-1',
    });
    mockPrisma.shift.create.mockResolvedValue({
      id: 'shift-1',
      companyId: 'comp-1',
      name: 'Morning Shift',
      startTime: '09:00',
      endTime: '18:00',
      graceMinutes: 15,
      breakMinutes: 60,
      overtimeAfterMinutes: 480,
      weeklyOffDays: [0],
    });

    const res = await request(app)
      .post('/api/v1/shifts')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Morning Shift',
        startTime: '09:00',
        endTime: '18:00',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Morning Shift');
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { RoleCode } from '@hrms/shared';
import { signAccessToken } from '../lib/jwt.js';

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    employee: { findUnique: vi.fn() },
    role: { findUnique: vi.fn() },
    auditLog: { findMany: vi.fn(), create: vi.fn().mockResolvedValue({}) },
  },
}));

vi.mock('../lib/prisma.js', () => ({ prisma: mockPrisma }));

import { createApp } from '../app.js';

describe('Day 14 Security Audit & Penetration Suite', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests across protected modules with 401', async () => {
    const endpoints = [
      '/api/v1/employees',
      '/api/v1/attendance/team',
      '/api/v1/leaves',
      '/api/v1/payroll/runs',
      '/api/v1/reports/preview',
      '/api/v1/audit-logs',
    ];
    for (const ep of endpoints) {
      const res = await request(app).get(ep);
      expect(res.status).toBe(401);
    }
  });

  it('prevents X-Forwarded-For spoofing when trust proxy hops = 1', async () => {
    const empToken = signAccessToken({
      sub: 'u-emp',
      role: RoleCode.EMPLOYEE,
      sessionId: 's-1',
      companyId: 'comp-1',
      employeeId: 'emp-1',
    });

    mockPrisma.employee.findUnique.mockResolvedValue({
      id: 'emp-1',
      companyId: 'comp-1',
      shiftId: 'shift-1',
      branch: {
        id: 'branch-1',
        name: 'HQ',
        code: 'HQ',
        timezone: 'Asia/Kolkata',
        allowedIps: [{ cidr: '203.0.113.10/32', isActive: true }],
      },
      shift: { startTime: '09:30', endTime: '18:30', graceMinutes: 15, overtimeAfterMinutes: 480 },
    });

    // Attacker sends forged X-Forwarded-For with allowed IP first, real proxy IP last
    const res = await request(app)
      .post('/api/v1/attendance/check-in')
      .set('Authorization', `Bearer ${empToken}`)
      .set('X-Forwarded-For', '203.0.113.10, 198.51.100.99')
      .send({ deviceId: 'attacker-device' });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('IP_NOT_ALLOWED');
  });

  it('prevents privilege escalation: ADMIN cannot create a SUPER_ADMIN employee (403)', async () => {
    const adminToken = signAccessToken({
      sub: 'u-admin',
      role: RoleCode.ADMIN,
      sessionId: 's-2',
      companyId: 'comp-1',
    });

    const res = await request(app)
      .post('/api/v1/employees')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        email: 'escalate@japali.com',
        password: 'Password@123',
        roleCode: RoleCode.SUPER_ADMIN,
        branchId: 'b-1',
        departmentId: 'd-1',
        firstName: 'Test',
        lastName: 'User',
        designation: 'Admin',
        joiningDate: '2026-12-18',
      });

    expect(res.status).toBe(403);
  });

  it('denies EMPLOYEE from reading audit logs (403) and allows SUPER_ADMIN (200)', async () => {
    const empToken = signAccessToken({
      sub: 'u-emp',
      role: RoleCode.EMPLOYEE,
      sessionId: 's-1',
      companyId: 'comp-1',
    });
    const superToken = signAccessToken({
      sub: 'u-sa',
      role: RoleCode.SUPER_ADMIN,
      sessionId: 's-3',
      companyId: 'comp-1',
    });

    const denied = await request(app)
      .get('/api/v1/audit-logs')
      .set('Authorization', `Bearer ${empToken}`);
    expect(denied.status).toBe(403);

    mockPrisma.auditLog.findMany.mockResolvedValue([
      { id: 'log-1', action: 'PAYROLL_FINALIZED', entityType: 'PayrollRun' },
    ]);
    const allowed = await request(app)
      .get('/api/v1/audit-logs')
      .set('Authorization', `Bearer ${superToken}`);
    expect(allowed.status).toBe(200);
    expect(allowed.body.data).toHaveLength(1);
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { hasPermission, RoleCode } from '@hrms/shared';
import { signAccessToken, signRefreshToken, sha256 } from '../lib/jwt.js';

const { mockPrisma } = vi.hoisted(() => {
  return {
    mockPrisma: {
      $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
      $transaction: vi.fn(async (ops: Promise<unknown>[]) => Promise.all(ops)),
      user: {
        findFirst: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn().mockResolvedValue({}),
      },
      session: {
        create: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn().mockResolvedValue({}),
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
      loginHistory: {
        create: vi.fn().mockResolvedValue({}),
        findMany: vi.fn().mockResolvedValue([]),
      },
      otpCode: {
        create: vi.fn().mockResolvedValue({}),
        findFirst: vi.fn(),
        update: vi.fn().mockResolvedValue({}),
      },
    },
  };
});

vi.mock('../lib/prisma.js', () => ({ prisma: mockPrisma }));

import { createApp } from '../app.js';

describe('RBAC Permission Matrix', () => {
  it('allows SUPER_ADMIN to manage payroll and audit logs', () => {
    expect(hasPermission(RoleCode.SUPER_ADMIN, 'payroll:manage')).toBe(true);
    expect(hasPermission(RoleCode.SUPER_ADMIN, 'audit:read')).toBe(true);
  });

  it('denies EMPLOYEE from payroll:manage, employee:write, and audit:read', () => {
    expect(hasPermission(RoleCode.EMPLOYEE, 'payroll:manage')).toBe(false);
    expect(hasPermission(RoleCode.EMPLOYEE, 'employee:write')).toBe(false);
    expect(hasPermission(RoleCode.EMPLOYEE, 'audit:read')).toBe(false);
    expect(hasPermission(RoleCode.EMPLOYEE, 'attendance:checkin')).toBe(true);
  });
});

describe('Auth & RBAC Endpoints', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('POST /api/v1/auth/login authenticates valid user and returns access + refresh tokens', async () => {
    const passwordHash = await bcrypt.hash('SecretPass123!', 4);
    mockPrisma.user.findFirst.mockResolvedValue({
      id: 'user-1',
      email: 'ganesh@japali.com',
      mobile: '9999999999',
      passwordHash,
      isActive: true,
      role: { code: RoleCode.SUPER_ADMIN },
      employee: {
        id: 'emp-1',
        employeeCode: 'JPL-0001',
        firstName: 'Ganesh',
        lastName: 'Admin',
        designation: 'Super Admin',
        companyId: 'comp-1',
        branchId: 'branch-1',
        departmentId: 'dept-1',
      },
    });
    mockPrisma.session.create.mockResolvedValue({ id: 'sess-1' });

    const res = await request(app).post('/api/v1/auth/login').send({
      identifier: 'JPL-0001',
      password: 'SecretPass123!',
      deviceId: 'iphone-15-pro',
      platform: 'ios',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeTypeOf('string');
    expect(res.body.data.refreshToken).toBeTypeOf('string');
    expect(res.body.data.user.role).toBe(RoleCode.SUPER_ADMIN);
  });

  it('POST /api/v1/auth/login rejects wrong password with 401', async () => {
    const passwordHash = await bcrypt.hash('CorrectPassword!', 4);
    mockPrisma.user.findFirst.mockResolvedValue({
      id: 'user-1',
      email: 'ganesh@japali.com',
      passwordHash,
      isActive: true,
      role: { code: RoleCode.EMPLOYEE },
      employee: null,
    });

    const res = await request(app).post('/api/v1/auth/login').send({
      identifier: 'ganesh@japali.com',
      password: 'WrongPassword!',
    });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('GET /api/v1/auth/rbac-check/audit returns 403 for EMPLOYEE and 200 for SUPER_ADMIN', async () => {
    const employeeToken = signAccessToken({
      sub: 'user-emp',
      role: RoleCode.EMPLOYEE,
      sessionId: 'sess-emp',
    });
    const adminToken = signAccessToken({
      sub: 'user-admin',
      role: RoleCode.SUPER_ADMIN,
      sessionId: 'sess-admin',
    });

    const denied = await request(app)
      .get('/api/v1/auth/rbac-check/audit')
      .set('Authorization', `Bearer ${employeeToken}`);
    expect(denied.status).toBe(403);

    const allowed = await request(app)
      .get('/api/v1/auth/rbac-check/audit')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(allowed.status).toBe(200);
    expect(allowed.body.data.authorized).toBe(true);
  });

  it('POST /api/v1/auth/refresh rotates valid token and revokes on reuse', async () => {
    const refreshToken = signRefreshToken({ sub: 'user-1', sessionId: 'sess-1' });
    mockPrisma.session.findUnique.mockResolvedValue({
      id: 'sess-1',
      userId: 'user-1',
      refreshTokenHash: sha256(refreshToken),
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      user: {
        id: 'user-1',
        role: { code: RoleCode.ADMIN },
        employee: null,
      },
    });

    const rotated = await request(app).post('/api/v1/auth/refresh').send({ refreshToken });
    expect(rotated.status).toBe(200);
    expect(rotated.body.data.accessToken).toBeTypeOf('string');
    expect(rotated.body.data.refreshToken).not.toBe(refreshToken);

    // Simulate reuse of old refreshToken when hash in DB has already changed
    mockPrisma.session.findUnique.mockResolvedValue({
      id: 'sess-1',
      userId: 'user-1',
      refreshTokenHash: sha256(rotated.body.data.refreshToken),
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      user: {
        id: 'user-1',
        role: { code: RoleCode.ADMIN },
        employee: null,
      },
    });

    const reused = await request(app).post('/api/v1/auth/refresh').send({ refreshToken });
    expect(reused.status).toBe(401);
    expect(reused.body.error.code).toBe('TOKEN_REUSE_DETECTED');
    expect(mockPrisma.session.update).toHaveBeenCalled();
  });
});

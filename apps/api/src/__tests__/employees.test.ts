import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { RoleCode } from '@hrms/shared';
import { signAccessToken } from '../lib/jwt.js';
import { extractNextSequence } from '../routes/employees.js';

const { mockPrisma } = vi.hoisted(() => {
  const tx = {
    employee: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    user: {
      create: vi.fn(),
    },
    employeeHistory: {
      create: vi.fn().mockResolvedValue({}),
    },
  };
  return {
    mockPrisma: {
      $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
      $transaction: vi.fn(async (fn: (client: typeof tx) => unknown) => fn(tx)),
      __tx: tx,
      company: { findFirst: vi.fn() },
      role: { findUnique: vi.fn() },
      employee: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
      },
      auditLog: { create: vi.fn().mockResolvedValue({}) },
    },
  };
});

vi.mock('../lib/prisma.js', () => ({ prisma: mockPrisma }));

import { createApp } from '../app.js';

describe('Employee Onboarding & RBAC', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('extractNextSequence increments JPL-XXXX codes accurately', () => {
    expect(extractNextSequence(null)).toBe(1);
    expect(extractNextSequence('JPL-0001')).toBe(2);
    expect(extractNextSequence('JPL-0049')).toBe(50);
  });

  it('denies EMPLOYEE from listing all employees (403)', async () => {
    const empToken = signAccessToken({
      sub: 'u-emp',
      role: RoleCode.EMPLOYEE,
      sessionId: 's-1',
      companyId: 'comp-1',
    });

    const res = await request(app)
      .get('/api/v1/employees')
      .set('Authorization', `Bearer ${empToken}`);

    expect(res.status).toBe(403);
  });

  it('allows HR_MANAGER to onboard employee with auto-generated JPL-0002 ID', async () => {
    const hrToken = signAccessToken({
      sub: 'u-hr',
      role: RoleCode.HR_MANAGER,
      sessionId: 's-2',
      companyId: 'comp-1',
    });

    mockPrisma.role.findUnique.mockResolvedValue({ id: 'role-emp', code: RoleCode.EMPLOYEE });
    mockPrisma.__tx.employee.findFirst.mockResolvedValue({ employeeCode: 'JPL-0001' });
    mockPrisma.__tx.user.create.mockResolvedValue({ id: 'u-new' });
    mockPrisma.__tx.employee.create.mockResolvedValue({
      id: 'emp-2',
      employeeCode: 'JPL-0002',
      firstName: 'Aarav',
      lastName: 'Sharma',
      designation: 'Telecaller',
    });

    const res = await request(app)
      .post('/api/v1/employees')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        email: 'aarav@japali.com',
        password: 'Password@123',
        branchId: 'branch-1',
        departmentId: 'dept-1',
        firstName: 'Aarav',
        lastName: 'Sharma',
        designation: 'Telecaller',
        joiningDate: '2026-12-16',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.employeeCode).toBe('JPL-0002');
  });
});

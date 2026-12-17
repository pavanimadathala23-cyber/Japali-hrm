import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { computePayslipAmounts, RoleCode } from '@hrms/shared';
import { signAccessToken } from '../lib/jwt.js';

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    salaryStructure: { upsert: vi.fn(), findMany: vi.fn() },
    payrollRun: { create: vi.fn(), update: vi.fn(), findMany: vi.fn() },
    payslip: { create: vi.fn(), findMany: vi.fn(), findUnique: vi.fn() },
    attendanceRecord: { findMany: vi.fn() },
    employee: { findUnique: vi.fn() },
    auditLog: { create: vi.fn().mockResolvedValue({}) },
  },
}));

vi.mock('../lib/prisma.js', () => ({ prisma: mockPrisma }));
vi.mock('../lib/s3.js', () => ({
  uploadBufferToS3: vi.fn().mockResolvedValue(undefined),
  createPresignedDownloadUrl: vi.fn().mockResolvedValue('https://s3.example.com/payslip.pdf'),
  createPresignedUploadUrl: vi.fn().mockResolvedValue('https://s3.example.com/upload'),
}));

import { createApp } from '../app.js';

describe('Payroll Calculation & Strict Access Isolation', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('computes net pay with overtime, bonus, and unpaid absent deductions', () => {
    const res = computePayslipAmounts({
      basicPay: 20000,
      hra: 8000,
      allowances: 2000, // grossFixed = 30000
      fixedDeductions: 1800,
      overtimeHourlyRate: 250,
      overtimeMinutes: 120, // 2h = 500
      workingDaysInMonth: 30,
      unpaidAbsentDays: 1, // 1000 deduction
      bonus: 1500,
    });
    expect(res.grossFixed).toBe(30000);
    expect(res.overtimePay).toBe(500);
    expect(res.attendanceDeduction).toBe(1000);
    expect(res.totalEarnings).toBe(32000);
    expect(res.totalDeductions).toBe(2800);
    expect(res.netPay).toBe(29200);
  });

  it('denies EMPLOYEE from running monthly payroll (403)', async () => {
    const empToken = signAccessToken({
      sub: 'u-emp',
      role: RoleCode.EMPLOYEE,
      sessionId: 's-1',
      companyId: 'comp-1',
      employeeId: 'emp-1',
    });

    const res = await request(app)
      .post('/api/v1/payroll/run')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ year: 2026, month: 12 });

    expect(res.status).toBe(403);
  });

  it('blocks IDOR: EMPLOYEE A cannot download EMPLOYEE B payslip (403)', async () => {
    const empAToken = signAccessToken({
      sub: 'u-emp-a',
      role: RoleCode.EMPLOYEE,
      sessionId: 's-2',
      companyId: 'comp-1',
      employeeId: 'emp-A',
    });

    mockPrisma.payslip.findUnique.mockResolvedValue({
      id: 'slip-b',
      employeeId: 'emp-B',
      pdfStorageKey: 'companies/c1/payroll/2026-12/JPL-0002.pdf',
    });

    const res = await request(app)
      .get('/api/v1/payroll/payslips/slip-b/download-url')
      .set('Authorization', `Bearer ${empAToken}`);

    expect(res.status).toBe(403);
  });
});

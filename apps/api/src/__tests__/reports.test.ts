import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { AttendanceStatus, RoleCode } from '@hrms/shared';
import { signAccessToken } from '../lib/jwt.js';

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    attendanceRecord: { findMany: vi.fn() },
    leaveRequest: { findMany: vi.fn() },
    task: { findMany: vi.fn() },
    performanceReview: { findMany: vi.fn() },
    payslip: { findMany: vi.fn() },
  },
}));

vi.mock('../lib/prisma.js', () => ({ prisma: mockPrisma }));

import { createApp } from '../app.js';

describe('Reports & Analytics Exports (PDF & Excel)', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('denies EMPLOYEE from exporting reports (403)', async () => {
    const empToken = signAccessToken({
      sub: 'u-emp',
      role: RoleCode.EMPLOYEE,
      sessionId: 's-1',
      companyId: 'comp-1',
    });

    const res = await request(app)
      .get('/api/v1/reports/export?type=ATTENDANCE&format=xlsx')
      .set('Authorization', `Bearer ${empToken}`);

    expect(res.status).toBe(403);
  });

  it('exports ATTENDANCE report as .xlsx for HR_MANAGER', async () => {
    const hrToken = signAccessToken({
      sub: 'u-hr',
      role: RoleCode.HR_MANAGER,
      sessionId: 's-2',
      companyId: 'comp-1',
    });

    mockPrisma.attendanceRecord.findMany.mockResolvedValue([
      {
        date: new Date('2026-12-17T00:00:00.000Z'),
        status: AttendanceStatus.PRESENT,
        lateMinutes: 0,
        totalWorkMinutes: 480,
        overtimeMinutes: 0,
        employee: { employeeCode: 'JPL-0001', firstName: 'Ganesh', lastName: 'Admin' },
      },
    ]);

    const res = await request(app)
      .get('/api/v1/reports/export?type=ATTENDANCE&format=xlsx')
      .set('Authorization', `Bearer ${hrToken}`);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    expect(res.headers['content-disposition']).toContain('.xlsx');
  });

  it('exports ATTENDANCE report as .pdf for ADMIN', async () => {
    const adminToken = signAccessToken({
      sub: 'u-admin',
      role: RoleCode.ADMIN,
      sessionId: 's-3',
      companyId: 'comp-1',
    });

    mockPrisma.attendanceRecord.findMany.mockResolvedValue([]);

    const res = await request(app)
      .get('/api/v1/reports/export?type=ATTENDANCE&format=pdf')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/pdf');
    expect(res.headers['content-disposition']).toContain('.pdf');
  });
});

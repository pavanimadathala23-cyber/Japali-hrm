import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { CorrectionStatus, RoleCode } from '@hrms/shared';
import { signAccessToken } from '../lib/jwt.js';

const { mockPrisma } = vi.hoisted(() => {
  const tx = {
    attendanceCorrectionRequest: { update: vi.fn() },
    attendanceRecord: { findUnique: vi.fn(), upsert: vi.fn() },
    auditLog: { create: vi.fn().mockResolvedValue({}) },
  };
  return {
    mockPrisma: {
      $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
      $transaction: vi.fn(async (fn: (client: typeof tx) => unknown) => fn(tx)),
      __tx: tx,
      employee: { findUnique: vi.fn() },
      attendanceCorrectionRequest: {
        create: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
      },
      attendanceRecord: { findMany: vi.fn() },
    },
  };
});

vi.mock('../lib/prisma.js', () => ({ prisma: mockPrisma }));

import { createApp } from '../app.js';

describe('Attendance Corrections & Team Console', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('denies EMPLOYEE from reviewing correction requests (403)', async () => {
    const empToken = signAccessToken({
      sub: 'u-emp',
      role: RoleCode.EMPLOYEE,
      sessionId: 's-1',
      companyId: 'comp-1',
    });

    const res = await request(app)
      .patch('/api/v1/attendance/corrections/corr-1/review')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ status: 'APPROVED' });

    expect(res.status).toBe(403);
  });

  it('allows HR_MANAGER to approve correction and upserts AttendanceRecord + AuditLog', async () => {
    const hrToken = signAccessToken({
      sub: 'u-hr',
      role: RoleCode.HR_MANAGER,
      sessionId: 's-2',
      companyId: 'comp-1',
    });

    mockPrisma.attendanceCorrectionRequest.findUnique.mockResolvedValue({
      id: 'corr-1',
      companyId: 'comp-1',
      employeeId: 'emp-1',
      date: new Date('2026-12-16T00:00:00.000Z'),
      requestedCheckInAt: new Date('2026-12-16T04:00:00.000Z'),
      requestedCheckOutAt: new Date('2026-12-16T13:00:00.000Z'),
      reason: 'Forgot mobile at home',
      status: CorrectionStatus.PENDING,
      employee: { shiftId: 'shift-1', shift: { overtimeAfterMinutes: 480 } },
    });

    mockPrisma.__tx.attendanceCorrectionRequest.update.mockResolvedValue({
      id: 'corr-1',
      status: CorrectionStatus.APPROVED,
    });
    mockPrisma.__tx.attendanceRecord.findUnique.mockResolvedValue(null);
    mockPrisma.__tx.attendanceRecord.upsert.mockResolvedValue({ id: 'att-1' });

    const res = await request(app)
      .patch('/api/v1/attendance/corrections/corr-1/review')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ status: 'APPROVED', reviewNote: 'Verified with manager' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe(CorrectionStatus.APPROVED);
    expect(mockPrisma.__tx.attendanceRecord.upsert).toHaveBeenCalled();
    expect(mockPrisma.__tx.auditLog.create).toHaveBeenCalled();
  });
});

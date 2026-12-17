import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { LeaveStatus, LeaveType, RoleCode } from '@hrms/shared';
import { signAccessToken } from '../lib/jwt.js';

const { mockPrisma } = vi.hoisted(() => {
  const tx = {
    leaveRequest: { update: vi.fn() },
    leaveBalance: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    attendanceRecord: { upsert: vi.fn().mockResolvedValue({}) },
  };
  return {
    mockPrisma: {
      $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
      $transaction: vi.fn(async (fn: (client: typeof tx) => unknown) => fn(tx)),
      __tx: tx,
      employee: { findUnique: vi.fn() },
      holidayCalendar: { findMany: vi.fn().mockResolvedValue([]) },
      leaveBalance: { findUnique: vi.fn(), findMany: vi.fn() },
      leaveRequest: { findFirst: vi.fn(), findUnique: vi.fn(), create: vi.fn(), findMany: vi.fn() },
      employeeDocument: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn() },
      auditLog: { create: vi.fn().mockResolvedValue({}) },
    },
  };
});

vi.mock('../lib/prisma.js', () => ({ prisma: mockPrisma }));
vi.mock('../lib/s3.js', () => ({
  createPresignedUploadUrl: vi.fn().mockResolvedValue('https://s3.example.com/upload?sig=1'),
  createPresignedDownloadUrl: vi.fn().mockResolvedValue('https://s3.example.com/download?sig=1'),
}));

import { createApp } from '../app.js';

describe('Leave Management & Document Vault Security', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects overlapping leave request with 409 LEAVE_OVERLAP', async () => {
    const empToken = signAccessToken({
      sub: 'u-emp-1',
      role: RoleCode.EMPLOYEE,
      sessionId: 's-1',
      companyId: 'comp-1',
      employeeId: 'emp-1',
    });

    mockPrisma.employee.findUnique.mockResolvedValue({
      id: 'emp-1',
      companyId: 'comp-1',
      shift: { weeklyOffDays: [0] },
    });
    mockPrisma.leaveRequest.findFirst.mockResolvedValue({ id: 'existing-leave' });

    const res = await request(app)
      .post('/api/v1/leaves')
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        leaveType: LeaveType.CASUAL,
        startDate: '2026-12-21',
        endDate: '2026-12-22',
        reason: 'Family function',
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('LEAVE_OVERLAP');
  });

  it('approving leave atomically deducts balance and marks ON_LEAVE in attendance', async () => {
    const hrToken = signAccessToken({
      sub: 'u-hr',
      role: RoleCode.HR_MANAGER,
      sessionId: 's-2',
      companyId: 'comp-1',
    });

    mockPrisma.leaveRequest.findUnique.mockResolvedValue({
      id: 'leave-1',
      companyId: 'comp-1',
      employeeId: 'emp-1',
      leaveType: LeaveType.CASUAL,
      startDate: new Date('2026-12-21T00:00:00.000Z'),
      endDate: new Date('2026-12-22T00:00:00.000Z'),
      totalDays: 2,
      status: LeaveStatus.PENDING,
      employee: { shiftId: 'shift-1' },
    });
    mockPrisma.__tx.leaveRequest.update.mockResolvedValue({
      id: 'leave-1',
      status: LeaveStatus.APPROVED,
    });

    const res = await request(app)
      .patch('/api/v1/leaves/leave-1/review')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ status: 'APPROVED' });

    expect(res.status).toBe(200);
    expect(mockPrisma.__tx.leaveBalance.updateMany).toHaveBeenCalled();
    expect(mockPrisma.__tx.attendanceRecord.upsert).toHaveBeenCalledTimes(2);
  });

  it('blocks IDOR: EMPLOYEE A cannot download EMPLOYEE B document (403)', async () => {
    const empAToken = signAccessToken({
      sub: 'u-emp-a',
      role: RoleCode.EMPLOYEE,
      sessionId: 's-3',
      companyId: 'comp-1',
      employeeId: 'emp-A',
    });

    mockPrisma.employeeDocument.findUnique.mockResolvedValue({
      id: 'doc-b',
      employeeId: 'emp-B',
      storageKey: 'companies/c1/employees/emp-B/ID_PROOF/aadhaar.pdf',
    });

    const res = await request(app)
      .get('/api/v1/documents/doc-b/download-url')
      .set('Authorization', `Bearer ${empAToken}`);

    expect(res.status).toBe(403);
  });

  it('allows EMPLOYEE A to get 60s signed download URL for own document', async () => {
    const empAToken = signAccessToken({
      sub: 'u-emp-a',
      role: RoleCode.EMPLOYEE,
      sessionId: 's-3',
      companyId: 'comp-1',
      employeeId: 'emp-A',
    });

    mockPrisma.employeeDocument.findUnique.mockResolvedValue({
      id: 'doc-a',
      employeeId: 'emp-A',
      storageKey: 'companies/c1/employees/emp-A/ID_PROOF/pan.pdf',
    });

    const res = await request(app)
      .get('/api/v1/documents/doc-a/download-url')
      .set('Authorization', `Bearer ${empAToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.expiresInSeconds).toBe(60);
    expect(res.body.data.downloadUrl).toContain('https://');
  });
});

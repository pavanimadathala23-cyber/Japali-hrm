import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { AttendanceStatus, RoleCode } from '@hrms/shared';
import { signAccessToken } from '../lib/jwt.js';

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    announcement: { findMany: vi.fn(), create: vi.fn() },
    notification: { findMany: vi.fn(), createMany: vi.fn(), updateMany: vi.fn() },
    employee: { findMany: vi.fn(), count: vi.fn() },
    attendanceRecord: { findMany: vi.fn() },
    leaveRequest: { count: vi.fn() },
    attendanceCorrectionRequest: { count: vi.fn() },
    task: { count: vi.fn() },
    payrollRun: { findFirst: vi.fn() },
    session: { findMany: vi.fn().mockResolvedValue([]) },
  },
}));

vi.mock('../lib/prisma.js', () => ({ prisma: mockPrisma }));

import { createApp } from '../app.js';

describe('Notifications & Admin Command Dashboard', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('publishes announcement and dispatches in-app notifications to active employees', async () => {
    const hrToken = signAccessToken({
      sub: 'u-hr',
      role: RoleCode.HR_MANAGER,
      sessionId: 's-1',
      companyId: 'comp-1',
    });

    mockPrisma.announcement.create.mockResolvedValue({
      id: 'ann-1',
      title: 'Holiday Notice',
      message: 'Office closed on Jan 26',
    });
    mockPrisma.employee.findMany.mockResolvedValue([{ userId: 'u-1' }, { userId: 'u-2' }]);
    mockPrisma.notification.createMany.mockResolvedValue({ count: 2 });

    const res = await request(app)
      .post('/api/v1/notifications/announcements')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        title: 'Holiday Notice',
        message: 'Office closed on Jan 26',
        sendPush: false,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.delivery.inAppCount).toBe(2);
  });

  it('returns live Admin Command Dashboard counters', async () => {
    const adminToken = signAccessToken({
      sub: 'u-admin',
      role: RoleCode.ADMIN,
      sessionId: 's-2',
      companyId: 'comp-1',
    });

    mockPrisma.employee.count.mockResolvedValueOnce(25).mockResolvedValueOnce(24);
    mockPrisma.attendanceRecord.findMany.mockResolvedValue([
      { status: AttendanceStatus.PRESENT },
      { status: AttendanceStatus.LATE },
      { status: AttendanceStatus.ON_LEAVE },
    ]);
    mockPrisma.leaveRequest.count.mockResolvedValue(3);
    mockPrisma.attendanceCorrectionRequest.count.mockResolvedValue(2);
    mockPrisma.task.count.mockResolvedValue(14);
    mockPrisma.payrollRun.findFirst.mockResolvedValue({ year: 2026, month: 12, totalNetPay: 450000 });

    const res = await request(app)
      .get('/api/v1/dashboard/summary')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.totalEmployees).toBe(25);
    expect(res.body.data.presentToday).toBe(2);
    expect(res.body.data.lateToday).toBe(1);
    expect(res.body.data.pendingApprovals).toBe(5);
    expect(res.body.data.activeTasks).toBe(14);
  });
});

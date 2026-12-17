import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import {
  AttendanceStatus,
  computeCheckoutMetrics,
  computeLateMinutes,
  RoleCode,
} from '@hrms/shared';
import { signAccessToken } from '../lib/jwt.js';

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    $transaction: vi.fn(async (ops: Promise<unknown>[]) => Promise.all(ops)),
    employee: { findUnique: vi.fn() },
    attendanceRecord: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      findMany: vi.fn(),
    },
    attendanceBreak: {
      create: vi.fn(),
      update: vi.fn(),
    },
    auditLog: { create: vi.fn().mockResolvedValue({}) },
  },
}));

vi.mock('../lib/prisma.js', () => ({ prisma: mockPrisma }));

import { createApp } from '../app.js';

describe('Attendance Time & Overtime Calculations', () => {
  it('computes late minutes respecting shift grace period', () => {
    expect(computeLateMinutes(9 * 60 + 40, '09:30', 15)).toBe(0); // within 15m grace
    expect(computeLateMinutes(9 * 60 + 50, '09:30', 15)).toBe(20); // 20m late
  });

  it('computes net work minutes and overtime after subtracting breaks', () => {
    const checkInAt = new Date('2026-12-16T04:00:00.000Z');
    const checkOutAt = new Date('2026-12-16T14:00:00.000Z'); // 10 hours = 600 mins
    const metrics = computeCheckoutMetrics({
      checkInAt,
      checkOutAt,
      totalBreakMinutes: 60,
      shiftEndHHMM: '18:30',
      checkOutMinutesOfDay: 19 * 60 + 30,
      overtimeAfterMinutes: 480,
    });
    expect(metrics.totalWorkMinutes).toBe(540); // 600 - 60
    expect(metrics.overtimeMinutes).toBe(60); // 540 - 480
    expect(metrics.earlyLeaveMinutes).toBe(0);
  });
});

describe('IP-Based Attendance Endpoints', () => {
  const app = createApp();
  const empToken = signAccessToken({
    sub: 'u-emp-1',
    role: RoleCode.EMPLOYEE,
    sessionId: 'sess-1',
    companyId: 'comp-1',
    employeeId: 'emp-1',
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('blocks check-in with 403 IP_NOT_ALLOWED when IP is outside branch CIDRs', async () => {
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

    const res = await request(app)
      .post('/api/v1/attendance/check-in')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ deviceId: 'android-1' });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('IP_NOT_ALLOWED');
  });

  it('allows check-in on allowed IP (127.0.0.1) and blocks duplicate check-in (409)', async () => {
    mockPrisma.employee.findUnique.mockResolvedValue({
      id: 'emp-1',
      companyId: 'comp-1',
      shiftId: 'shift-1',
      branch: {
        id: 'branch-1',
        name: 'HQ',
        code: 'HQ',
        timezone: 'Asia/Kolkata',
        allowedIps: [{ cidr: '127.0.0.1/32', isActive: true }],
      },
      shift: { startTime: '09:30', endTime: '18:30', graceMinutes: 15, overtimeAfterMinutes: 480 },
    });

    mockPrisma.attendanceRecord.findUnique.mockResolvedValueOnce(null);
    mockPrisma.attendanceRecord.create.mockResolvedValueOnce({
      id: 'att-1',
      status: AttendanceStatus.PRESENT,
      checkInIp: '127.0.0.1',
    });

    const first = await request(app)
      .post('/api/v1/attendance/check-in')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ deviceId: 'android-1' });
    expect(first.status).toBe(201);
    expect(first.body.data.checkInIp).toBe('127.0.0.1');

    mockPrisma.attendanceRecord.findUnique.mockResolvedValueOnce({
      id: 'att-1',
      checkInAt: new Date(),
    });
    const duplicate = await request(app)
      .post('/api/v1/attendance/check-in')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ deviceId: 'android-1' });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe('ALREADY_CHECKED_IN');
  });
});

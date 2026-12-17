import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { AttendanceStatus, computeMonthlyPerformanceScore, RoleCode, TaskStatus } from '@hrms/shared';
import { signAccessToken } from '../lib/jwt.js';

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    kpiDefinition: { findMany: vi.fn(), create: vi.fn() },
    performanceGoal: { findMany: vi.fn(), create: vi.fn() },
    performanceReview: { findMany: vi.fn(), create: vi.fn() },
    attendanceRecord: { findMany: vi.fn() },
    task: { findMany: vi.fn() },
  },
}));

vi.mock('../lib/prisma.js', () => ({ prisma: mockPrisma }));

import { createApp } from '../app.js';

describe('Performance Scoring & RBAC', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('computes weighted monthly performance score deterministically', () => {
    expect(
      computeMonthlyPerformanceScore({
        presentDays: 20,
        lateDays: 0,
        completedTasks: 10,
        totalTasks: 10,
      }),
    ).toBe(100);

    expect(
      computeMonthlyPerformanceScore({
        presentDays: 20,
        lateDays: 5,
        completedTasks: 8,
        totalTasks: 10,
      }),
    ).toBe(84); // 90*0.4 + 80*0.6 = 36 + 48 = 84
  });

  it('denies EMPLOYEE from creating KPIs (403)', async () => {
    const empToken = signAccessToken({
      sub: 'u-emp',
      role: RoleCode.EMPLOYEE,
      sessionId: 's-1',
      companyId: 'comp-1',
    });

    const res = await request(app)
      .post('/api/v1/performance/kpis')
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        departmentId: 'dept-1',
        name: 'Daily Calls',
        targetValue: 60,
        unit: 'calls/day',
        weightagePercent: 50,
      });

    expect(res.status).toBe(403);
  });

  it('generates monthly summary draft for DEPT_MANAGER / HR_MANAGER', async () => {
    const hrToken = signAccessToken({
      sub: 'u-hr',
      role: RoleCode.HR_MANAGER,
      sessionId: 's-2',
      companyId: 'comp-1',
    });

    mockPrisma.attendanceRecord.findMany.mockResolvedValue([
      { status: AttendanceStatus.PRESENT },
      { status: AttendanceStatus.PRESENT },
    ]);
    mockPrisma.task.findMany.mockResolvedValue([
      { status: TaskStatus.COMPLETED },
      { status: TaskStatus.IN_PROGRESS },
    ]);

    const res = await request(app)
      .post('/api/v1/performance/monthly-summary')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ employeeId: 'emp-1', month: '2026-12' });

    expect(res.status).toBe(200);
    expect(res.body.data.score).toBe(70); // 100*0.4 + 50*0.6 = 70
  });
});

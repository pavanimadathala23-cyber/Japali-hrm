import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { RoleCode, TaskPriority, TaskStatus } from '@hrms/shared';
import { signAccessToken } from '../lib/jwt.js';

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    employee: { findUnique: vi.fn() },
    project: { findMany: vi.fn(), create: vi.fn() },
    task: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    taskComment: { create: vi.fn() },
    auditLog: { create: vi.fn().mockResolvedValue({}) },
  },
}));

vi.mock('../lib/prisma.js', () => ({ prisma: mockPrisma }));

import { createApp } from '../app.js';

describe('Tasks & Projects Lifecycle', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('denies EMPLOYEE from creating tasks (403)', async () => {
    const empToken = signAccessToken({
      sub: 'u-emp',
      role: RoleCode.EMPLOYEE,
      sessionId: 's-1',
      companyId: 'comp-1',
      employeeId: 'emp-1',
    });

    const res = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ title: 'Unauthorized task' });

    expect(res.status).toBe(403);
  });

  it('allows TEAM_LEADER to create an ASSIGNED task and assignee to move it to COMPLETED', async () => {
    const tlToken = signAccessToken({
      sub: 'u-tl',
      role: RoleCode.TEAM_LEADER,
      sessionId: 's-2',
      companyId: 'comp-1',
      employeeId: 'emp-tl',
    });
    const empToken = signAccessToken({
      sub: 'u-emp',
      role: RoleCode.EMPLOYEE,
      sessionId: 's-1',
      companyId: 'comp-1',
      employeeId: 'emp-1',
    });

    mockPrisma.employee.findUnique.mockResolvedValue({ id: 'emp-tl', companyId: 'comp-1' });
    mockPrisma.task.create.mockResolvedValue({
      id: 'task-1',
      title: 'Follow up 50 leads',
      priority: TaskPriority.HIGH,
      status: TaskStatus.ASSIGNED,
    });

    const created = await request(app)
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${tlToken}`)
      .send({
        title: 'Follow up 50 leads',
        assigneeId: 'emp-1',
        priority: TaskPriority.HIGH,
      });

    expect(created.status).toBe(201);
    expect(created.body.data.status).toBe(TaskStatus.ASSIGNED);

    mockPrisma.task.findUnique.mockResolvedValue({
      id: 'task-1',
      companyId: 'comp-1',
      assigneeId: 'emp-1',
      status: TaskStatus.IN_PROGRESS,
      dueAt: null,
      reviewNote: null,
    });
    mockPrisma.task.update.mockResolvedValue({
      id: 'task-1',
      status: TaskStatus.COMPLETED,
    });

    const completed = await request(app)
      .patch('/api/v1/tasks/task-1/status')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ status: TaskStatus.COMPLETED });

    expect(completed.status).toBe(200);
    expect(completed.body.data.status).toBe(TaskStatus.COMPLETED);
  });

  it('flags overdue tasks in bulk', async () => {
    const tlToken = signAccessToken({
      sub: 'u-tl',
      role: RoleCode.TEAM_LEADER,
      sessionId: 's-2',
      companyId: 'comp-1',
    });
    mockPrisma.task.updateMany.mockResolvedValue({ count: 3 });

    const res = await request(app)
      .post('/api/v1/tasks/flag-overdue')
      .set('Authorization', `Bearer ${tlToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.flaggedCount).toBe(3);
  });
});

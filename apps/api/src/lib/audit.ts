import { Prisma } from '@prisma/client';
import { prisma } from './prisma.js';

export async function recordAuditLog(params: {
  companyId: string;
  actorId?: string;
  action: string;
  entityType: string;
  entityId: string;
  beforeJson?: unknown;
  afterJson?: unknown;
  ipAddress?: string;
}) {
  await prisma.auditLog.create({
    data: {
      companyId: params.companyId,
      actorId: params.actorId ?? null,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      beforeJson: (params.beforeJson ?? undefined) as Prisma.InputJsonValue | undefined,
      afterJson: (params.afterJson ?? undefined) as Prisma.InputJsonValue | undefined,
      ipAddress: params.ipAddress ?? null,
    },
  });
}

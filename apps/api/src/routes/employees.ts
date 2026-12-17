import { Router } from 'express';
import bcrypt from 'bcryptjs';
import {
  createEmployeeSchema,
  hasPermission,
  RoleCode,
  updateEmployeeSchema,
} from '@hrms/shared';
import { prisma } from '../lib/prisma.js';
import { recordAuditLog } from '../lib/audit.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const employeesRouter = Router();

employeesRouter.use(authenticate);

function formatEmployeeCode(num: number): string {
  return `JPL-${String(num).padStart(4, '0')}`;
}

export function extractNextSequence(latestCode?: string | null): number {
  if (!latestCode) return 1;
  const match = latestCode.match(/JPL-(\d+)$/i);
  return match ? Number(match[1]) + 1 : 1;
}

employeesRouter.get('/me', async (req, res, next) => {
  try {
    const employee = await prisma.employee.findUnique({
      where: { userId: req.user!.sub },
      include: {
        user: { select: { email: true, mobile: true, role: { select: { code: true, name: true } } } },
        branch: { select: { id: true, name: true, code: true, timezone: true } },
        department: { select: { id: true, name: true, type: true } },
        shift: true,
        reportingManager: {
          select: { id: true, employeeCode: true, firstName: true, lastName: true, designation: true },
        },
        directReports: {
          select: { id: true, employeeCode: true, firstName: true, lastName: true, designation: true },
        },
      },
    });

    if (!employee) {
      throw new AppError(404, 'EMPLOYEE_NOT_FOUND', 'Employee profile not found');
    }

    res.status(200).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
});

employeesRouter.get('/', async (req, res, next) => {
  try {
    const role = req.user!.role;
    const canReadAll = hasPermission(role, 'employee:read:all');
    const canReadDept = hasPermission(role, 'employee:read:dept');

    if (!canReadAll && !canReadDept) {
      throw new AppError(403, 'FORBIDDEN', 'Insufficient permissions to list employees');
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const departmentId =
      typeof req.query.departmentId === 'string' ? req.query.departmentId : undefined;
    const branchId = typeof req.query.branchId === 'string' ? req.query.branchId : undefined;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;

    const scopedDepartmentId = canReadAll ? departmentId : req.user!.departmentId;

    const employees = await prisma.employee.findMany({
      where: {
        companyId: req.user!.companyId,
        departmentId: scopedDepartmentId,
        branchId,
        status: status as never,
        OR: search
          ? [
              { employeeCode: { contains: search, mode: 'insensitive' } },
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
              { designation: { contains: search, mode: 'insensitive' } },
              { user: { email: { contains: search, mode: 'insensitive' } } },
            ]
          : undefined,
      },
      include: {
        user: { select: { email: true, mobile: true, isActive: true, role: { select: { code: true } } } },
        branch: { select: { id: true, name: true, code: true } },
        department: { select: { id: true, name: true, type: true } },
        shift: { select: { id: true, name: true, startTime: true, endTime: true } },
        reportingManager: {
          select: { id: true, employeeCode: true, firstName: true, lastName: true },
        },
      },
      orderBy: { employeeCode: 'asc' },
      take: 100,
    });

    res.status(200).json({ success: true, data: employees });
  } catch (err) {
    next(err);
  }
});

employeesRouter.get('/:id', async (req, res, next) => {
  try {
    const employee = await prisma.employee.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { email: true, mobile: true, isActive: true, role: { select: { code: true, name: true } } } },
        branch: true,
        department: true,
        shift: true,
        reportingManager: {
          select: { id: true, employeeCode: true, firstName: true, lastName: true, designation: true },
        },
        history: { orderBy: { createdAt: 'desc' }, take: 25 },
      },
    });

    if (!employee) {
      throw new AppError(404, 'EMPLOYEE_NOT_FOUND', 'Employee not found');
    }

    const role = req.user!.role;
    const isSelf = employee.userId === req.user!.sub;
    const canReadAll = hasPermission(role, 'employee:read:all');
    const canReadDept =
      hasPermission(role, 'employee:read:dept') && employee.departmentId === req.user!.departmentId;

    if (!isSelf && !canReadAll && !canReadDept) {
      throw new AppError(403, 'FORBIDDEN', 'Cannot view employee outside your scope');
    }

    res.status(200).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
});

employeesRouter.post('/', requirePermission('employee:write'), async (req, res, next) => {
  try {
    const input = createEmployeeSchema.parse(req.body);
    const companyId = req.user?.companyId ?? (await prisma.company.findFirst())?.id;
    if (!companyId) {
      throw new AppError(400, 'COMPANY_REQUIRED', 'No company configured');
    }

    if (input.roleCode === RoleCode.SUPER_ADMIN && req.user!.role !== RoleCode.SUPER_ADMIN) {
      throw new AppError(403, 'FORBIDDEN', 'Only Super Admin can assign SUPER_ADMIN role');
    }

    const roleRecord = await prisma.role.findUnique({ where: { code: input.roleCode } });
    if (!roleRecord) {
      throw new AppError(400, 'INVALID_ROLE', 'Specified role does not exist');
    }

    const passwordHash = await bcrypt.hash(input.password, 12);

    const created = await prisma.$transaction(async (tx) => {
      const latest = await tx.employee.findFirst({
        where: { companyId },
        orderBy: { employeeCode: 'desc' },
        select: { employeeCode: true },
      });
      const employeeCode = formatEmployeeCode(extractNextSequence(latest?.employeeCode));

      const user = await tx.user.create({
        data: {
          email: input.email.toLowerCase(),
          mobile: input.mobile ?? null,
          passwordHash,
          roleId: roleRecord.id,
        },
      });

      const employee = await tx.employee.create({
        data: {
          companyId,
          userId: user.id,
          branchId: input.branchId,
          departmentId: input.departmentId,
          shiftId: input.shiftId ?? null,
          reportingManagerId: input.reportingManagerId ?? null,
          employeeCode,
          firstName: input.firstName,
          lastName: input.lastName,
          designation: input.designation,
          joiningDate: new Date(`${input.joiningDate}T00:00:00.000Z`),
          status: input.status,
        },
        include: {
          user: { select: { email: true, mobile: true, role: { select: { code: true } } } },
          branch: { select: { id: true, name: true, code: true } },
          department: { select: { id: true, name: true } },
        },
      });

      await tx.employeeHistory.create({
        data: {
          employeeId: employee.id,
          eventType: 'ONBOARDED',
          summary: `Onboarded as ${input.designation} (${employeeCode})`,
          changedById: req.user!.sub,
        },
      });

      return employee;
    });

    await recordAuditLog({
      companyId,
      actorId: req.user!.sub,
      action: 'EMPLOYEE_ONBOARDED',
      entityType: 'Employee',
      entityId: created.id,
      afterJson: { employeeCode: created.employeeCode, email: input.email },
      ipAddress: req.ip,
    });

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

employeesRouter.patch('/:id', requirePermission('employee:write'), async (req, res, next) => {
  try {
    const input = updateEmployeeSchema.parse(req.body);
    const existing = await prisma.employee.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw new AppError(404, 'EMPLOYEE_NOT_FOUND', 'Employee not found');
    }

    const { changeNote, ...updateFields } = input;
    const updated = await prisma.$transaction(async (tx) => {
      const emp = await tx.employee.update({
        where: { id: existing.id },
        data: updateFields,
        include: {
          branch: { select: { id: true, name: true, code: true } },
          department: { select: { id: true, name: true } },
          shift: { select: { id: true, name: true } },
        },
      });

      await tx.employeeHistory.create({
        data: {
          employeeId: existing.id,
          eventType: input.status && input.status !== existing.status ? 'STATUS_CHANGE' : 'UPDATED',
          summary: changeNote ?? 'Employee profile updated',
          detailsJson: updateFields,
          changedById: req.user!.sub,
        },
      });

      return emp;
    });

    await recordAuditLog({
      companyId: existing.companyId,
      actorId: req.user!.sub,
      action: 'EMPLOYEE_UPDATED',
      entityType: 'Employee',
      entityId: existing.id,
      beforeJson: existing,
      afterJson: updated,
      ipAddress: req.ip,
    });

    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

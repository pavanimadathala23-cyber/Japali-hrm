import 'dotenv/config';
import { PrismaClient, RoleCode, DepartmentType, EmploymentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 1. Seed 6 Roles
  const roles = [
    { code: RoleCode.SUPER_ADMIN, name: 'Super Admin', description: 'Full system control across all branches and policies' },
    { code: RoleCode.ADMIN, name: 'Admin', description: 'Branch, employee, department, and report administration' },
    { code: RoleCode.HR_MANAGER, name: 'HR Manager', description: 'Employees, attendance, leaves, documents, appraisals, payroll' },
    { code: RoleCode.DEPT_MANAGER, name: 'Department Manager', description: 'Department operations, KPIs, tasks, and leave approvals' },
    { code: RoleCode.TEAM_LEADER, name: 'Team Leader', description: 'Team task assignment, review, and daily monitoring' },
    { code: RoleCode.EMPLOYEE, name: 'Employee', description: 'Attendance check-in/out, leaves, tasks, and personal records' },
  ];

  for (const r of roles) {
    await prisma.role.upsert({
      where: { code: r.code },
      update: { name: r.name, description: r.description },
      create: r,
    });
  }

  // 2. Seed Japali Company
  const company = await prisma.company.upsert({
    where: { code: 'JAPALI' },
    update: {},
    create: {
      name: 'Japali',
      code: 'JAPALI',
      timezone: 'Asia/Kolkata',
    },
  });

  // 3. Seed HQ Branch & Localhost/Dev Allowed IP
  const branch = await prisma.branch.upsert({
    where: { companyId_code: { companyId: company.id, code: 'HQ' } },
    update: {},
    create: {
      companyId: company.id,
      name: 'Headquarters',
      code: 'HQ',
      address: 'Japali Main Office',
      timezone: 'Asia/Kolkata',
    },
  });

  const existingIp = await prisma.branchIp.findFirst({
    where: { branchId: branch.id, cidr: '127.0.0.1/32' },
  });
  if (!existingIp) {
    await prisma.branchIp.create({
      data: {
        branchId: branch.id,
        cidr: '127.0.0.1/32',
        label: 'Local Development Loopback',
      },
    });
  }

  // 4. Seed Core Departments
  const departments = [
    { name: 'Telecalling', type: DepartmentType.TELECALLING },
    { name: 'Digital Marketing', type: DepartmentType.DIGITAL_MARKETING },
    { name: 'IT & Development', type: DepartmentType.IT_DEV },
    { name: 'HR & Administration', type: DepartmentType.HR_ADMIN },
  ];

  for (const dept of departments) {
    await prisma.department.upsert({
      where: { companyId_name: { companyId: company.id, name: dept.name } },
      update: { type: dept.type },
      create: {
        companyId: company.id,
        name: dept.name,
        type: dept.type,
      },
    });
  }

  // 4b. Seed Default Shift & Sample Holiday
  const generalShift = await prisma.shift.upsert({
    where: { companyId_name: { companyId: company.id, name: 'General Shift' } },
    update: {},
    create: {
      companyId: company.id,
      name: 'General Shift',
      startTime: '09:30',
      endTime: '18:30',
      graceMinutes: 15,
      breakMinutes: 60,
      overtimeAfterMinutes: 480,
      weeklyOffDays: [0],
    },
  });

  const existingHoliday = await prisma.holidayCalendar.findFirst({
    where: { companyId: company.id, name: 'Republic Day' },
  });
  if (!existingHoliday) {
    await prisma.holidayCalendar.create({
      data: {
        companyId: company.id,
        name: 'Republic Day',
        date: new Date('2027-01-26T00:00:00.000Z'),
        isOptional: false,
      },
    });
  }

  // 5. Seed Initial Super Admin (Ganesh)
  const superAdminRole = await prisma.role.findUniqueOrThrow({
    where: { code: RoleCode.SUPER_ADMIN },
  });
  const hrDept = await prisma.department.findUniqueOrThrow({
    where: { companyId_name: { companyId: company.id, name: 'HR & Administration' } },
  });

  const passwordHash = await bcrypt.hash('JapaliAdmin@2026!', 12);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@japali.com' },
    update: {},
    create: {
      email: 'admin@japali.com',
      passwordHash,
      roleId: superAdminRole.id,
    },
  });

  await prisma.employee.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: {
      companyId: company.id,
      userId: adminUser.id,
      branchId: branch.id,
      departmentId: hrDept.id,
      shiftId: generalShift.id,
      employeeCode: 'JPL-0001',
      firstName: 'Ganesh',
      lastName: 'Admin',
      designation: 'Super Admin',
      joiningDate: new Date('2026-12-15T00:00:00.000Z'),
      status: EmploymentStatus.ACTIVE,
    },
  });

  console.log('Seeded Smart HRMS baseline: Company, HQ Branch, 4 Departments, 6 Roles, and Super Admin (admin@japali.com).');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

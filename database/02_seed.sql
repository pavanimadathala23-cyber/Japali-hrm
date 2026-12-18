-- ============================================================================
-- Japali Smart HRMS — Idempotent PostgreSQL Seed Script (02_seed.sql)
-- Safe to run multiple times (uses ON CONFLICT DO NOTHING)
-- ============================================================================

-- 1. Seed 6 RBAC Roles
INSERT INTO "Role" ("id", "code", "name", "description", "permissions", "updatedAt")
VALUES
  ('role_super_admin', 'SUPER_ADMIN', 'Super Admin', 'Full system control across all branches and policies', '[]', NOW()),
  ('role_admin', 'ADMIN', 'Admin', 'Branch, employee, department, and report administration', '[]', NOW()),
  ('role_hr_manager', 'HR_MANAGER', 'HR Manager', 'Employees, attendance, leaves, documents, appraisals, payroll', '[]', NOW()),
  ('role_dept_manager', 'DEPT_MANAGER', 'Department Manager', 'Department operations, KPIs, tasks, and leave approvals', '[]', NOW()),
  ('role_team_leader', 'TEAM_LEADER', 'Team Leader', 'Team task assignment, review, and daily monitoring', '[]', NOW()),
  ('role_employee', 'EMPLOYEE', 'Employee', 'Attendance check-in/out, leaves, tasks, and personal records', '[]', NOW())
ON CONFLICT ("code") DO NOTHING;

-- 2. Seed Japali Company
INSERT INTO "Company" ("id", "name", "code", "timezone", "updatedAt")
VALUES
  ('comp_japali', 'Japali', 'JAPALI', 'Asia/Kolkata', NOW())
ON CONFLICT ("code") DO NOTHING;

-- 3. Seed HQ Branch & Allowed Dev IP
INSERT INTO "Branch" ("id", "companyId", "name", "code", "address", "timezone", "updatedAt")
SELECT 'branch_hq', "id", 'Headquarters', 'HQ', 'Japali Main Office', 'Asia/Kolkata', NOW()
FROM "Company" WHERE "code" = 'JAPALI'
ON CONFLICT ("companyId", "code") DO NOTHING;

INSERT INTO "BranchIp" ("id", "branchId", "cidr", "label", "updatedAt")
SELECT 'ip_hq_local', "id", '127.0.0.1/32', 'Local Development Loopback', NOW()
FROM "Branch" WHERE "code" = 'HQ'
ON CONFLICT ("id") DO NOTHING;

-- 4. Seed Core Departments
INSERT INTO "Department" ("id", "companyId", "name", "type", "updatedAt")
SELECT 'dept_telecalling', "id", 'Telecalling', 'TELECALLING', NOW() FROM "Company" WHERE "code" = 'JAPALI'
ON CONFLICT ("companyId", "name") DO NOTHING;

INSERT INTO "Department" ("id", "companyId", "name", "type", "updatedAt")
SELECT 'dept_marketing', "id", 'Digital Marketing', 'DIGITAL_MARKETING', NOW() FROM "Company" WHERE "code" = 'JAPALI'
ON CONFLICT ("companyId", "name") DO NOTHING;

INSERT INTO "Department" ("id", "companyId", "name", "type", "updatedAt")
SELECT 'dept_it_dev', "id", 'IT & Development', 'IT_DEV', NOW() FROM "Company" WHERE "code" = 'JAPALI'
ON CONFLICT ("companyId", "name") DO NOTHING;

INSERT INTO "Department" ("id", "companyId", "name", "type", "updatedAt")
SELECT 'dept_hr_admin', "id", 'HR & Administration', 'HR_ADMIN', NOW() FROM "Company" WHERE "code" = 'JAPALI'
ON CONFLICT ("companyId", "name") DO NOTHING;

-- 5. Seed Default General Shift & Sample Holiday
INSERT INTO "Shift" ("id", "companyId", "name", "startTime", "endTime", "graceMinutes", "breakMinutes", "overtimeAfterMinutes", "weeklyOffDays", "updatedAt")
SELECT 'shift_general', "id", 'General Shift', '09:30', '18:30', 15, 60, 480, ARRAY[0]::INTEGER[], NOW()
FROM "Company" WHERE "code" = 'JAPALI'
ON CONFLICT ("companyId", "name") DO NOTHING;

INSERT INTO "HolidayCalendar" ("id", "companyId", "name", "date", "isOptional")
SELECT 'hol_republic_2027', "id", 'Republic Day', DATE '2027-01-26', FALSE
FROM "Company" WHERE "code" = 'JAPALI'
ON CONFLICT ("id") DO NOTHING;

-- 6. Seed Default Leave Policies
INSERT INTO "LeavePolicy" ("id", "companyId", "leaveType", "annualLimit", "requiresDocumentAfterDays", "updatedAt")
SELECT 'lp_casual', "id", 'CASUAL', 12, 3, NOW() FROM "Company" WHERE "code" = 'JAPALI'
ON CONFLICT ("companyId", "leaveType") DO NOTHING;

INSERT INTO "LeavePolicy" ("id", "companyId", "leaveType", "annualLimit", "requiresDocumentAfterDays", "updatedAt")
SELECT 'lp_sick', "id", 'SICK', 6, 2, NOW() FROM "Company" WHERE "code" = 'JAPALI'
ON CONFLICT ("companyId", "leaveType") DO NOTHING;

INSERT INTO "LeavePolicy" ("id", "companyId", "leaveType", "annualLimit", "requiresDocumentAfterDays", "updatedAt")
SELECT 'lp_earned', "id", 'EARNED', 18, 5, NOW() FROM "Company" WHERE "code" = 'JAPALI'
ON CONFLICT ("companyId", "leaveType") DO NOTHING;

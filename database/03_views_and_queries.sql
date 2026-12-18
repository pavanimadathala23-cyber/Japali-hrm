-- ============================================================================
-- Japali Smart HRMS — Reporting Views & DBA Verification Queries (03_views_and_queries.sql)
-- ============================================================================

-- View: Employee Directory with Department, Branch & Shift
CREATE OR REPLACE VIEW v_employee_directory AS
SELECT
  e."employeeCode",
  e."firstName" || ' ' || e."lastName" AS "fullName",
  u."email",
  u."mobile",
  r."code" AS "roleCode",
  d."name" AS "departmentName",
  b."name" AS "branchName",
  s."name" AS "shiftName",
  e."designation",
  e."status",
  e."joiningDate"
FROM "Employee" e
JOIN "User" u ON u."id" = e."userId"
JOIN "Role" r ON r."id" = u."roleId"
JOIN "Department" d ON d."id" = e."departmentId"
JOIN "Branch" b ON b."id" = e."branchId"
LEFT JOIN "Shift" s ON s."id" = e."shiftId";

-- View: Daily Attendance Summary
CREATE OR REPLACE VIEW v_daily_attendance_summary AS
SELECT
  ar."date",
  e."employeeCode",
  e."firstName" || ' ' || e."lastName" AS "employeeName",
  d."name" AS "departmentName",
  ar."status",
  ar."checkInAt",
  ar."checkOutAt",
  ar."checkInIp",
  ar."lateMinutes",
  ar."totalBreakMinutes",
  ar."totalWorkMinutes",
  ar."overtimeMinutes"
FROM "AttendanceRecord" ar
JOIN "Employee" e ON e."id" = ar."employeeId"
JOIN "Department" d ON d."id" = e."departmentId";

-- Quick DBA Health Queries:
-- 1. List all tables in public schema:
-- SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;

-- 2. Verify Super Admin & Employee counts:
-- SELECT "employeeCode", "firstName", "lastName", "designation", "status" FROM "Employee" ORDER BY "employeeCode";

-- 3. Inspect recent security & audit events:
-- SELECT "action", "entityType", "ipAddress", "createdAt" FROM "AuditLog" ORDER BY "createdAt" DESC LIMIT 50;

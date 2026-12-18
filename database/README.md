# Japali Smart HRMS — PostgreSQL SQL Scripts

This directory contains standalone PostgreSQL SQL scripts generated from the Smart HRMS schema:

1. **[01_schema.sql](file:///d:/japali/database/01_schema.sql)** — Full PostgreSQL DDL (all enums, tables, primary keys, foreign keys, indexes, and unique constraints).
2. **[02_seed.sql](file:///d:/japali/database/02_seed.sql)** — Idempotent baseline seed (6 RBAC roles, Japali company, HQ branch + loopback IP, 4 departments, General Shift, Republic Day holiday, and Leave Policies).
   *(Note: User accounts with bcrypt-hashed passwords, including `admin@japali.com`, are seeded via `npm run db:seed`.)*
3. **[03_views_and_queries.sql](file:///d:/japali/database/03_views_and_queries.sql)** — Reporting views (`v_employee_directory`, `v_daily_attendance_summary`) and DBA verification queries.

## How to Run (Supabase SQL Editor or pgAdmin 4)
- Since Prisma already applied `20261218073441_init` to your Supabase database, you only need `03_views_and_queries.sql` if you want the SQL reporting views, or you can use `01_schema.sql` + `02_seed.sql` when provisioning a fresh PostgreSQL database.
- Via `psql`:
  ```powershell
  psql "$env:DATABASE_URL" -f database/01_schema.sql
  psql "$env:DATABASE_URL" -f database/02_seed.sql
  psql "$env:DATABASE_URL" -f database/03_views_and_queries.sql
  ```

# Product Requirements Document (PRD)
## Smart HRMS: Employee & Workforce Management System

**Document Version:** 1.0  
**Date:** 15 December 2026  
**Client:** Japali (Attn: Ganesh)  
**Target Stack:** Next.js 15 (Web Admin), React Native + Expo (iOS/Android), Node.js + Express + Prisma + PostgreSQL 16 + Redis 7 (Bluehost VPS), AWS S3 (Storage), Firebase FCM (Push)  

---

## 1. Product Vision & User Personas
Smart HRMS is a unified mobile-first and web-controlled workforce platform that automates daily HR operations while giving management real-time department visibility.

| Persona | Role Key | Primary Platform | Core Jobs-to-be-Done |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `SUPER_ADMIN` | Web Admin (Next.js) | Configure company, branches, office IPs, shifts, roles, policies, audit logs, full override |
| **Admin** | `ADMIN` | Web Admin | Manage branches, employees, departments, announcements, reports |
| **HR Manager** | `HR_MANAGER` | Web Admin + Mobile | Onboard employees, manage attendance corrections, leaves, documents, appraisals, payroll & payslips |
| **Department Manager** | `DEPT_MANAGER` | Web Admin + Mobile | Monitor department attendance, assign tasks, track department KPIs (Telecalling/Marketing/IT), approve team leaves |
| **Team Leader** | `TEAM_LEADER` | Mobile + Web Admin | Assign & review daily tasks, monitor team check-ins, log team progress |
| **Employee** | `EMPLOYEE` | Mobile App (iOS/Android) | IP-verified check-in/out, breaks, view calendar, apply leave, update tasks, view KPIs, download salary slips & docs |

---

## 2. Functional Requirements & Acceptance Criteria

### FR-01: Authentication, Device Binding & RBAC
- **Capabilities:** Login via Email, Mobile Number, or Employee ID (`JPL-XXXX`); OTP verification; forgot/reset password; device registration (`deviceId`, `platform`, `fcmToken`); active session list & remote logout; login history (`IP`, `userAgent`, `status`, `timestamp`).
- **Acceptance Criteria:**
  - Passwords hashed with Argon2id/bcrypt; JWT access token (15m) + rotating refresh token (7d).
  - Brute-force protection locks/rate-limits repeated failed logins & OTP attempts.
  - Unauthorized role access to any API route returns `403 Forbidden`.

### FR-02: Employee Management
- **Capabilities:** Employee registration with atomic auto-generated Employee ID (`JPL-0001`), profile details, department, designation, reporting manager, shift assignment, joining date, employment status (`Active`, `Probation`, `On Notice`, `Inactive`), and `EmployeeHistory` log.
- **Acceptance Criteria:**
  - HR/Admin can create an employee in < 30 seconds or bulk import via CSV template.
  - Changing a department, shift, or reporting manager appends an immutable history record.

### FR-03: Automatic IP-Based Attendance
- **Capabilities:** Real-time network eligibility check (`GET /attendance/network-status`), explicit check-in, break start/end, explicit check-out, automatic late-arrival & early-departure calculation, overtime calculation, monthly attendance calendar, and correction request workflow.
- **Acceptance Criteria:**
  - Backend extracts verified client IP from Nginx `X-Real-IP` (immune to client `X-Forwarded-For` spoofing) and matches against the employee's branch IPv4/IPv6/CIDR list.
  - Check-in outside allowed office IPs is rejected with a clear message unless an approved exception policy applies.
  - Net working hours = `(checkOut - checkIn) - totalBreakMinutes`.
  - Approved correction requests update the attendance record and write before/after values to `AuditLog`.

### FR-04: Shifts, Working Hours & Holidays
- **Capabilities:** Multiple shift definitions (start/end time, working days, grace period minutes, break allowance, overtime threshold), weekly offs, and branch/company holiday calendar.
- **Acceptance Criteria:**
  - Late arrival triggers only after `shiftStart + gracePeriodMinutes`.
  - Weekly offs and holidays are automatically excluded from leave-day counts and absent flags.

### FR-05: Leave Management
- **Capabilities:** Configurable leave types (Casual, Sick, Earned, Unpaid, etc.), annual limits, balance tracking, apply leave with dates, reason & supporting document upload, manager/HR approval or rejection.
- **Acceptance Criteria:**
  - Overlapping leave dates for the same employee are rejected.
  - Approval atomically deducts leave balance and marks those dates as `ON_LEAVE` in the attendance calendar.

### FR-06: Tasks & Projects
- **Capabilities:** Create projects, assign tasks to individuals or departments, priorities (`Low`, `Medium`, `High`, `Urgent`), deadlines, attachments (AWS S3), comments, submission & manager review, automated overdue flagging.
- **Status Workflow:** `New` → `Assigned` → `In Progress` → `On Hold` → `Completed` / `Rejected`.
- **Acceptance Criteria:**
  - Overdue background job flags past-due incomplete tasks and notifies assignee & creator.

### FR-07: Department-Specific Modules
- **Telecalling:** Daily call targets, lead assignment, call activity logs, follow-up reminders, conversion tracking.
- **Digital Marketing:** Client accounts, campaigns, SEO & social media tasks, content & design deliverable tracking.
- **IT & Development:** Projects, bug tracker, support tickets, deployment logs, and clean adapter/webhook hooks for optional CRM/GitHub/GitLab integration.
- **Acceptance Criteria:** Each department has a dedicated workspace tab in Next.js Admin and quick-log screens on Mobile.

### FR-08: Performance & KPIs
- **Capabilities:** Configurable KPIs per department with weightages, department targets, auto-generated monthly performance summaries (attendance + tasks + department metrics), quarterly appraisals, manager feedback, and goal tracking.
- **Acceptance Criteria:** Monthly summary drafts compute deterministically from operational data and allow manager review/finalization.

### FR-09: Payroll & Salary Management
- **Capabilities:** Salary structures (Basic, HRA, allowances, deductions), incentives, bonuses, attendance/leave/overtime adjustments, monthly payroll run (`Draft` → `Finalized` → `Paid`), and server-generated **PDF Salary Slips** stored in AWS S3.
- **Acceptance Criteria:**
  - Payroll run freezes the month's attendance/leave snapshot.
  - Only `Super Admin` / authorized `HR Manager` can view/run payroll; employees can download **only their own** finalized PDF salary slips via 60s signed URLs.

### FR-10: Notifications & Announcements
- **Capabilities:** Push notifications (Firebase FCM), email alerts (SMTP), and in-app notification inbox for attendance, late arrival, leave decisions, task assignments/deadlines, announcements, and holidays.
- **Acceptance Criteria:** Approving a leave or publishing an announcement delivers a push notification to registered active mobile devices within 5 seconds.

### FR-11: Document Management (AWS S3 Vault)
- **Capabilities:** Upload/view/download ID documents, certificates, offer & appointment letters, salary slips, and experience certificates with role & ownership permissions.
- **Acceptance Criteria:** Bucket has `Block All Public Access: ON`; all file transfers use backend-authorized **60-second AWS S3 presigned URLs**.

### FR-12: Reports & Analytics
- **Capabilities:** Filterable reports (date range, branch, department, employee) for Attendance, Working Hours, Late Arrivals, Leave, Overtime, Department Productivity, Performance, Tasks, and Payroll.
- **Acceptance Criteria:** Every report supports preview in Next.js Admin and streaming export in both **PDF** and **Excel (`.xlsx`)**.

### FR-13: Admin Command Dashboard & Governance
- **Capabilities:** Single-pane live view of Total, Active, Present, Absent, On-Leave, and Late employees; department attendance breakdown; pending approvals queue; active projects/tasks; monthly performance & payroll summary; branch, IP, policy, and audit log controls.

---

## 3. Non-Functional Requirements (NFRs)
- **Performance:** API p95 response time < 200ms; paginated list endpoints (max 100 rows/page); streaming Excel/PDF exports.
- **Security:** HTTPS/TLS everywhere; `helmet`, strict CORS, rate limiting, Zod validation on all inputs, Prisma parameterized queries, IDOR & RBAC integration tests, immutable `AuditLog`.
- **Reliability & Backups:** Daily automated `pg_dump` encrypted backups uploaded to AWS S3 (`backups/db/`); healthcheck endpoint (`/health`) monitoring PostgreSQL & Redis.
- **Usability:** Responsive Next.js Admin UI (desktop & tablet) and intuitive React Native (Expo) Mobile UI (Android & iOS).

---

## 4. 15-Day Delivery Mapping
- **Days 1–3:** Foundation, Bluehost/Docker Infra, Auth & RBAC, Branches/IPs/Shifts/Holidays, Next.js & Mobile Shells.
- **Days 4–7:** Employee Management, IP-Based Attendance, Corrections, Leave Management & AWS S3 Document Vault.
- **Days 8–11:** Tasks & Projects, 3 Department Modules, Performance KPIs, Payroll & PDF Salary Slips.
- **Days 12–15:** Notifications, Admin Command Dashboard, PDF/Excel Reports, Security/QA Audit, Bluehost VPS + AWS S3 Production Launch & Expo EAS Mobile Builds.

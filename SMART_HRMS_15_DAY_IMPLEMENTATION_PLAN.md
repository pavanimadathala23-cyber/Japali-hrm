# Smart HRMS — 15-Day Master Architecture & Implementation Blueprint

**Client:** Japali 
**Reference Proposal:** *Smart HRMS: Employee & Workforce Management System* (15 Dec 2026)  
**Target Delivery:** 15 Working Days (Compressed from 11-Week Proposal)  
**Platforms:** Android & iOS (React Native + Expo + TypeScript), Web Admin Panel (Next.js App Router + TypeScript + Tailwind CSS), Backend API (Node.js + Express.js + TypeScript), Database (PostgreSQL + Prisma ORM)  

---

## 1. Executive Concept Analysis & 15-Day Compression Strategy

### 1.1 Complete Scope Covered from the Proposal
Every functional module and non-functional requirement in the proposal is accounted for:
1. **Authentication & Users:** Email/mobile/Employee ID login, OTP, password reset, device registration, active sessions, login history, and 6-tier RBAC (`Super Admin`, `Admin`, `HR Manager`, `Department Manager`, `Team Leader`, `Employee`).
2. **Employee Management:** Onboarding, auto-generated Employee IDs (e.g., `JPL-0001`), profiles, department/designation/reporting manager mapping, joining date, status lifecycle, and history.
3. **Automatic IP-Based Attendance:** Branch public IP/CIDR verification, explicit check-in/out, late arrival & early departure detection, breaks, overtime, attendance calendar, correction requests, and immutable modification audit logs.
4. **Shifts & Working Hours:** Multiple shifts, office timings, working days, grace periods, break rules, overtime calculation rules, weekly offs, and holiday calendars.
5. **Leave Management:** Leave types, annual limits, balance tracking, document attachments, manager/HR approval workflow, and status history.
6. **Tasks & Projects:** Individual and department-level assignment, priorities, deadlines, attachments, comments, submission/review, overdue tracking, and 6-state workflow (`New`, `Assigned`, `In Progress`, `On Hold`, `Completed`, `Rejected`).
7. **Department-Specific Modules:**
   - **Telecalling:** Targets, leads, call activity logs, follow-ups, conversions.
   - **Digital Marketing:** Clients, campaigns, SEO/social tasks, content & design tracking.
   - **IT & Development:** Projects, bug tracking, support tickets, deployment tracking (with clean adapter interfaces for optional GitHub/GitLab/CRM webhooks).
8. **Performance & KPIs:** Configurable KPIs, department targets, monthly summaries, quarterly appraisals, feedback, and goal tracking.
9. **Payroll & Salary:** Salary structures, allowances, incentives, bonuses, deductions, attendance & overtime adjustments, monthly payroll runs, and downloadable PDF salary slips with strict access isolation.
10. **Notifications:** Firebase FCM push notifications, email alerts, and company announcements for attendance, late arrivals, leave decisions, task assignments/deadlines, and holidays.
11. **Document Management:** ID documents, certificates, offer/appointment letters, salary slips, and experience certificates stored in encrypted cloud object storage with time-limited signed URLs.
12. **Reports & Analytics:** Attendance, working hours, late arrivals, leave, overtime, department productivity, performance, tasks, and payroll exports in **PDF and Excel (`.xlsx`)**.
13. **Admin Dashboard & Governance:** Live workforce overview, branch management, audit logs, and policy configuration.

### 1.2 Senior Architect's Risk & Gap Analysis (What Most Teams Miss)
Before writing a single line of code, these 6 engineering risks must be engineered out from Day 1:
- **IP Spoofing Risk:** Reading `req.ip` naively behind Nginx/Cloudflare/ALB returns the proxy IP or can be spoofed via `X-Forwarded-For`. We will configure strict `trust proxy` hops, extract the verified client IP at the edge, support IPv4/IPv6 CIDR matching per branch, and bind attendance requests to registered device IDs.
- **11 Weeks → 15 Days Compression:** Traditional sequential delivery (Design → Backend → Web → Mobile → QA) **cannot** finish in 15 days. We will use **Monorepo + Shared TypeScript Contracts + Vertical Slices + Component Libraries** (shadcn/ui on Web, React Native Paper/Tamagui or NativeWind on Mobile) so API, Web, and Mobile ship in lockstep every day.
- **Payroll & Attendance Coupling:** Payroll cannot be calculated from raw check-ins alone; it must lock against **approved attendance + approved leaves + shift rules + holidays** via a monthly "Attendance Freeze" snapshot so retroactive edits never corrupt historical payslips.
- **Department Workflow Divergence:** Telecalling, Digital Marketing, and IT & Dev have different fields. Instead of building 3 separate apps, we will build a **Unified Task/Work-Item Core** with **Department Extension Schemas** (polymorphic/typed metadata + dedicated UI views).
- **Document & Salary Slip Security:** Never store files on local disk or serve via public S3 URLs. Every document uses private object storage + RBAC ownership check + short-lived (60s) presigned URLs.
- **Mobile Store Review Lead Time:** Apple App Store / Google Play review takes 2–7 days outside our control. By Day 15, we deliver production-ready **EAS Build binaries (Android APK/AAB + iOS IPA/TestFlight)** plus instant **Expo OTA updates**.

---

## 2. System Architecture & Monorepo Structure

### 2.1 Monorepo Layout (`d:\japali`)
```text
japali/
├── apps/
│   ├── api/                 # Node.js + Express + TypeScript + Prisma + BullMQ/Cron
│   ├── admin/               # Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui
│   └── mobile/              # React Native + Expo (SDK 52+) + TypeScript + NativeWind
├── packages/
│   └── shared/              # Shared Zod schemas, TS types, RBAC permissions, enums, date/IP utils
├── infra/
│   ├── docker-compose.yml   # Local PostgreSQL 16, Redis 7, MinIO (S3-compatible)
│   ├── nginx/               # Reverse proxy & real-IP forwarding config
│   └── github-actions/      # CI: lint, typecheck, test, build
└── docs/                    # API OpenAPI/Swagger, ERD, Runbooks
```

### 2.2 High-Level Architecture
```mermaid
flowchart LR
    M["Mobile App (iOS & Android - Expo)"] -->|HTTPS + JWT + DeviceID| EDGE["Reverse Proxy / Load Balancer"]
    W["Web Admin Panel (React + Tailwind)"] -->|HTTPS + JWT| EDGE
    EDGE -->|Verified Client IP| API["Node.js / Express REST API"]
    API --> AUTH["RBAC & Department Guard"]
    API --> PG["PostgreSQL + Prisma ORM"]
    API --> REDIS["Redis (Sessions, OTP, Queues)"]
    API --> S3["Cloud Object Storage (Docs & Payslips)"]
    API --> FCM["Firebase FCM (Push) + SMTP (Email)"]
```

### 2.3 Security & Cloud Engineering Standards (Non-Negotiable)
- **Authentication:** Argon2id/bcrypt password hashing, short-lived JWT Access Token (15m) + rotating HTTP-only/secure Refresh Token (7d) stored hashed in DB with `deviceId` and `userAgent`.
- **Authorization:** Central `requirePermission(resource, action, scope)` middleware enforcing both **Role** (`Super Admin` → `Employee`) and **Scope** (`ALL`, `BRANCH`, `DEPARTMENT`, `TEAM`, `SELF`).
- **API Hardening:** `helmet`, strict CORS allowlist, `express-rate-limit` (stricter on `/auth/login`, `/auth/otp`, `/attendance/check-in`), Zod request validation on 100% of endpoints, Prisma parameterized queries (SQLi immune).
- **Audit Trail:** Immutable `AuditLog` table recording `actorId`, `action`, `entityType`, `entityId`, `beforeJson`, `afterJson`, `ipAddress`, `timestamp` for all attendance edits, payroll runs, role changes, and approvals.
- **Cloud & Backups:** Automated daily PostgreSQL `pg_dump` backups archived to AWS S3 (`backups/db/`), private AWS S3 bucket with server-side encryption (SSE-S3) and Block Public Access enabled, zero secrets in Git (`.env` / server environment).

### 2.4 Confirmed Hosting & Storage Topology (Bluehost VPS + AWS S3)
- **Web Admin Panel (`apps/admin`):** Built with **Next.js (App Router + TypeScript + Tailwind CSS)** in `output: 'standalone'` SSR mode, served behind Nginx on **Bluehost VPS** (`admin.yourdomain.com`) with Let's Encrypt HTTPS.
- **Backend API (`apps/api`) + PostgreSQL 16 + Redis 7:** Runs directly on **Bluehost VPS** via Docker Compose + Nginx reverse proxy (`api.yourdomain.com`) forwarding verified `X-Real-IP` headers for IP-based attendance.
- **AWS S3 Storage (`@aws-sdk/client-s3`):**
  - Single private bucket (e.g., `japali-hrms-storage-prod`) with **Block All Public Access = ON** and **SSE-S3 (AES-256)** encryption.
  - Least-privilege IAM user scoped strictly to `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject` on the bucket.
  - Prefixes: `employees/docs/`, `payroll/slips/`, `leaves/docs/`, `tasks/attachments/`, and `backups/db/`.
  - Local dev uses **MinIO** in Docker, which is 100% S3-API compatible—so zero code changes are needed between local and AWS S3 production.

---

## 3. Web Admin Panel — Complete Architecture & Screen-by-Screen Blueprint

The Web Admin Panel (`apps/admin`) is the central command center for **Super Admin, Admin, HR Manager, Department Manager, and Team Leader** roles.

### 3.1 Frontend Tech Stack & Architecture
- **Core:** **Next.js 15 (App Router)** with TypeScript, Tailwind CSS, and **shadcn/ui** (accessible, production-ready tables, modals, drawers, date pickers, command palette). Configured to support static export (`output: 'export'`) for Bluehost Shared Hosting or `standalone` SSR for Bluehost VPS.
- **State & Data Fetching:** TanStack Query (React Query) for server state, caching, optimistic updates, and automatic token refresh interceptors; React Hook Form + Zod (reusing `packages/shared` schemas) for zero-drift form validation.
- **Charts & Exports:** Recharts (attendance trends, department productivity, payroll breakdown) + TanStack Table (sorting, multi-column filtering, pagination, bulk actions).
- **Security Controls:** Role-guarded routes (`<ProtectedRoute permission="..." />`), automatic idle session timeout, strict XSS-safe rendering, and zero sensitive data in `localStorage` (access token in memory, refresh token via secure cookie/rotation).

### 3.2 Complete Admin Panel Sitemap & Modules
| Route | Module | Key Capabilities & Role Access | Day Built |
| :--- | :--- | :--- | :--- |
| `/login`, `/forgot-password` | **Auth** | Email/Mobile/Employee ID login, OTP verification, password reset | Day 2 |
| `/dashboard` | **Admin Command Dashboard** | Live headcount (Total, Active, Present, Absent, On-Leave, Late), department attendance chart, pending approvals queue, active projects/tasks pulse, monthly performance & payroll summary | Day 12 |
| `/employees` | **Employee Directory** | Search/filter by branch/dept/status, auto-ID (`JPL-XXXX`) onboarding, CSV bulk import, Employee 360° profile drawer, status & transfer history | Day 4 |
| `/attendance` | **Live Attendance Console** | Today's real-time Present/Late/Break/Absent/On-Leave grid, IP verification badge, correction approval queue, monthly calendar matrix, immutable audit log drawer | Day 5–6 |
| `/shifts-holidays` | **Shifts & Holidays** | Multi-shift builder (timings, grace period, breaks, overtime rules, weekly offs) & annual holiday calendar | Day 3 |
| `/leaves` | **Leave Management** | Leave policy & annual limit setup, pending approval queue (with attached docs), team leave calendar, balance adjustments | Day 7 |
| `/tasks` | **Tasks & Projects** | Kanban + Table views, assign to individuals/departments, 6-status workflow (`New` → `Completed`/`Rejected`), priorities, deadlines, overdue alerts, review drawer | Day 8 |
| `/departments` | **Department Workspaces** | Tabbed operational views: **Telecalling** (targets, leads, call logs, conversions), **Digital Marketing** (clients, campaigns, SEO/social/content), **IT & Dev** (projects, bugs, tickets, deployments) | Day 9 |
| `/performance` | **Performance & KPIs** | Configurable KPI weightages, department targets, monthly auto-summaries, quarterly appraisal forms & feedback history | Day 10 |
| `/payroll` | **Payroll & Salary** | Salary structures, allowances/bonuses/deductions, attendance/overtime sync preview, monthly payroll run & lock, PDF salary slip preview/download *(HR/Super Admin only)* | Day 11 |
| `/documents` | **Document Vault** | Centralized employee docs (IDs, offer/appointment/experience letters, payslips) with permission matrix & 60s signed-URL preview | Day 7 |
| `/notifications` | **Announcements & Alerts** | Publish company/department announcements (Push + Email + In-App) and view delivery status | Day 12 |
| `/reports` | **Reports & Analytics** | Attendance, hours, late arrivals, leave, overtime, department, performance, task, and payroll reports with one-click **PDF & Excel (`.xlsx`)** export | Day 13 |
| `/settings` | **System & Security Settings** | Company profile, Branches, **Allowed Office IPs (CIDR)**, Roles & Permissions matrix, and System Audit Logs | Day 1, 3, 14 |

---

## 4. Complete Day-by-Day 15-Day Implementation Plan

### Phase 1: Foundation, Cloud, Security & Auth (Days 1–3)

#### Day 1 — Workspace, Cloud Infra, Core Database Schema & CI Baseline
- **Objective:** Zero-friction local & staging environment with shared contracts and core DB schema live.
- **Tasks:**
  1. Initialize Turborepo/pnpm monorepo (`apps/api`, `apps/admin`, `apps/mobile`, `packages/shared`).
  2. Configure `infra/docker-compose.yml` (PostgreSQL 16, Redis 7, MinIO for local S3 testing).
  3. Author **Prisma Schema v1** covering: `Company`, `Branch`, `BranchIp`, `Department`, `User`, `Employee`, `Role`, `Session`, `OtpCode`, `AuditLog`.
  4. Run initial Prisma migration + deterministic seed script (`Super Admin`, sample branches, departments: Telecalling, Digital Marketing, IT & Dev, HR & Admin).
  5. Configure Express app skeleton with `helmet`, `cors`, `compression`, `trust proxy`, centralized error handler, structured logger (Pino), and `/health` endpoint.
  6. Set up GitHub repository + CI workflow (typecheck + lint + test on PR).
- **Day 1 Gate (DoD):** `docker compose up` + `prisma migrate` + `seed` succeeds; `/health` returns `200 OK` with DB & Redis connectivity verified.

#### Day 2 — Authentication, Device Binding, Sessions & 6-Role RBAC
- **Objective:** Bulletproof authentication and fine-grained authorization across all 6 roles.
- **Tasks:**
  1. Build `packages/shared` Zod schemas & RBAC permission matrix for `Super Admin`, `Admin`, `HR Manager`, `Department Manager`, `Team Leader`, `Employee`.
  2. Implement Auth APIs: Login (email / mobile / Employee ID), JWT access + refresh token rotation, logout, logout-all-devices.
  3. Implement OTP verification (Redis-backed, rate-limited, 5-min TTL) & password reset flow.
  4. Implement Device Registration (`deviceId`, `platform`, `fcmToken`) & Login History tracking (`ip`, `userAgent`, `status`, `timestamp`).
  5. Write Jest + Supertest integration tests for Auth, token rotation, brute-force rate limiting, and RBAC denial (`403`).
  6. Scaffold Web Admin login page + Mobile App login/OTP/password-reset screens with secure token storage (`expo-secure-store`).
- **Day 2 Gate (DoD):** All 6 roles authenticate on Web & Mobile; unauthorized role access returns `403`; auth integration tests pass 100%.

#### Day 3 — Company, Branches, Office IPs, Shifts, Holidays & UI Shells
- **Objective:** Super Admin can configure company rules, office IPs, shifts, and holidays before any employee checks in.
- **Tasks:**
  1. Extend Prisma schema & APIs for `Branch` (timezone, address), `BranchIp` (IPv4/IPv6/CIDR), `Shift` (start/end time, grace period, break minutes, overtime threshold, weekly offs), and `HolidayCalendar`.
  2. Build `packages/shared` IP-matching utility (`isIpInAllowedCidrs`) with unit tests covering single IP, CIDR `/24`, IPv6-mapped IPv4 (`::ffff:192.168.1.1`), and spoofed header rejection.
  3. Build Web Admin responsive shell (Sidebar, Topbar, Role-aware navigation, Branch selector) + Settings pages (Company, Branches, Allowed IPs, Shifts, Holidays).
  4. Build Mobile App navigation shell (Bottom Tabs: Home, Attendance, Tasks, Leave, Profile) + role-aware drawer.
- **Day 3 Gate (DoD):** Super Admin creates branches, adds office IPs, configures shifts & holidays in Web Admin; unit tests for IP/CIDR matching pass.

---

### Phase 2: Core Workforce Operations (Days 4–7)

#### Day 4 — Employee Management & Org Hierarchy
- **Objective:** Full employee lifecycle from onboarding to org chart and profile management.
- **Tasks:**
  1. Build Employee APIs: Create employee with auto-generated ID (`JPL-0001` atomic sequence), assign department, designation, reporting manager, shift, joining date, employment status (`Active`, `Probation`, `On Notice`, `Inactive`).
  2. Track `EmployeeHistory` (department transfers, promotions, manager changes).
  3. Build Web Admin Employee Directory (search, filter by department/status, bulk CSV import template, Add/Edit Employee modal, Employee 360° profile view).
  4. Build Mobile App Profile & Team Directory screens (view reporting manager, department peers, personal profile).
- **Day 4 Gate (DoD):** HR/Admin can onboard an employee in <30 seconds; employee immediately sees their profile, shift, and reporting manager on Mobile.

#### Day 5 — Automatic IP-Based Attendance Engine (Core Feature)
- **Objective:** End-to-end verified check-in, break tracking, check-out, and automatic working-hour calculation.
- **Tasks:**
  1. Extend Prisma schema for `AttendanceRecord` (`date`, `checkInAt`, `checkOutAt`, `checkInIp`, `checkOutIp`, `deviceId`, `status`: Present/Late/Half-Day/Absent, `lateMinutes`, `earlyLeaveMinutes`, `overtimeMinutes`, `totalWorkMinutes`) and `AttendanceBreak`.
  2. Build Attendance APIs:
     - `GET /attendance/network-status` (returns whether current IP matches branch allowed IPs + shift status).
     - `POST /attendance/check-in` (verifies IP against employee's branch IPs, verifies device, evaluates shift grace period, records exact server UTC timestamp).
     - `POST /attendance/break/start` & `break/end`.
     - `POST /attendance/check-out` (calculates net working hours minus breaks, early departure, and overtime).
  3. Build Mobile Check-In/Out Widget (live network badge: "Connected to Office Network" vs "Outside Office Network", one-tap Check-In/Out, live shift timer, break toggle).
  4. Write integration tests for on-time, late arrival, outside-IP rejection, duplicate check-in prevention, and overtime calculation.
- **Day 5 Gate (DoD):** Employee checks in/out from Mobile on allowed IP; blocked on disallowed IP; hours/late/overtime compute accurately in DB.

#### Day 6 — Attendance Corrections, Monthly Calendar & Admin Console
- **Objective:** Handle real-world attendance exceptions with full auditability.
- **Tasks:**
  1. Build `AttendanceCorrectionRequest` APIs (employee requests missed punch/IP exception with reason; Manager/HR approves or rejects; approval updates `AttendanceRecord` and writes `AuditLog`).
  2. Build Web Admin Live Attendance Console (today's Present/Absent/Late/On-Break/On-Leave grid, filter by branch/department, correction approval queue, immutable modification history drawer).
  3. Build Mobile Attendance Calendar screen (color-coded monthly view, daily punch breakdown, submit correction request).
- **Day 6 Gate (DoD):** Correction request workflow works end-to-end with before/after audit trail visible in Admin.

#### Day 7 — Leave Management & Secure Document Management
- **Objective:** Complete leave lifecycle and encrypted document vault.
- **Tasks:**
  1. **Leave Module:** Prisma models (`LeavePolicy`, `LeaveBalance`, `LeaveRequest`), APIs for policy setup, auto-balance allocation, apply leave (date overlap validation + holiday/weekly-off exclusion + attachment), manager/HR approve/reject (atomic balance deduction).
  2. **Document Module:** S3/MinIO presigned upload & download APIs for ID proofs, certificates, offer/appointment letters, experience letters. Strict RBAC + ownership checks.
  3. Build Web Admin Leave Policy & Approval Console + Employee Document Vault.
  4. Build Mobile Leave Request screen (balance cards, apply form with file upload, history) + My Documents viewer.
- **Day 7 Gate (DoD):** Overlapping leave is rejected; approved leave deducts balance and marks attendance calendar; documents upload/download via 60s signed URLs only.

---

### Phase 3: Productivity, Departments, Performance & Payroll (Days 8–11)

#### Day 8 — Tasks & Projects Engine (6-Status Lifecycle)
- **Objective:** Cross-company task assignment, tracking, and review workflow.
- **Tasks:**
  1. Prisma models: `Project`, `Task` (`New`, `Assigned`, `In Progress`, `On Hold`, `Completed`, `Rejected`), `TaskComment`, `TaskAttachment`.
  2. Build Task APIs: Create/assign to individual or department, priority (`Low`, `Medium`, `High`, `Urgent`), deadline, status transition validation, comments, file attachments, submission & manager review.
  3. Add background cron job (every 15 mins) to flag overdue tasks and queue alerts.
  4. Build Web Admin Kanban/List Task Board + Mobile Task List, Detail, Comment & Status Update screens.
- **Day 8 Gate (DoD):** Team Leader assigns task → Employee updates progress & submits → Team Leader approves/rejects; overdue tasks auto-flag.

#### Day 9 — Department-Specific Modules (Telecalling, Digital Marketing, IT & Dev)
- **Objective:** Tailored operational trackers for each of Japali's core departments.
- **Tasks:**
  1. **Telecalling:** `Lead` & `CallLog` models + APIs (daily call targets, lead status, follow-up reminders, conversion rate).
  2. **Digital Marketing:** `Campaign` & `MarketingDeliverable` models + APIs (client mapping, SEO/social task tracking, content/design status).
  3. **IT & Development:** `Ticket` (Bug/Support) & `DeploymentLog` models + APIs (linked to Projects, severity, environment, status, optional webhook endpoint for GitHub/GitLab).
  4. Build dedicated Department Workspace tabs in Web Admin & streamlined daily logging screens in Mobile App.
- **Day 9 Gate (DoD):** Each of the 3 departments can log and track its domain-specific metrics without workarounds.

#### Day 10 — Performance Management & Configurable KPIs
- **Objective:** Objective, data-driven employee and department performance tracking.
- **Tasks:**
  1. Prisma models: `KpiDefinition` (department-scoped, weightage), `PerformanceGoal`, `PerformanceReview` (Monthly summary & Quarterly appraisal).
  2. Build auto-aggregation service pulling attendance punctuality, task completion rate, and department metrics (calls/campaigns/tickets) into monthly performance drafts.
  3. Build Web Admin KPI Configurator, Department Target Dashboard & Appraisal Review UI.
  4. Build Mobile "My Performance" screen (goals, monthly scores, manager feedback).
- **Day 10 Gate (DoD):** HR/Department Manager configures KPIs, generates monthly summary, and completes a quarterly appraisal visible to the employee.

#### Day 11 — Payroll & Salary Engine + PDF Salary Slips
- **Objective:** Accurate, attendance-linked payroll processing with strict data isolation.
- **Tasks:**
  1. Prisma models: `SalaryStructure` (basic, HRA, allowances, deductions), `PayrollRun` (month/year, status: Draft/Finalized/Paid), `Payslip` (gross, attendance/leave deductions, overtime pay, incentives/bonuses, net pay, PDF URL).
  2. Build Payroll Calculation Engine: locks attendance & approved leaves for the month, computes pro-rata days, overtime, and bonuses.
  3. Build PDF Salary Slip generator (server-side HTML→PDF via Puppeteer or PDFKit) and store in private S3 bucket.
  4. Enforce **strict authorization**: only `Super Admin`/`HR Manager` (or authorized payroll role) can run payroll; employees can ONLY download their own finalized payslips.
  5. Build Web Admin Payroll Console + Mobile "Salary Slips" screen.
- **Day 11 Gate (DoD):** Monthly payroll run generates accurate payslips matching attendance/overtime records; unauthorized access to another employee's payslip returns `403`.

---

### Phase 4: Notifications, Analytics, QA, Security & Launch (Days 12–15)

#### Day 12 — Notifications Engine (FCM + Email) & Admin Command Dashboard
- **Objective:** Real-time communication and single-pane management visibility.
- **Tasks:**
  1. Integrate **Firebase Admin SDK (FCM)** for push notifications + **Nodemailer/SES** for email alerts + in-app `Notification` & `Announcement` models.
  2. Wire event triggers: late arrival alert, leave decision, task assigned/overdue, announcement published, payslip ready.
  3. Build **Admin Command Dashboard** (Web): live headcount cards (Total, Active, Present, Absent, On-Leave, Late), department attendance bar chart, pending approvals widget, active projects/tasks pulse, monthly performance & payroll summary.
  4. Build Mobile Notifications Inbox & Announcements banner.
- **Day 12 Gate (DoD):** Triggering a leave approval or announcement delivers a real push notification to Mobile + updates Admin Dashboard counters in real time.

#### Day 13 — Reports & Analytics Engine (PDF & Excel Export)
- **Objective:** Management-ready exports across all operational modules.
- **Tasks:**
  1. Build unified Reporting API with date-range, branch, and department filters for: Attendance, Working Hours, Late Arrivals, Leave, Overtime, Department Productivity, Performance, Tasks, and Payroll.
  2. Implement streaming **Excel (`.xlsx` via ExcelJS)** and **PDF** export endpoints with RBAC checks.
  3. Build Web Admin Reports & Analytics Center with interactive previews and one-click PDF/Excel download buttons.
- **Day 13 Gate (DoD):** Every report type exports cleanly to both `.xlsx` and `.pdf` without timeouts or memory spikes.

#### Day 14 — Comprehensive QA, Security Audit & Performance Tuning
- **Objective:** Zero critical/high bugs, verified security posture, and fast response times.
- **Tasks:**
  1. **Security Audit:** Test IDOR across all endpoints (employee A accessing employee B's docs/payslips/attendance), RBAC privilege escalation, IP header spoofing (`X-Forwarded-For` forgery), JWT expiry/revocation, XSS/SQLi payloads, rate limiting.
  2. **End-to-End QA:** Execute full UAT checklist across Web Admin and Mobile (iOS/Android) covering all 12 modules and edge cases (midnight shift crossover, leap-year/month-end payroll, offline mobile handling).
  3. **Performance & DB Tuning:** Add missing PostgreSQL composite indexes (`(companyId, date)`, `(employeeId, status)`), verify API p95 latency < 200ms.
- **Day 14 Gate (DoD):** Zero P0/P1 defects, security checklist 100% signed off, full test suite green.

#### Day 15 — Bluehost + AWS S3 Production Deployment, Mobile Builds & Client Handover
- **Objective:** Live production environment on Bluehost + AWS S3, installable mobile apps, and complete handover.
- **Tasks:**
  1. **AWS S3 Production Setup:** Create private S3 bucket (`Block All Public Access: ON`, SSE-S3 encryption, S3 CORS for `admin.yourdomain.com`), create least-privilege IAM credentials, and configure automated daily `pg_dump` backup cron to `s3://<bucket>/backups/db/`.
  2. **Backend & DB Deployment:** Deploy `apps/api`, PostgreSQL 16, and Redis 7 (on Bluehost VPS or AWS Lightsail/EC2 linked via Bluehost DNS `A` record for `api.yourdomain.com`) with Nginx HTTPS/TLS and `X-Real-IP` forwarding; run production migrations & initial Japali seed.
  3. **Bluehost Web Admin Deployment:** Build `apps/admin` (`next build` static `out/` for Bluehost Shared or `standalone` for Bluehost VPS), upload to Bluehost (`admin.yourdomain.com`) with `.htaccess` routing, and verify HTTPS + CORS against `api.yourdomain.com`.
  4. **Mobile Production Builds:** Run **Expo EAS Build** for Android (`.apk` for direct QA/distribution + `.aab` for Play Store) and iOS (TestFlight/`.ipa`) pointing to `https://api.yourdomain.com`.
  5. **Handover Package:** Deliver Architecture & Bluehost/AWS Runbook, `.env` variable guide, Swagger/OpenAPI docs, Backup/Restore verification, and Admin User Guide.
- **Day 15 Gate (DoD):** Ganesh & Pavani log into `https://admin.yourdomain.com` on Bluehost, upload a document to AWS S3 via 60s signed URL, onboard employees, and verify IP-based check-in from Android/iOS mobile builds.

---

## 5. Daily Execution Protocol (How We Work Day by Day)
1. **Start of Day:** Confirm the current Day (e.g., *"Let's execute Day 1"*). We build all Backend, Web, Mobile, and Test deliverables for that day's slice.
2. **End of Day Gate:** Every day ends with running migrations, typechecks, automated tests, and verifying the Day's Definition of Done before moving to the next day.
3. **Zero Tech Debt Rule:** Shared types/validation always live in `packages/shared` first; security checks and audit logs are written alongside each feature, never deferred.

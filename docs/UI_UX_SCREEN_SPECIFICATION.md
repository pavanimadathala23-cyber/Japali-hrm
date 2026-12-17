# Smart HRMS — Complete UI/UX Screen-by-Screen Specification
**Client:** Japali  
**Brand Theme:** Cream `#FCF8F2` • Primary Crimson `#9E0B0F` • Dark Maroon `#7A070A` • Saffron `#E86A17` • Gold `#E5A922`  
**Logo:** `japali-logo.jpg`  

---

## Part A: Next.js Web Admin Panel (`apps/admin`) — Landing + Role Portals + 16 Screens

### 0. `/` — Japali Smart HRMS Landing Page
- **UI Components:** Sticky Header (Japali logo + "Portal Sign In"), Hero section with key capability pills, and **3 Role Portal Cards** linking to `/super-admin`, `/admin`, and `/hr-management`.
- **Functionality:** Entry point for management users to select their dedicated portal.

### 0b. `/super-admin`, `/admin`, `/hr-management` — Role-Specific Portal Logins
- **UI Components:** Branded portal-specific login card (`RolePortalLogin`) showing the selected portal badge, "Back to Portal Home" link, and role-verified sign-in.
- **Functionality:** Authenticates via `POST /api/v1/auth/login`, verifies the user's role matches the selected portal (`SUPER_ADMIN` for `/super-admin`, `ADMIN`/`SUPER_ADMIN` for `/admin`, `HR_MANAGER`/`ADMIN`/`SUPER_ADMIN` for `/hr-management`), and routes to `/dashboard`.

### 1. `/login` — Sign In
- **Roles:** All admin/manager roles (`SUPER_ADMIN`, `ADMIN`, `HR_MANAGER`, `DEPT_MANAGER`, `TEAM_LEADER`)
- **UI Components:** Centered card on Cream-to-Amber gradient, Japali logo (`112×112`), Identifier input (Email / Mobile / `JPL-XXXX`), Password input with show/hide toggle, "Forgot Password?" link, Crimson Sign-In button, inline error alert.
- **Functionality:** Validates via `loginSchema` (`@hrms/shared`), calls `POST /api/v1/auth/login`, stores access token in memory + refresh token in session storage, redirects to `/dashboard`.

### 2. `/forgot-password` — OTP Verification & Password Reset
- **Roles:** All users
- **UI Components:** 2-step card (Step 1: Identifier input + Send OTP; Step 2: 6-digit OTP input + New Password + Confirm Password), back-to-login link.
- **Functionality:** Calls `POST /api/v1/auth/otp/request` (rate-limited, 5-min TTL) and `POST /api/v1/auth/password/reset` (revokes all active sessions on success).

### 3. `/dashboard` — Admin Command Dashboard
- **Roles:** `SUPER_ADMIN`, `ADMIN`, `HR_MANAGER`, `DEPT_MANAGER`, `TEAM_LEADER`
- **UI Components:**
  - **KPI Row (6 Cards):** Total Employees, Active Today, Present, Absent, On Leave, Late Arrivals (with color-coded left borders).
  - **Charts Row:** Department-wise Attendance Bar Chart + Task Status Breakdown Donut Chart.
  - **Action Queues:** Pending Leave Approvals & Pending Attendance Corrections (with 1-click Approve/Reject).
  - **Summary Cards:** Active Projects Pulse, Monthly Performance Average, Monthly Payroll Summary *(HR/Super Admin only)*.
- **Functionality:** Real-time metrics from `/api/v1/dashboard/summary`, branch filter in topbar, click-through links to detail pages.

### 4. `/employees` — Employee Directory & Onboarding
- **Roles:** `SUPER_ADMIN`, `ADMIN`, `HR_MANAGER`, `DEPT_MANAGER` (dept-scoped)
- **UI Components:** Search bar (`JPL-XXXX`, name, email, designation), Filters (Branch, Department, Status), "Onboard Employee" modal, "Bulk CSV Import" button, Paginated Data Table.
- **Functionality:** Lists `GET /api/v1/employees`; Onboard modal calls `POST /api/v1/employees` with atomic auto-generated `JPL-0001` ID; row click opens Employee 360° drawer.

### 5. `/employees/[id]` (Drawer / Detail View) — Employee 360° Profile
- **Roles:** `SUPER_ADMIN`, `ADMIN`, `HR_MANAGER`, `DEPT_MANAGER` (dept-scoped)
- **UI Components:** Header (Avatar, `JPL-XXXX` badge, Status pill), Tabs: *Overview*, *Attendance*, *Leave Balances*, *Documents*, *History Timeline*.
- **Functionality:** Edit branch/department/shift/reporting manager/status (`PATCH /api/v1/employees/:id`), view immutable `EmployeeHistory` timeline (transfers, promotions, status changes).

### 6. `/attendance` — Live Attendance Console & Corrections
- **Roles:** `SUPER_ADMIN`, `ADMIN`, `HR_MANAGER`, `DEPT_MANAGER`
- **UI Components:** Date picker, Branch/Dept filters, Today's Attendance Grid (Employee, Dept, Status pill, Check-In/Out time, Verified IP badge, Break mins, Work mins, Overtime mins), Right-hand **Correction Approval Queue** cards, Audit History drawer.
- **Functionality:** `GET /api/v1/attendance/team`, `GET /api/v1/attendance/corrections`, 1-click Approve/Reject (`PATCH /api/v1/attendance/corrections/:id/review`) which updates attendance and logs `AuditLog`.

### 7. `/shifts-holidays` — Shifts Builder & Holiday Calendar
- **Roles:** `SUPER_ADMIN`, `ADMIN`
- **UI Components:** Left: Shift Builder form (Name, Start/End 24h time, Grace minutes, Break minutes, Overtime threshold, Weekly-off day checkboxes) + Active Shifts table. Right: Holiday Calendar form (Name, Date, Branch optional, Optional holiday toggle) + Holiday list.
- **Functionality:** `GET/POST /api/v1/shifts` and `GET/POST/DELETE /api/v1/holidays`.

### 8. `/leaves` — Leave Policies & Approval Queue
- **Roles:** `SUPER_ADMIN`, `ADMIN`, `HR_MANAGER`, `DEPT_MANAGER`
- **UI Components:** Leave Policy Configurator (Casual, Sick, Earned, Unpaid + annual limit + doc threshold), Pending Leave Request cards (Employee, Type, Date range, Working-day count, Reason, Attached doc preview), Approved/Rejected filter tabs.
- **Functionality:** `GET/POST /api/v1/leaves/policies`, `GET /api/v1/leaves`, `PATCH /api/v1/leaves/:id/review` (deducts balance + marks `ON_LEAVE` on attendance).

### 9. `/tasks` — Tasks & Projects (Kanban + List)
- **Roles:** `SUPER_ADMIN`, `ADMIN`, `HR_MANAGER`, `DEPT_MANAGER`, `TEAM_LEADER`
- **UI Components:** Quick Create Task bar (Title, Priority, Assignee/Department, Project, Deadline), View toggle (6-Column Kanban: `New`, `Assigned`, `In Progress`, `On Hold`, `Completed`, `Rejected` vs Table), Overdue badge (`OVERDUE` in Crimson), Task Detail Drawer (Comments + Attachments + Review).
- **Functionality:** `GET/POST /api/v1/tasks`, `PATCH /api/v1/tasks/:id/status`, `POST /api/v1/tasks/:id/comments`, `POST /api/v1/tasks/flag-overdue`.

### 10. `/departments` — Department Operational Workspaces
- **Roles:** `SUPER_ADMIN`, `ADMIN`, `DEPT_MANAGER`, `TEAM_LEADER`
- **UI Components:** 3 Tabbed Workspaces:
  - **Telecalling:** Daily call target progress, Lead table (Name, Phone, Source, Status, Next Follow-up), Add Lead & Log Call modals.
  - **Digital Marketing:** Client & Campaign cards, Channel tags (SEO, Social, Paid Ads, Content), Deliverable status tracker.
  - **IT & Development:** Bug/Support Ticket table (Severity, Status), Deployment Log timeline (Version, Staging/Production, Commit SHA).
- **Functionality:** Powered by `/api/v1/dept-ops/*`.

### 11. `/performance` — Performance, KPIs & Appraisals
- **Roles:** `SUPER_ADMIN`, `ADMIN`, `HR_MANAGER`, `DEPT_MANAGER`
- **UI Components:** KPI Configurator (Department, KPI Name, Target, Unit, Weightage %), Monthly Auto-Summary generator (pulls attendance + tasks score), Quarterly Appraisal Review form & history table.
- **Functionality:** `GET/POST /api/v1/performance/kpis`, `POST /api/v1/performance/monthly-summary`, `GET/POST /api/v1/performance/reviews`.

### 12. `/payroll` — Payroll & PDF Salary Slips
- **Roles:** `SUPER_ADMIN`, `HR_MANAGER` *(Strictly restricted)*
- **UI Components:** Employee Salary Structure editor (Basic, HRA, Allowances, Fixed Deductions, OT Hourly Rate), Monthly Payroll Run card (Year/Month selector, Bonus overrides, Finalize button), Payroll History table + Payslip PDF preview/download.
- **Functionality:** `PUT /api/v1/payroll/structures`, `POST /api/v1/payroll/run`, `GET /api/v1/payroll/runs`, `GET /api/v1/payroll/payslips/:id/download-url`.

### 13. `/documents` — AWS S3 Encrypted Document Vault
- **Roles:** `SUPER_ADMIN`, `ADMIN`, `HR_MANAGER`
- **UI Components:** Employee filter, Category filter (`ID_PROOF`, `CERTIFICATE`, `OFFER_LETTER`, `APPOINTMENT_LETTER`, `EXPERIENCE_LETTER`, `SALARY_SLIP`), Upload Document dropzone, Document list with "60s Secure Download" button.
- **Functionality:** `POST /api/v1/documents/upload-url` (direct browser-to-S3 presigned PUT), `GET /api/v1/documents/:id/download-url`.

### 14. `/notifications` — Announcements & Alert Logs
- **Roles:** `SUPER_ADMIN`, `ADMIN`, `HR_MANAGER`
- **UI Components:** Publish Announcement form (Title, Message, Target: All / Specific Department / Branch, Channels: Push FCM + Email + In-App), Published Announcements feed with delivery counts.
- **Functionality:** `POST /api/v1/notifications/announcements`, `GET /api/v1/notifications/announcements`.

### 15. `/reports` — Reports & Analytics Center
- **Roles:** `SUPER_ADMIN`, `ADMIN`, `HR_MANAGER`, `DEPT_MANAGER`
- **UI Components:** Report Type selector (Attendance, Working Hours, Late Arrivals, Leave, Overtime, Department, Performance, Tasks, Payroll), Date Range + Branch + Department filters, Preview Table, **Export PDF** & **Export Excel (`.xlsx`)** buttons.
- **Functionality:** Streaming downloads from `/api/v1/reports/export?type=...&format=pdf|xlsx`.

### 16. `/settings` — Company, Branches, Office IPs & Audit Logs
- **Roles:** `SUPER_ADMIN`, `ADMIN`
- **UI Components:** Company Profile form (Name, Timezone, Logo), Branch Creator, **Allowed Office IPs (CIDR)** manager (IPv4/IPv6/CIDR + label + active toggle + delete), System `AuditLog` viewer (Actor, Action, Entity, IP, Before/After JSON diff).
- **Functionality:** `/api/v1/company`, `/api/v1/branches`, `/api/v1/branches/:id/ips`, `/api/v1/audit-logs`.

---

## Part B: React Native / Expo Mobile App (`apps/mobile`) — 16 Screens

### 1. **SplashScreen** (`App.tsx`)
- **UI & Functionality:** Cream `#FCF8F2` canvas, centered Japali logo (`180×180`), "Smart HRMS • Japali Workforce Management", checks `expo-secure-store` for valid session/refresh token and routes to `LoginScreen` or `MobileShell`.

### 2. **LoginScreen**
- **UI & Functionality:** Japali logo header, Identifier input (`Email / Mobile / JPL-XXXX`), Password input, "Forgot Password?" link, Sign-In button. Registers `deviceId`, `platform` (`android`/`ios`), and `fcmToken` via `POST /api/v1/auth/login`.

### 3. **OtpPasswordResetScreen**
- **UI & Functionality:** 2-step OTP request & 6-digit verification + new password form (`POST /api/v1/auth/otp/request` & `/password/reset`).

### 4. **HomeScreen** (Tab 1)
- **UI & Functionality:** Greeting + `JPL-XXXX` badge, Today's Shift card (e.g., `09:30 – 18:30`), Live Network Status pill, Quick Check-In shortcut, Latest Company Announcement banner, Quick counters (Pending Tasks, Leave Balance).

### 5. **AttendanceScreen** (Tab 2)
- **UI & Functionality:** Live Office IP Network Badge (`Connected to HQ Network` green vs `Outside Office Network` red), large **Check In** button, active shift timer, **Start/End Break** toggle, **Check Out** button, today's net hours & overtime summary.

### 6. **AttendanceCalendarScreen**
- **UI & Functionality:** Color-coded monthly calendar (Green: Present, Saffron: Late, Blue: On Leave, Red: Absent, Gray: Holiday/Week-off), tap any date to view exact check-in/out timestamps, IP, breaks, and overtime.

### 7. **AttendanceCorrectionScreen**
- **UI & Functionality:** Date picker, Requested Check-In/Out time pickers, Reason text area, Submit button (`POST /api/v1/attendance/corrections`), list of past requests with `PENDING` / `APPROVED` / `REJECTED` status badges.

### 8. **TasksScreen** (Tab 3)
- **UI & Functionality:** Filter chips (`All`, `Assigned`, `In Progress`, `Overdue`, `Completed`), Task cards showing Title, Priority badge, Due date, Overdue tag, and Status pill.

### 9. **TaskDetailScreen**
- **UI & Functionality:** Full description, deadline, attachments list (60s signed URL download), Status transition buttons (`In Progress`, `On Hold`, `Completed`), and live Comments thread (`POST /api/v1/tasks/:id/comments`).

### 10. **LeaveScreen** (Tab 4)
- **UI & Functionality:** Horizontal Leave Balance cards (Casual, Sick, Earned), Upcoming Holidays strip, Leave Request history list with status badges, "Apply Leave" FAB button.

### 11. **ApplyLeaveScreen**
- **UI & Functionality:** Leave Type picker, Start/End date pickers, Reason input, Optional supporting document upload (via 60s S3 presigned URL), Submit (`POST /api/v1/leaves` with overlap & balance validation).

### 12. **PayslipsScreen**
- **UI & Functionality:** Year filter, Monthly Salary Slip cards (Month/Year, Net Pay summary), "Download PDF" button (`GET /api/v1/payroll/payslips/:id/download-url` — strictly own payslips only).

### 13. **DocumentsScreen**
- **UI & Functionality:** Categorized personal vault (ID Proofs, Certificates, Offer/Appointment/Experience Letters), Upload ID document button, View/Download via 60s signed S3 URL.

### 14. **PerformanceScreen**
- **UI & Functionality:** Current month's score card, Active Goals with progress bars, Quarterly Appraisal history & manager feedback viewer.

### 15. **NotificationsScreen**
- **UI & Functionality:** Bell badge in header opens Inbox of push/in-app alerts (Late arrival, Leave decision, Task assigned/overdue, Announcements, Payslip ready) with Mark-as-Read.

### 16. **ProfileScreen** (Tab 5)
- **UI & Functionality:** Employee ID (`JPL-XXXX`), Photo/Initials, Designation, Department, Branch, Assigned Shift, Reporting Manager card, Active Sessions / Logout All Devices, and Sign Out button.

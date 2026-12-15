# Business Requirements Document (BRD)
## Smart HRMS: Employee & Workforce Management System

**Document Version:** 1.0  
**Date:** 15 December 2026  
**Prepared For:** Japali 
**Prepared By:** Pavani & Principal Engineering Team  
**Delivery Target:** 15 Working Days  

---

## 1. Executive Summary
Japali requires a centralized **Smart Human Resource Management System (Smart HRMS)** to replace manual attendance tracking, fragmented department reporting, and spreadsheet-driven HR/payroll workflows. The solution unifies an **Employee & Manager Mobile App (Android & iOS)**, a **Next.js Web Admin Panel**, and a **centralized Backend & PostgreSQL Database** hosted on **Bluehost VPS** with **AWS S3** for encrypted document storage.

## 2. Business Problem Statement
- **Manual Attendance & Verification Gaps:** Lack of automated, network-verified check-in/out leads to time leakage, late-arrival disputes, and manual monthly reconciliation.
- **Siloed Department Operations:** Telecalling, Digital Marketing, and IT & Development teams track targets, campaigns, and projects in disconnected tools without unified management visibility.
- **Slow Leave & Approval Cycles:** Paper/chat-based leave and attendance-correction requests lack balance validation, audit trails, and timely notifications.
- **Payroll & Compliance Risk:** Disconnected attendance, overtime, and salary records increase payroll calculation errors and expose sensitive salary/ID documents if not access-controlled.

## 3. Business Objectives & Success Metrics
| ID | Business Objective | Measurable Success Metric |
| :--- | :--- | :--- |
| **BO-1** | Automate attendance with company-network verification | 100% of office check-ins verified against registered branch IP/CIDR |
| **BO-2** | Centralize employee records & documents | Single 360° employee profile with zero public document URLs (100% signed AWS S3 access) |
| **BO-3** | Standardize multi-department productivity tracking | Dedicated operational trackers for Telecalling, Digital Marketing, and IT & Dev |
| **BO-4** | Streamline leave, shift, and correction approvals | Automated balance checks + < 2-click manager/HR approval with push/email alerts |
| **BO-5** | Eliminate manual payroll reconciliation | Attendance-locked monthly payroll run with automated PDF salary slip generation |
| **BO-6** | Provide real-time executive visibility | Live Admin Command Dashboard + one-click PDF & Excel (`.xlsx`) reports |

## 4. Project Scope

### 4.1 In-Scope (Phase 1 — 15-Day Delivery)
1. **Authentication & 6-Role RBAC:** `Super Admin`, `Admin`, `HR Manager`, `Department Manager`, `Team Leader`, `Employee` (Email/Mobile/Employee ID login, OTP, password reset, device registration, session & login history).
2. **Employee Management:** Onboarding with auto-generated IDs (`JPL-0001`), profiles, department/designation/reporting manager mapping, status lifecycle, and transfer/promotion history.
3. **Automatic IP-Based Attendance:** Branch public IP/CIDR verification, explicit check-in/out, late & early detection, break tracking, overtime calculation, monthly calendar, correction requests, and immutable audit logs.
4. **Shifts & Working Hours:** Multiple shifts, office timings, grace periods, breaks, overtime rules, weekly offs, and annual holiday calendar.
5. **Leave Management:** Leave policies, annual limits, balance tracking, document attachments, overlap validation, and manager/HR approval workflow.
6. **Tasks & Projects:** Individual and department assignment, priorities, deadlines, attachments, comments, overdue tracking, and 6-status lifecycle (`New`, `Assigned`, `In Progress`, `On Hold`, `Completed`, `Rejected`).
7. **Department Management:**
   - **Telecalling:** Targets, leads, call activity, follow-ups, conversions.
   - **Digital Marketing:** Clients, campaigns, SEO & social tasks, content & design tracking.
   - **IT & Development:** Projects, bugs, support tickets, deployment tracking (with clean webhook/adapter hooks for future CRM/GitHub/GitLab integration).
8. **Performance & KPIs:** Configurable KPIs, department targets, monthly summaries, quarterly appraisals, feedback, and goal tracking.
9. **Payroll & Salary:** Salary structures, allowances, incentives, bonuses, deductions, attendance/overtime adjustments, monthly payroll runs, and PDF salary slips with strict access isolation.
10. **Notifications:** Firebase FCM push notifications, email alerts, and company announcements.
11. **Document Management:** Private AWS S3 vault for IDs, certificates, offer/appointment/experience letters, and salary slips with role/ownership permissions.
12. **Reports & Analytics:** Attendance, working hours, late arrivals, leave, overtime, department, performance, task, and payroll exports in **PDF and Excel (`.xlsx`)**.
13. **Admin Dashboard & Governance:** Live headcount & operations overview, branch management, policy configuration, and system audit logs.

### 4.2 Out-of-Scope (Phase 2 — Future Enhancements)
- GPS geofencing, QR code attendance, and hardware biometric integration (architecture includes extension hooks).
- Asset management, expense management, recruitment/ATS, training management, internal chat, meeting scheduler, and AI HR assistant/summaries.

## 5. Core Business Rules & Governance
- **BR-01 (IP Verification Principle):** IP verification confirms the company network used for the request (not physical presence on its own). All check-ins/outs require an explicit user action on a registered device against an active branch IP/CIDR.
- **BR-02 (Data Isolation & RBAC):** Employees only view their own attendance, leaves, tasks, documents, and salary slips. Team Leaders/Department Managers view only their assigned team/department. Payroll execution and salary structures are restricted strictly to `Super Admin` and authorized `HR Manager` roles.
- **BR-03 (Payroll Attendance Freeze):** Monthly payroll locks approved attendance, approved leaves, holidays, and overtime into a snapshot before generating payslips so retroactive attendance edits cannot silently alter issued salary records.
- **BR-04 (Auditability):** Every attendance correction, leave decision, role change, and payroll finalization records an immutable audit entry (`who`, `when`, `IP`, `before`, `after`).

## 6. Client Responsibilities & Assumptions
- **Client Provides:** Company branding/logo, initial employee & department data, office static public IP addresses, shift timings & leave policies, salary structures, department KPI targets, AWS S3 & SMTP/Firebase credentials, and a designated project coordinator.
- **Assumptions:** Bluehost VPS hosts the Next.js Admin Panel, Express API, PostgreSQL, and Redis; AWS S3 hosts all file storage and encrypted daily DB backups. App Store / Google Play external review timelines are independent of the 15-day build completion.

## 7. Sign-Off
| Role | Name | Signature | Date |
| :--- | :--- | :--- | :--- |
| **Client Signatory (Japali)** | Ganesh | ___________________ | _____________ |
| **Project Lead** | Pavani | ___________________ | _____________ |

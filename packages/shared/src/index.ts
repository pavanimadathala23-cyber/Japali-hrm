import { z } from 'zod';

export enum RoleCode {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  HR_MANAGER = 'HR_MANAGER',
  DEPT_MANAGER = 'DEPT_MANAGER',
  TEAM_LEADER = 'TEAM_LEADER',
  EMPLOYEE = 'EMPLOYEE',
}

export enum DepartmentType {
  TELECALLING = 'TELECALLING',
  DIGITAL_MARKETING = 'DIGITAL_MARKETING',
  IT_DEV = 'IT_DEV',
  HR_ADMIN = 'HR_ADMIN',
}

export enum EmploymentStatus {
  ACTIVE = 'ACTIVE',
  PROBATION = 'PROBATION',
  ON_NOTICE = 'ON_NOTICE',
  INACTIVE = 'INACTIVE',
}

export type Permission =
  | 'company:manage'
  | 'branch:manage'
  | 'employee:read:all'
  | 'employee:read:dept'
  | 'employee:write'
  | 'attendance:read:all'
  | 'attendance:read:dept'
  | 'attendance:checkin'
  | 'attendance:approve'
  | 'leave:apply'
  | 'leave:approve'
  | 'task:create'
  | 'task:update:self'
  | 'performance:manage'
  | 'payroll:manage'
  | 'payroll:read:self'
  | 'reports:export'
  | 'audit:read';

export const ROLE_PERMISSIONS: Record<RoleCode, readonly Permission[]> = {
  [RoleCode.SUPER_ADMIN]: [
    'company:manage',
    'branch:manage',
    'employee:read:all',
    'employee:read:dept',
    'employee:write',
    'attendance:read:all',
    'attendance:read:dept',
    'attendance:checkin',
    'attendance:approve',
    'leave:apply',
    'leave:approve',
    'task:create',
    'task:update:self',
    'performance:manage',
    'payroll:manage',
    'payroll:read:self',
    'reports:export',
    'audit:read',
  ],
  [RoleCode.ADMIN]: [
    'branch:manage',
    'employee:read:all',
    'employee:read:dept',
    'employee:write',
    'attendance:read:all',
    'attendance:read:dept',
    'attendance:checkin',
    'attendance:approve',
    'leave:apply',
    'leave:approve',
    'task:create',
    'task:update:self',
    'performance:manage',
    'payroll:read:self',
    'reports:export',
    'audit:read',
  ],
  [RoleCode.HR_MANAGER]: [
    'employee:read:all',
    'employee:read:dept',
    'employee:write',
    'attendance:read:all',
    'attendance:read:dept',
    'attendance:checkin',
    'attendance:approve',
    'leave:apply',
    'leave:approve',
    'task:create',
    'task:update:self',
    'performance:manage',
    'payroll:manage',
    'payroll:read:self',
    'reports:export',
  ],
  [RoleCode.DEPT_MANAGER]: [
    'employee:read:dept',
    'attendance:read:dept',
    'attendance:checkin',
    'attendance:approve',
    'leave:apply',
    'leave:approve',
    'task:create',
    'task:update:self',
    'performance:manage',
    'payroll:read:self',
    'reports:export',
  ],
  [RoleCode.TEAM_LEADER]: [
    'employee:read:dept',
    'attendance:read:dept',
    'attendance:checkin',
    'leave:apply',
    'task:create',
    'task:update:self',
    'payroll:read:self',
  ],
  [RoleCode.EMPLOYEE]: [
    'attendance:checkin',
    'leave:apply',
    'task:update:self',
    'payroll:read:self',
  ],
};

export function hasPermission(role: RoleCode, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Email, mobile, or Employee ID is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  deviceId: z.string().trim().min(2).max(128).optional(),
  platform: z.enum(['web', 'android', 'ios']).default('web'),
  fcmToken: z.string().trim().max(512).optional(),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(10, 'Refresh token is required'),
});

export const otpRequestSchema = z.object({
  identifier: z.string().trim().min(3),
  purpose: z.enum(['LOGIN', 'PASSWORD_RESET']).default('PASSWORD_RESET'),
});

export const otpVerifySchema = z.object({
  identifier: z.string().trim().min(3),
  code: z.string().trim().length(6, 'OTP must be 6 digits'),
  purpose: z.enum(['LOGIN', 'PASSWORD_RESET']).default('PASSWORD_RESET'),
});

export const passwordResetSchema = z.object({
  identifier: z.string().trim().min(3),
  code: z.string().trim().length(6, 'OTP must be 6 digits'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type OtpRequestInput = z.infer<typeof otpRequestSchema>;
export type OtpVerifyInput = z.infer<typeof otpVerifySchema>;
export type PasswordResetInput = z.infer<typeof passwordResetSchema>;

export const updateCompanySchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  timezone: z.string().trim().min(2).max(64).optional(),
  logoUrl: z.string().url().nullable().optional(),
});

export const createBranchSchema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().min(2).max(24).toUpperCase(),
  address: z.string().trim().max(300).optional(),
  timezone: z.string().trim().min(2).max(64).default('Asia/Kolkata'),
});

export const createBranchIpSchema = z.object({
  cidr: z
    .string()
    .trim()
    .regex(/^([0-9a-fA-F:.]+)(\/\d{1,3})?$/, 'Must be a valid IPv4/IPv6 address or CIDR'),
  label: z.string().trim().min(2).max(100),
});

export const createShiftSchema = z.object({
  name: z.string().trim().min(2).max(80),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:MM format (24h)'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:MM format (24h)'),
  graceMinutes: z.number().int().min(0).max(120).default(15),
  breakMinutes: z.number().int().min(0).max(180).default(60),
  overtimeAfterMinutes: z.number().int().min(60).max(960).default(480),
  weeklyOffDays: z.array(z.number().int().min(0).max(6)).default([0]),
});

export const createHolidaySchema = z.object({
  name: z.string().trim().min(2).max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  branchId: z.string().optional(),
  isOptional: z.boolean().default(false),
});

export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
export type CreateBranchInput = z.infer<typeof createBranchSchema>;
export type CreateBranchIpInput = z.infer<typeof createBranchIpSchema>;
export type CreateShiftInput = z.infer<typeof createShiftSchema>;
export type CreateHolidayInput = z.infer<typeof createHolidaySchema>;

export const createEmployeeSchema = z.object({
  email: z.string().trim().email(),
  mobile: z.string().trim().min(8).max(20).optional(),
  password: z.string().min(8, 'Initial password must be at least 8 characters'),
  roleCode: z.nativeEnum(RoleCode).default(RoleCode.EMPLOYEE),
  branchId: z.string().min(1),
  departmentId: z.string().min(1),
  shiftId: z.string().min(1).optional(),
  reportingManagerId: z.string().min(1).optional(),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  designation: z.string().trim().min(2).max(100),
  joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  status: z.nativeEnum(EmploymentStatus).default(EmploymentStatus.ACTIVE),
});

export const updateEmployeeSchema = z.object({
  branchId: z.string().min(1).optional(),
  departmentId: z.string().min(1).optional(),
  shiftId: z.string().min(1).nullable().optional(),
  reportingManagerId: z.string().min(1).nullable().optional(),
  firstName: z.string().trim().min(1).max(80).optional(),
  lastName: z.string().trim().min(1).max(80).optional(),
  designation: z.string().trim().min(2).max(100).optional(),
  status: z.nativeEnum(EmploymentStatus).optional(),
  changeNote: z.string().trim().max(250).optional(),
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;

export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  LATE = 'LATE',
  HALF_DAY = 'HALF_DAY',
  ABSENT = 'ABSENT',
  ON_LEAVE = 'ON_LEAVE',
}

export enum CorrectionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export const createCorrectionSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  requestedCheckInAt: z.string().datetime().optional(),
  requestedCheckOutAt: z.string().datetime().optional(),
  reason: z.string().trim().min(5, 'Reason must be at least 5 characters').max(300),
});

export const reviewCorrectionSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewNote: z.string().trim().max(250).optional(),
});

export type CreateCorrectionInput = z.infer<typeof createCorrectionSchema>;
export type ReviewCorrectionInput = z.infer<typeof reviewCorrectionSchema>;

export enum LeaveType {
  CASUAL = 'CASUAL',
  SICK = 'SICK',
  EARNED = 'EARNED',
  UNPAID = 'UNPAID',
}

export enum LeaveStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export enum DocumentCategory {
  ID_PROOF = 'ID_PROOF',
  CERTIFICATE = 'CERTIFICATE',
  OFFER_LETTER = 'OFFER_LETTER',
  APPOINTMENT_LETTER = 'APPOINTMENT_LETTER',
  EXPERIENCE_LETTER = 'EXPERIENCE_LETTER',
  SALARY_SLIP = 'SALARY_SLIP',
  LEAVE_ATTACHMENT = 'LEAVE_ATTACHMENT',
}

export const createLeavePolicySchema = z.object({
  leaveType: z.nativeEnum(LeaveType),
  annualLimit: z.number().int().min(0).max(365),
  requiresDocumentAfterDays: z.number().int().min(0).max(30).default(3),
});

export const applyLeaveSchema = z.object({
  leaveType: z.nativeEnum(LeaveType),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  reason: z.string().trim().min(5).max(400),
  attachmentKey: z.string().trim().max(500).optional(),
});

export const reviewLeaveSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewNote: z.string().trim().max(250).optional(),
});

export const createDocumentUploadUrlSchema = z.object({
  employeeId: z.string().min(1).optional(),
  category: z.nativeEnum(DocumentCategory),
  fileName: z.string().trim().min(1).max(180),
  mimeType: z.string().trim().min(3).max(120),
});

export type CreateLeavePolicyInput = z.infer<typeof createLeavePolicySchema>;
export type ApplyLeaveInput = z.infer<typeof applyLeaveSchema>;
export type ReviewLeaveInput = z.infer<typeof reviewLeaveSchema>;
export type CreateDocumentUploadUrlInput = z.infer<typeof createDocumentUploadUrlSchema>;

export enum TaskStatus {
  NEW = 'NEW',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  ON_HOLD = 'ON_HOLD',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional(),
  departmentId: z.string().min(1).optional(),
});

export const createTaskSchema = z.object({
  projectId: z.string().min(1).optional(),
  departmentId: z.string().min(1).optional(),
  assigneeId: z.string().min(1).optional(),
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().max(2000).optional(),
  priority: z.nativeEnum(TaskPriority).default(TaskPriority.MEDIUM),
  dueAt: z.string().datetime().optional(),
});

export const updateTaskStatusSchema = z.object({
  status: z.nativeEnum(TaskStatus),
  reviewNote: z.string().trim().max(300).optional(),
});

export const addTaskCommentSchema = z.object({
  body: z.string().trim().min(1).max(1000),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskStatusInput = z.infer<typeof updateTaskStatusSchema>;
export type AddTaskCommentInput = z.infer<typeof addTaskCommentSchema>;

export const createLeadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(20),
  source: z.string().trim().max(80).optional(),
  assignedToId: z.string().min(1).optional(),
});

export const logCallActivitySchema = z.object({
  leadId: z.string().min(1),
  outcome: z.enum(['NO_ANSWER', 'CALLBACK', 'INTERESTED', 'CONVERTED', 'NOT_INTERESTED']),
  durationSeconds: z.number().int().min(0).max(7200).default(0),
  notes: z.string().trim().max(500).optional(),
  nextFollowUpAt: z.string().datetime().optional(),
});

export const createCampaignSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  campaignName: z.string().trim().min(2).max(150),
  channel: z.enum(['SEO', 'SOCIAL', 'PAID_ADS', 'CONTENT', 'EMAIL']),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const createDeliverableSchema = z.object({
  campaignId: z.string().min(1),
  title: z.string().trim().min(2).max(160),
  deliverableType: z.enum(['SEO', 'SOCIAL', 'CONTENT', 'DESIGN', 'ADS']),
  status: z.enum(['PLANNED', 'IN_PROGRESS', 'REVIEW', 'PUBLISHED']).default('PLANNED'),
});

export const createItTicketSchema = z.object({
  projectId: z.string().min(1).optional(),
  title: z.string().trim().min(2).max(180),
  ticketType: z.enum(['BUG', 'SUPPORT', 'FEATURE']).default('BUG'),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
  description: z.string().trim().max(2000).optional(),
});

export const logDeploymentSchema = z.object({
  projectId: z.string().min(1).optional(),
  version: z.string().trim().min(1).max(60),
  environment: z.enum(['STAGING', 'PRODUCTION']),
  status: z.enum(['SUCCESS', 'FAILED', 'ROLLED_BACK']),
  commitSha: z.string().trim().max(64).optional(),
  notes: z.string().trim().max(400).optional(),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type LogCallActivityInput = z.infer<typeof logCallActivitySchema>;
export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type CreateDeliverableInput = z.infer<typeof createDeliverableSchema>;
export type CreateItTicketInput = z.infer<typeof createItTicketSchema>;
export type LogDeploymentInput = z.infer<typeof logDeploymentSchema>;

export const createKpiSchema = z.object({
  departmentId: z.string().min(1),
  name: z.string().trim().min(2).max(120),
  targetValue: z.number().positive(),
  unit: z.string().trim().min(1).max(40),
  weightagePercent: z.number().min(1).max(100),
});

export const createGoalSchema = z.object({
  employeeId: z.string().min(1),
  title: z.string().trim().min(2).max(180),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  progressPercent: z.number().int().min(0).max(100).default(0),
});

export const createPerformanceReviewSchema = z.object({
  employeeId: z.string().min(1),
  periodType: z.enum(['MONTHLY', 'QUARTERLY']),
  periodLabel: z.string().trim().min(2).max(40), // e.g. "2026-12" or "2026-Q4"
  score: z.number().min(0).max(100),
  feedback: z.string().trim().min(3).max(1500),
});

export function computeMonthlyPerformanceScore(params: {
  presentDays: number;
  lateDays: number;
  completedTasks: number;
  totalTasks: number;
}): number {
  const attendanceScore =
    params.presentDays === 0
      ? 0
      : Math.max(0, 100 - (params.lateDays / Math.max(1, params.presentDays)) * 40);
  const taskScore =
    params.totalTasks === 0 ? 100 : Math.min(100, (params.completedTasks / params.totalTasks) * 100);
  return Math.round(attendanceScore * 0.4 + taskScore * 0.6);
}

export type CreateKpiInput = z.infer<typeof createKpiSchema>;
export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type CreatePerformanceReviewInput = z.infer<typeof createPerformanceReviewSchema>;

export const upsertSalaryStructureSchema = z.object({
  employeeId: z.string().min(1),
  basicPay: z.number().min(0),
  hra: z.number().min(0).default(0),
  allowances: z.number().min(0).default(0),
  fixedDeductions: z.number().min(0).default(0),
  overtimeHourlyRate: z.number().min(0).default(0),
});

export const runPayrollSchema = z.object({
  year: z.number().int().min(2020).max(2100),
  month: z.number().int().min(1).max(12),
  bonusesByEmployeeId: z.record(z.string(), z.number().min(0)).optional(),
});

export function computePayslipAmounts(params: {
  basicPay: number;
  hra: number;
  allowances: number;
  fixedDeductions: number;
  overtimeHourlyRate: number;
  overtimeMinutes: number;
  workingDaysInMonth: number;
  unpaidAbsentDays: number;
  bonus?: number;
}) {
  const grossFixed = params.basicPay + params.hra + params.allowances;
  const perDayRate = params.workingDaysInMonth > 0 ? grossFixed / params.workingDaysInMonth : 0;
  const attendanceDeduction = Math.round(perDayRate * Math.max(0, params.unpaidAbsentDays) * 100) / 100;
  const overtimePay =
    Math.round((params.overtimeMinutes / 60) * params.overtimeHourlyRate * 100) / 100;
  const bonus = params.bonus ?? 0;
  const totalEarnings = Math.round((grossFixed + overtimePay + bonus) * 100) / 100;
  const totalDeductions = Math.round((params.fixedDeductions + attendanceDeduction) * 100) / 100;
  const netPay = Math.max(0, Math.round((totalEarnings - totalDeductions) * 100) / 100);

  return {
    grossFixed,
    overtimePay,
    bonus,
    attendanceDeduction,
    totalEarnings,
    totalDeductions,
    netPay,
  };
}

export type UpsertSalaryStructureInput = z.infer<typeof upsertSalaryStructureSchema>;
export type RunPayrollInput = z.infer<typeof runPayrollSchema>;

export const createAnnouncementSchema = z.object({
  title: z.string().trim().min(2).max(160),
  message: z.string().trim().min(5).max(2000),
  departmentId: z.string().min(1).optional(),
  branchId: z.string().min(1).optional(),
  sendPush: z.boolean().default(true),
  sendEmail: z.boolean().default(false),
});

export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;

export enum ReportType {
  ATTENDANCE = 'ATTENDANCE',
  WORKING_HOURS = 'WORKING_HOURS',
  LATE_ARRIVALS = 'LATE_ARRIVALS',
  LEAVE = 'LEAVE',
  OVERTIME = 'OVERTIME',
  TASKS = 'TASKS',
  PERFORMANCE = 'PERFORMANCE',
  PAYROLL = 'PAYROLL',
}

export const reportQuerySchema = z.object({
  type: z.nativeEnum(ReportType).default(ReportType.ATTENDANCE),
  format: z.enum(['json', 'xlsx', 'pdf']).default('json'),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  departmentId: z.string().optional(),
});

export type ReportQueryInput = z.infer<typeof reportQuerySchema>;

export const checkInSchema = z.object({
  deviceId: z.string().trim().min(2).max(128).optional(),
  notes: z.string().trim().max(250).optional(),
});

export const checkOutSchema = z.object({
  notes: z.string().trim().max(250).optional(),
});

export function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/**
 * Computes late minutes relative to shift start + grace period in UTC/local minutes-of-day.
 */
export function computeLateMinutes(
  checkInMinutesOfDay: number,
  shiftStartHHMM: string,
  graceMinutes: number,
): number {
  const startMins = parseTimeToMinutes(shiftStartHHMM);
  const diff = checkInMinutesOfDay - startMins;
  return diff > graceMinutes ? diff : 0;
}

/**
 * Computes net work minutes, early leave minutes, and overtime minutes on check-out.
 */
export function computeCheckoutMetrics(params: {
  checkInAt: Date;
  checkOutAt: Date;
  totalBreakMinutes: number;
  shiftEndHHMM?: string;
  checkOutMinutesOfDay?: number;
  overtimeAfterMinutes?: number;
}) {
  const grossMinutes = Math.max(
    0,
    Math.round((params.checkOutAt.getTime() - params.checkInAt.getTime()) / 60000),
  );
  const totalWorkMinutes = Math.max(0, grossMinutes - Math.max(0, params.totalBreakMinutes));

  let earlyLeaveMinutes = 0;
  if (params.shiftEndHHMM && params.checkOutMinutesOfDay !== undefined) {
    const endMins = parseTimeToMinutes(params.shiftEndHHMM);
    if (params.checkOutMinutesOfDay < endMins) {
      earlyLeaveMinutes = endMins - params.checkOutMinutesOfDay;
    }
  }

  const otThreshold = params.overtimeAfterMinutes ?? 480;
  const overtimeMinutes = totalWorkMinutes > otThreshold ? totalWorkMinutes - otThreshold : 0;

  return {
    grossMinutes,
    totalWorkMinutes,
    earlyLeaveMinutes,
    overtimeMinutes,
  };
}

export * from './ip.js';

export const JAPALI_THEME = {
  background: '#FCF8F2',
  surface: '#FFFFFF',
  primary: '#9E0B0F',
  primaryDark: '#7A070A',
  primaryLight: '#C2181B',
  saffron: '#FFFFFF',
  gold: '#E5A922',
  textPrimary: '#2A1210',
  textMuted: '#6E5A58',
  border: '#EBDCCF',
} as const;

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    code: string;
    details?: unknown;
  };
}

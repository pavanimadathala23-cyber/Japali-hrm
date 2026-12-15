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

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    code: string;
    details?: unknown;
  };
}

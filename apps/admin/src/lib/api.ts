import type { ApiResponse, LoginInput, PasswordResetInput } from '@hrms/shared';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

let accessTokenMemory: string | null = null;

export function setAccessToken(token: string | null) {
  accessTokenMemory = token;
}

export function getAccessToken(): string | null {
  return accessTokenMemory;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (accessTokenMemory) {
    headers.set('Authorization', `Bearer ${accessTokenMemory}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });
  return (await res.json()) as ApiResponse<T>;
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    role: string;
    employee: {
      employeeCode: string;
      firstName: string;
      lastName: string;
      designation: string;
    } | null;
  };
}

export async function loginAdmin(payload: LoginInput) {
  return apiRequest<LoginResult>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function requestOtp(identifier: string) {
  return apiRequest('/api/v1/auth/otp/request', {
    method: 'POST',
    body: JSON.stringify({ identifier, purpose: 'PASSWORD_RESET' }),
  });
}

export async function resetPassword(payload: PasswordResetInput) {
  return apiRequest('/api/v1/auth/password/reset', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

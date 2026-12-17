import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { ApiResponse, LoginInput } from '@hrms/shared';

const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';
const ACCESS_KEY = 'hrms_access_token';
const REFRESH_KEY = 'hrms_refresh_token';

export async function saveTokens(accessToken: string, refreshToken: string) {
  await SecureStore.setItemAsync(ACCESS_KEY, accessToken);
  await SecureStore.setItemAsync(REFRESH_KEY, refreshToken);
}

export async function clearTokens() {
  await SecureStore.deleteItemAsync(ACCESS_KEY);
  await SecureStore.deleteItemAsync(REFRESH_KEY);
}

export async function loginMobile(
  identifier: string,
  password: string,
  deviceId: string,
): Promise<ApiResponse<{ accessToken: string; refreshToken: string; user: unknown }>> {
  const payload: LoginInput = {
    identifier,
    password,
    deviceId,
    platform: Platform.OS === 'ios' ? 'ios' : 'android',
  };

  const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return (await res.json()) as ApiResponse<{ accessToken: string; refreshToken: string; user: unknown }>;
}

import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiResponse, AuthData, AuthTokens, User } from '@/types';

const tokenStore = Platform.OS === 'web'
  ? {
      set: (key: string, value: string) => AsyncStorage.setItem(key, value),
      get: (key: string) => AsyncStorage.getItem(key),
      remove: (key: string) => AsyncStorage.removeItem(key),
    }
  : {
      set: (key: string, value: string) => SecureStore.setItemAsync(key, value),
      get: (key: string) => SecureStore.getItemAsync(key),
      remove: (key: string) => SecureStore.deleteItemAsync(key),
    };

const BASE_URL =
  Platform.OS === 'web'
    ? 'http://localhost:8000'
    : (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000');
const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

// ─── HTTP client ──────────────────────────────────────────────────────────────

async function request<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const { headers: extraHeaders, ...restOptions } = options ?? {};
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
      ...extraHeaders,
    },
  });
  const json = await res.json().catch(() => ({
    message: 'Network error',
    code: 'ERR-500',
    data: null,
  }));
  if (!res.ok) throw new Error(json.message ?? 'Unknown error');
  // Handle both { message, code, data } envelope and direct response
  return ('data' in json && json.data !== null ? json.data : json) as T;
}

// ─── Auth endpoints ───────────────────────────────────────────────────────────

export interface SignupPayload {
  name: string;
  username: string;
  email: string;
  password: string;
  class: 9 | 10;
  school_name: string;
  city: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export async function signup(payload: SignupPayload): Promise<AuthData> {
  const raw = await request<Record<string, unknown>>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return {
    user: raw.user as AuthData['user'],
    access_token: (raw.access_token ?? raw.accessToken ?? raw.token ?? '') as string,
    refresh_token: (raw.refresh_token ?? raw.refreshToken ?? '') as string,
    profile_complete: (raw.profile_complete ?? raw.profileComplete) as boolean | undefined,
  };
}

export async function login(payload: LoginPayload): Promise<AuthData> {
  const raw = await request<Record<string, unknown>>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return {
    user: raw.user as AuthData['user'],
    access_token: (raw.access_token ?? raw.accessToken ?? raw.token ?? '') as string,
    refresh_token: (raw.refresh_token ?? raw.refreshToken ?? '') as string,
    profile_complete: (raw.profile_complete ?? raw.profileComplete) as boolean | undefined,
  };
}

export async function googleAuth(idToken: string): Promise<AuthData> {
  return request<AuthData>('/auth/google', {
    method: 'POST',
    body: JSON.stringify({ id_token: idToken }),
  });
}

export async function refreshTokens(refreshToken: string): Promise<AuthTokens> {
  return request<AuthTokens>('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
}

export async function logout(accessToken: string, refreshToken: string): Promise<void> {
  await request('/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
}

export async function getMe(accessToken: string): Promise<User> {
  return request<User>('/auth/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function verifyOtp(email: string, otp: string): Promise<AuthData> {
  const raw = await request<Record<string, unknown>>('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ email, otp }),
  });
  return {
    user: raw.user as AuthData['user'],
    access_token: (raw.access_token ?? raw.accessToken ?? '') as string,
    refresh_token: (raw.refresh_token ?? raw.refreshToken ?? '') as string,
    profile_complete: (raw.profile_complete ?? raw.profileComplete) as boolean | undefined,
  };
}

export async function resendOtp(email: string): Promise<void> {
  await request('/auth/resend-otp', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function forgotPassword(email: string): Promise<void> {
  await request('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(token: string, password: string): Promise<void> {
  await request('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, password }),
  });
}

export async function checkUsername(username: string): Promise<boolean> {
  const data = await request<{ available: boolean }>(
    `/auth/check-username?username=${encodeURIComponent(username)}`,
  );
  return data.available;
}

export interface UpdateProfilePayload {
  name?: string;
  username?: string;
  class?: 9 | 10;
  school_name?: string;
  city?: string;
}

export async function updateProfile(
  accessToken: string,
  payload: UpdateProfilePayload,
): Promise<User> {
  return request<User>('/profile/me', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(payload),
  });
}

export interface CompleteProfilePayload {
  username: string;
  class: 9 | 10;
  school_name: string;
  city: string;
}

export async function completeProfile(
  accessToken: string,
  payload: CompleteProfilePayload,
): Promise<User> {
  return request<User>('/profile/complete', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(payload),
  });
}

// ─── Token storage ────────────────────────────────────────────────────────────

export const saveTokens = (access: string, refresh: string) =>
  Promise.all([
    tokenStore.set(ACCESS_TOKEN_KEY, access),
    tokenStore.set(REFRESH_TOKEN_KEY, refresh),
  ]);

export const loadTokens = () =>
  Promise.all([
    tokenStore.get(ACCESS_TOKEN_KEY),
    tokenStore.get(REFRESH_TOKEN_KEY),
  ]);

export const deleteTokens = () =>
  Promise.all([
    tokenStore.remove(ACCESS_TOKEN_KEY),
    tokenStore.remove(REFRESH_TOKEN_KEY),
  ]);

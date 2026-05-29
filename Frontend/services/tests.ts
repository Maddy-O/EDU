import { Platform } from 'react-native';
import {
  MockBlueprintSummary,
  MockPaperStartResponse,
  MockResultResponse,
  MockSubmitAnswer,
  MockSubmitResponse,
} from '@/types';

const BASE_URL =
  Platform.OS === 'web'
    ? 'http://localhost:8000'
    : (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000');

async function request<T>(
  endpoint: string,
  init: RequestInit,
  accessToken: string,
): Promise<T> {
  const headers: Record<string, string> = {
    'ngrok-skip-browser-warning': 'true',
    ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    Authorization: `Bearer ${accessToken}`,
    ...(init.headers as Record<string, string> | undefined),
  };
  const res = await fetch(`${BASE_URL}${endpoint}`, { ...init, headers });
  const json = await res
    .json()
    .catch(() => ({ message: 'Network error', code: 'ERR-500', data: null }));
  if (!res.ok) {
    console.warn(`[tests] ${res.status} ${endpoint}`, json);
    throw new Error(json.message ?? `Request failed (${res.status})`);
  }
  const unwrapped =
    json && typeof json === 'object' && 'data' in json && json.data !== null
      ? json.data
      : json;
  return unwrapped as T;
}

const get = <T,>(endpoint: string, accessToken: string) =>
  request<T>(endpoint, { method: 'GET' }, accessToken);

const post = <T,>(endpoint: string, accessToken: string, body: unknown) =>
  request<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }, accessToken);

// ─── Mock test endpoints ─────────────────────────────────────────────────────

export async function listMockBlueprints(
  accessToken: string,
): Promise<MockBlueprintSummary[]> {
  const payload = await get<unknown>('/tests/blueprints', accessToken);
  if (Array.isArray(payload)) return payload as MockBlueprintSummary[];
  // Defensive: server might re-wrap, accept both envelopes
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const arr = obj.blueprints ?? obj.items ?? obj.data;
    if (Array.isArray(arr)) return arr as MockBlueprintSummary[];
  }
  return [];
}

export function startMockPaper(
  accessToken: string,
  blueprintId: string,
): Promise<MockPaperStartResponse> {
  return post<MockPaperStartResponse>('/tests', accessToken, {
    blueprint_id: blueprintId,
  });
}

export function submitMockPaper(
  accessToken: string,
  testId: string,
  answers: MockSubmitAnswer[],
): Promise<MockSubmitResponse> {
  return post<MockSubmitResponse>(`/tests/${testId}/submit`, accessToken, {
    answers,
  });
}

export function getMockResult(
  accessToken: string,
  testId: string,
): Promise<MockResultResponse> {
  return get<MockResultResponse>(`/tests/${testId}`, accessToken);
}

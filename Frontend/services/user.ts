import { Platform } from 'react-native';
import { UserStats } from '@/types';

const BASE_URL =
  Platform.OS === 'web'
    ? 'http://localhost:8000'
    : (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000');

async function request<T>(
  endpoint: string,
  init: RequestInit,
  accessToken: string,
): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...init,
    headers: {
      'ngrok-skip-browser-warning': 'true',
      Authorization: `Bearer ${accessToken}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers as Record<string, string> | undefined),
    },
  });
  const json = await res.json().catch(() => ({
    message: 'Network error',
    code: 'ERR-500',
    data: null,
  }));
  if (!res.ok) {
    throw new Error(json.message ?? `Request failed (${res.status})`);
  }
  const unwrapped =
    json && typeof json === 'object' && 'data' in json && json.data !== null
      ? json.data
      : json;
  return unwrapped as T;
}

// Defensive shape coercion — tolerant of an empty server (e.g. first-time
// user with no sessions or partially populated stats).
function normalizeStats(raw: unknown): UserStats {
  const o =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const subj = Array.isArray(o.subject_breakdown)
    ? (o.subject_breakdown as Record<string, unknown>[])
    : [];
  const recent = Array.isArray(o.recent_sessions)
    ? (o.recent_sessions as Record<string, unknown>[])
    : [];
  return {
    rank: typeof o.rank === 'number' ? o.rank : 0,
    streak: typeof o.streak === 'number' ? o.streak : 0,
    questions_today:
      typeof o.questions_today === 'number' ? o.questions_today : 0,
    accuracy_overall:
      typeof o.accuracy_overall === 'number' ? o.accuracy_overall : 0,
    total_questions_answered:
      typeof o.total_questions_answered === 'number'
        ? o.total_questions_answered
        : 0,
    topics_completed:
      typeof o.topics_completed === 'number' ? o.topics_completed : 0,
    subject_breakdown: subj.map((s) => ({
      subject: String(s.subject ?? ''),
      answered: typeof s.answered === 'number' ? s.answered : 0,
      correct: typeof s.correct === 'number' ? s.correct : 0,
      accuracy: typeof s.accuracy === 'number' ? s.accuracy : 0,
    })),
    recent_sessions: recent.map((s) => ({
      id: String(s.id ?? ''),
      topic_id: String(s.topic_id ?? ''),
      topic_name: String(s.topic_name ?? s.topic_id ?? ''),
      chapter: s.chapter == null ? null : String(s.chapter),
      subject: s.subject == null ? null : String(s.subject),
      mode: (s.mode as UserStats['recent_sessions'][number]['mode']) ?? 'foundation',
      score: typeof s.score === 'number' ? s.score : 0,
      total: typeof s.total === 'number' ? s.total : 0,
      accuracy: typeof s.accuracy === 'number' ? s.accuracy : 0,
      completed_at: String(s.completed_at ?? ''),
    })),
  };
}

export async function getUserStats(accessToken: string): Promise<UserStats> {
  const payload = await request<unknown>('/user/stats', { method: 'GET' }, accessToken);
  return normalizeStats(payload);
}

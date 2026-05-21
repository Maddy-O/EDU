import { Chapter, Topic, Question, PracticeMode, PaginatedQuestions, SubmitPracticePayload } from '@/types';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';

async function get<T>(endpoint: string, accessToken: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'ngrok-skip-browser-warning': 'true',
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const json = await res.json().catch(() => ({ message: 'Network error', code: 'ERR-500', data: null }));
  if (!res.ok) throw new Error(json.message ?? 'Unknown error');
  return ('data' in json && json.data !== null ? json.data : json) as T;
}

async function post<T>(endpoint: string, accessToken: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({ message: 'Network error', code: 'ERR-500', data: null }));
  if (!res.ok) throw new Error(json.message ?? 'Unknown error');
  return ('data' in json && json.data !== null ? json.data : json) as T;
}

// ─── New practice endpoints ───────────────────────────────────────────────────

export function getChapters(accessToken: string, subject: string): Promise<Chapter[]> {
  return get<Chapter[]>(`/practice/chapters?subject=${subject}`, accessToken);
}

export function getTopicsInChapter(
  accessToken: string,
  subject: string,
  chapter: string,
): Promise<Topic[]> {
  return get<Topic[]>(
    `/practice/topics?subject=${subject}&chapter=${encodeURIComponent(chapter)}`,
    accessToken,
  );
}

export async function getQuestions(
  accessToken: string,
  topicId: string,
  mode: PracticeMode,
  page = 1,
  pageSize = 50,
): Promise<Question[]> {
  const data = await get<PaginatedQuestions>(
    `/practice/questions?topic_id=${topicId}&mode=${mode}&page=${page}&page_size=${pageSize}`,
    accessToken,
  );
  // Normalise: backend returns { questions, pagination } — we extract questions
  return Array.isArray(data) ? data : (data.questions ?? []);
}

export function submitPractice(
  accessToken: string,
  payload: SubmitPracticePayload,
): Promise<unknown> {
  return post<unknown>('/practice/submit', accessToken, payload);
}

// ─── Legacy endpoints (kept for reference, not used in UI) ───────────────────

export function getLegacyTopics(accessToken: string, cls: 9 | 10): Promise<Topic[]> {
  return get<Topic[]>(`/topics?class=${cls}`, accessToken);
}

import { Platform } from 'react-native';
import {
  Chapter,
  Topic,
  Question,
  PracticeMode,
  SubmitPracticePayload,
  SubmitPracticeResult,
  SetsState,
} from '@/types';

const BASE_URL =
  Platform.OS === 'web'
    ? 'http://localhost:8000'
    : (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000');

// ─── Debug ───────────────────────────────────────────────────────────────────
// Keyed snapshot of the last raw payload per endpoint, so screens can render
// a debug panel when something looks empty.
const debugPayloads: Record<string, unknown> = {};
export function getLastRawPayload(key: string): unknown {
  return debugPayloads[key];
}

async function request<T>(endpoint: string, init: RequestInit, accessToken?: string): Promise<T> {
  const headers: Record<string, string> = {
    'ngrok-skip-browser-warning': 'true',
    ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...(init.headers as Record<string, string> | undefined),
  };
  const res = await fetch(`${BASE_URL}${endpoint}`, { ...init, headers });
  const json = await res.json().catch(() => ({
    message: 'Network error',
    code: 'ERR-500',
    data: null,
  }));
  if (!res.ok) {
    console.warn(`[practice] ${res.status} ${endpoint}`, json);
    throw new Error(json.message ?? `Request failed (${res.status})`);
  }
  // Envelope { message, code, data } — unwrap if present and non-null
  const unwrapped = json && typeof json === 'object' && 'data' in json && json.data !== null
    ? json.data
    : json;
  return unwrapped as T;
}

const get = <T>(endpoint: string, accessToken: string) =>
  request<T>(endpoint, { method: 'GET' }, accessToken);

const post = <T>(endpoint: string, accessToken: string, body: unknown) =>
  request<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }, accessToken);

// ─── List-shape coercion ──────────────────────────────────────────────────────
// Tolerant of many backend shapes:
//   [...]                                          → array
//   { <key>: [...] }                               → nested under domain key
//   { items / data / results / rows: [...] }       → generic envelopes
//   { items: [...], pagination: {...} }            → paginated envelope
function pickArray(payload: unknown, key: string): unknown[] | null {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const candidate = obj[key] ?? obj.items ?? obj.data ?? obj.results ?? obj.rows;
    if (Array.isArray(candidate)) return candidate;
  }
  return null;
}

function asList<T>(payload: unknown, key: string): T[] {
  return (pickArray(payload, key) ?? []) as T[];
}

// ─── Practice endpoints ──────────────────────────────────────────────────────

export async function getChapters(
  accessToken: string,
  subject: string,
  cls?: 9 | 10,
): Promise<Chapter[]> {
  const clsParam = cls ? `&class=${cls}` : '';
  const payload = await get<unknown>(`/practice/chapters?subject=${subject}${clsParam}`, accessToken);
  debugPayloads[`chapters:${subject}:${cls ?? 'any'}`] = payload;
  const raw = pickArray(payload, 'chapters') ?? [];
  if (raw.length === 0) {
    console.warn('[practice] getChapters: empty list — raw payload:', JSON.stringify(payload));
  }
  // Chapters may come as ["Real Numbers", ...] or [{ name: ..., topic_count?: ... }]
  return raw.map((item): Chapter => {
    if (typeof item === 'string') return { name: item };
    if (item && typeof item === 'object') {
      const o = item as Record<string, unknown>;
      const name = (o.name ?? o.chapter ?? o.title ?? o.label) as string | undefined;
      if (name) {
        return {
          name,
          topic_count:
            typeof o.topic_count === 'number'
              ? o.topic_count
              : typeof o.topicCount === 'number'
                ? (o.topicCount as number)
                : undefined,
        };
      }
    }
    return { name: String(item ?? '') };
  }).filter((c) => c.name);
}

export async function getTopicsInChapter(
  accessToken: string,
  subject: string,
  chapter: string,
  cls?: 9 | 10,
): Promise<Topic[]> {
  const clsParam = cls ? `&class=${cls}` : '';
  const payload = await get<unknown>(
    `/practice/topics?subject=${subject}&chapter=${encodeURIComponent(chapter)}${clsParam}`,
    accessToken,
  );
  debugPayloads[`topics:${subject}:${chapter}:${cls ?? 'any'}`] = payload;
  const raw = pickArray(payload, 'topics') ?? [];
  if (raw.length === 0) {
    console.warn('[practice] getTopicsInChapter: empty list — raw payload:', JSON.stringify(payload));
  }
  return raw.map((item): Topic | null => {
    if (!item || typeof item !== 'object') return null;
    const o = item as Record<string, unknown>;
    const id = (o.id ?? o._id ?? o.topic_id ?? o.topicId) as string | undefined;
    const name = (o.name ?? o.topic ?? o.title ?? o.label) as string | undefined;
    if (!id || !name) return null;
    return {
      id,
      name,
      subject: o.subject as string | undefined,
      chapter: o.chapter as string | undefined,
      question_count:
        typeof o.question_count === 'number'
          ? o.question_count
          : typeof o.questionCount === 'number'
            ? (o.questionCount as number)
            : undefined,
    };
  }).filter((t): t is Topic => t !== null);
}

export async function getQuestions(
  accessToken: string,
  topicId: string,
  mode: PracticeMode,
  setIndex?: number,
): Promise<Question[]> {
  const url = setIndex
    ? `/practice/questions?topic_id=${topicId}&mode=${mode}&set_index=${setIndex}`
    : `/practice/questions?topic_id=${topicId}&mode=${mode}&page=1&page_size=50`;
  const payload = await get<unknown>(url, accessToken);
  debugPayloads[`questions:${topicId}:${mode}:${setIndex ?? 'all'}`] = payload;
  const raw = pickArray(payload, 'questions') ?? [];
  if (raw.length === 0) {
    console.warn('[practice] getQuestions: empty list — raw payload:', JSON.stringify(payload));
  }
  return raw.map(normalizeQuestion).filter((q): q is Question => q !== null);
}

export async function getSets(
  accessToken: string,
  topicId: string,
  mode: PracticeMode,
): Promise<SetsState> {
  const payload = await get<unknown>(
    `/practice/sets?topic_id=${topicId}&mode=${mode}`,
    accessToken,
  );
  debugPayloads[`sets:${topicId}:${mode}`] = payload;
  // Server returns { topic_id, mode, set_size, total_sets, sets_completed, current_set }
  const o = (payload && typeof payload === 'object') ? (payload as Record<string, unknown>) : {};
  return {
    topic_id: String(o.topic_id ?? topicId),
    mode: (o.mode as PracticeMode) ?? mode,
    set_size: typeof o.set_size === 'number' ? o.set_size : 5,
    unlock_threshold_pct:
      typeof o.unlock_threshold_pct === 'number' ? o.unlock_threshold_pct : 80,
    total_sets: typeof o.total_sets === 'number' ? o.total_sets : 0,
    sets_completed: typeof o.sets_completed === 'number' ? o.sets_completed : 0,
    current_set: typeof o.current_set === 'number' ? o.current_set : null,
  };
}

function normalizeOption(raw: unknown, fallbackIndex: number): { id: string; text: string } | null {
  if (typeof raw === 'string') return { id: String(fallbackIndex), text: raw };
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;

  // Backend canonical shape: { label: "A", value: "actual option text" }
  // — label is the letter identifier (A/B/C/D), value is the displayed text.
  if (
    typeof o.label === 'string' &&
    typeof o.value === 'string' &&
    o.id == null && o._id == null && o.option_id == null && o.optionId == null &&
    o.text == null && o.content == null
  ) {
    return { id: o.label, text: o.value };
  }

  const id = (o.id ?? o._id ?? o.option_id ?? o.optionId ?? o.label ?? o.key ?? String(fallbackIndex)) as string;
  const text = (o.text ?? o.content ?? o.option ?? o.value) as string | undefined;
  if (!text) return null;
  return { id: String(id), text };
}

function normalizeQuestion(raw: unknown): Question | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const id = (o.id ?? o._id ?? o.question_id ?? o.questionId) as string | undefined;
  const text = (o.text ?? o.question ?? o.question_text ?? o.questionText ?? o.stem ??
    o.statement ?? o.title) as string | undefined;
  const rawOptions = (o.options ?? o.choices ?? o.answers ?? o.alternatives) as unknown;
  const optionsArr = Array.isArray(rawOptions) ? rawOptions : [];
  const options = optionsArr
    .map((op, i) => normalizeOption(op, i))
    .filter((op): op is { id: string; text: string } => op !== null);

  let correctId =
    (o.correct_option_id ?? o.correctOptionId ?? o.correct_id ?? o.correctId ??
      o.correct_label ?? o.correctLabel ?? o.answer ?? o.correct ?? o.correct_answer ??
      o.correctAnswer) as unknown;

  // If `correct` is the index, map it to option id; if it's a string, match by
  // option id first (e.g. "C" → option with id "C"), then by text.
  if (typeof correctId === 'number') {
    correctId = options[correctId]?.id;
  } else if (typeof correctId === 'string') {
    const byId = options.find((op) => op.id === correctId);
    if (byId) {
      correctId = byId.id;
    } else {
      const byText = options.find((op) => op.text === correctId);
      if (byText) correctId = byText.id;
    }
  }

  if (!id || !text || options.length === 0 || !correctId) {
    return null;
  }

  return {
    id: String(id),
    text,
    options,
    correct_option_id: String(correctId),
    explanation:
      (o.explanation ?? o.solution ?? o.rationale ?? o.reason) as string | undefined,
    difficulty:
      typeof o.difficulty === 'number'
        ? (o.difficulty as number)
        : typeof o.level === 'number'
          ? (o.level as number)
          : undefined,
  };
}

export function submitPractice(
  accessToken: string,
  payload: SubmitPracticePayload,
): Promise<SubmitPracticeResult> {
  return post<SubmitPracticeResult>('/practice/submit', accessToken, payload);
}

// ─── Legacy endpoints (kept for reference, not used in UI) ───────────────────

export function getLegacyTopics(accessToken: string, cls: 9 | 10): Promise<Topic[]> {
  return get<Topic[]>(`/topics?class=${cls}`, accessToken);
}

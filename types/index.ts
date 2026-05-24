export type Plan = 'free' | 'pro';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  class: 9 | 10;
  school_name: string;
  city: string;
  plan: Plan;
  avatar_url: string | null;
  created_at: string;
}

export interface ApiResponse<T = null> {
  message: string;
  code: string;
  data: T;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export interface AuthData {
  user: User;
  access_token: string;
  refresh_token: string;
  profile_complete?: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
}

// ─── Practice ─────────────────────────────────────────────────────────────────

// ─── Leaderboard ──────────────────────────────────────────────────────────────

export type LeaderboardFilter = 'national' | 'city' | 'school';

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  name: string;
  username: string;
  avatar_url: string | null;
  school_name: string;
  city: string;
  score: number;
  accuracy: number;
}

// ─── Practice ─────────────────────────────────────────────────────────────────

export type PracticeMode = 'foundation' | 'competitive';

export interface Subject {
  key: string;
  label: string;
}

export interface Chapter {
  name: string;
  topic_count?: number;
}

export interface Topic {
  id: string;
  name: string;
  subject?: string;
  chapter?: string;
  class?: 9 | 10;
  question_count?: number;
}

export interface QuestionOption {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  text: string;
  options: QuestionOption[];
  correct_option_id: string;
  explanation?: string;
  difficulty?: number;
}

export interface PaginatedQuestions {
  questions: Question[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
  };
}

export interface SubmitAnswer {
  question_id: string;
  selected_option_id: string;
}

export interface SubmitPracticePayload {
  topic_id: string;
  mode: PracticeMode;
  answers: SubmitAnswer[];
  set_index?: number;
}

export interface SetsState {
  topic_id: string;
  mode: PracticeMode;
  set_size: number;
  unlock_threshold_pct: number;
  total_sets: number;
  sets_completed: number;
  current_set: number | null;
}

export interface SubmitPracticeResult {
  score: number;
  total: number;
  accuracy: number;
  rank_change: number;
  new_rank: number;
  streak: number;
  set_index?: number;
  sets_completed?: number;
  set_unlocked?: boolean;
  unlock_threshold_pct?: number;
}

export interface UserStatsSubject {
  subject: string;
  answered: number;
  correct: number;
  accuracy: number;
}

export interface UserStatsRecentSession {
  id: string;
  topic_id: string;
  topic_name: string;
  chapter: string | null;
  subject: string | null;
  mode: PracticeMode;
  score: number;
  total: number;
  accuracy: number;
  completed_at: string;
}

export interface UserStats {
  rank: number;
  streak: number;
  questions_today: number;
  accuracy_overall: number;
  total_questions_answered: number;
  topics_completed: number;
  subject_breakdown: UserStatsSubject[];
  recent_sessions: UserStatsRecentSession[];
}

// ─── Mock tests ──────────────────────────────────────────────────────────────

export interface MockBlueprintSummary {
  id: string;
  name: string;
  exam_pattern: string;
  class_level: number;
  subject_label: string;
  total_questions: number;
  total_marks: number;
  duration_minutes: number;
}

export interface MockMarking {
  correct: number;
  wrong: number;
  skipped: number;
  negative: boolean;
}

export interface MockQuestionOption {
  label: string;
  value: string;
}

export interface MockPaperQuestion {
  q_no: number;
  template_id: string;
  unit: string;
  difficulty?: number;
  statement: string;
  options: MockQuestionOption[];
}

export interface MockBlueprintCount {
  unit: string;
  count: number;
}

export interface MockPaperStartResponse {
  test_id: string;
  blueprint_id?: string;
  blueprint_name?: string;
  exam_pattern?: string;
  subject: string;
  class_level: number;
  total_questions: number;
  total_marks?: number;
  duration_minutes?: number;
  marking?: MockMarking;
  instructions?: string[];
  status: string;
  blueprint: MockBlueprintCount[];
  questions: MockPaperQuestion[];
}

export type MockAnswerLabel = 'A' | 'B' | 'C' | 'D';

export interface MockSubmitAnswer {
  template_id: string;
  selected_label: MockAnswerLabel;
}

export interface MockSubmitResponse {
  test_id: string;
  status: string;
  score: number;
  total: number;
  percent: number;
  by_unit: { unit: string; attempted: number; correct: number }[];
}

export interface MockResultQuestion {
  q_no: number;
  template_id: string;
  unit: string;
  statement: string;
  options: MockQuestionOption[];
  your_label: string | null;
  correct_label: string;
  is_correct: boolean;
  solution: string;
}

export interface MockResultResponse {
  test_id: string;
  status: string;
  score: number;
  total: number;
  percent: number;
  by_unit: { unit: string; attempted: number; correct: number }[];
  questions: MockResultQuestion[];
}

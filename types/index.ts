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
}

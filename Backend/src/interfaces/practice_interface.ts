import { LeaderboardFilter, PracticeMode } from '@src/constants'
import { IQuestion } from './question_interface'
import { ITopic } from './topic_interface'

export interface IPracticeAnswer {
  question_id: string
  selected_option_id: string
}

export interface IPracticeSubmitBody {
  topic_id: string
  mode: PracticeMode
  answers: IPracticeAnswer[]
  set_index?: number
}

export interface IPracticeSessionRow {
  id: string
  user_id: string
  topic_id: string
  mode: PracticeMode
  score: number
  total: number
  completed_at: string
}

export interface IPracticeSubmitResult {
  score: number
  total: number
  accuracy: number
  rank_change: number
  new_rank: number
  streak: number
}

export interface IUserStatsSubject {
  subject: string
  answered: number
  correct: number
  accuracy: number
}

export interface IUserStatsRecentSession {
  id: string
  topic_id: string
  topic_name: string
  chapter: string | null
  subject: string | null
  mode: PracticeMode
  score: number
  total: number
  accuracy: number
  completed_at: string
}

export interface IUserStats {
  rank: number
  streak: number
  questions_today: number
  accuracy_overall: number
  total_questions_answered: number
  topics_completed: number
  subject_breakdown: IUserStatsSubject[]
  recent_sessions: IUserStatsRecentSession[]
}

export interface ILeaderboardQuery {
  class: number
  filter: LeaderboardFilter
  page: number
  limit: number
}

export interface ILeaderboardEntry {
  rank: number
  user_id: string
  name: string
  username: string
  school_name: string | null
  city: string | null
  score: number
  accuracy: number
}

export interface ILeaderboardMyRank {
  rank: number
  score: number
  accuracy: number
}

export interface ILeaderboardResponse {
  entries: ILeaderboardEntry[]
  my_rank: ILeaderboardMyRank
  total: number
}

export interface IPracticeChaptersQuery {
  subject: string
}

export interface IPracticeTopicsQuery {
  subject: string
  chapter: string
}

export interface IPracticeQuestionsQuery {
  topic_id: string
  page: number
  page_size: number
  mode: PracticeMode
  set_index?: number
}

export interface IPracticeProgressRow {
  user_id: string
  topic_id: string
  mode: PracticeMode
  sets_completed: number
  updated_at: string
}

export interface IPracticeSetsQuery {
  topic_id: string
  mode: PracticeMode
}

export interface IPracticeSetsResult {
  topic_id: string
  mode: PracticeMode
  set_size: number
  unlock_threshold_pct: number
  total_sets: number
  sets_completed: number
  current_set: number | null
}

export interface IChapterSummary {
  chapter: string
  topic_count: number
  template_count: number
}

export interface IPagination {
  page: number
  page_size: number
  total: number
  total_pages: number
  has_next: boolean
  has_prev: boolean
}

export interface IPaginatedQuestions {
  pagination: IPagination
  questions: IQuestion[]
}

export interface IChapterList {
  class_level: number
  subject: string
  chapters: IChapterSummary[]
}

export interface ITopicListByChapter {
  class_level: number
  subject: string
  chapter: string
  topics: ITopic[]
}

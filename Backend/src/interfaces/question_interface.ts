import { DifficultyBucket, PracticeMode } from '@src/constants'

export interface IQuestionListQuery {
  topic_id: string
  limit: number
  difficulty?: DifficultyBucket
  mode: PracticeMode
}

export interface IQuestionOption {
  label: string // 'A' | 'B' | 'C' | 'D'
  value: string
}

// One practice question as served to the mobile app. NOTE: for the current
// no-auth practice slice the correct answer + solution are included so the
// app can give instant feedback client-side. When the attempts/submit slice
// lands, a leaner "no-answer" variant can be split out from this shape.
export interface IQuestion {
  id: string
  topic_id: string
  difficulty: number // raw 1..5
  bucket: DifficultyBucket // student-facing EASY | MEDIUM | HARD
  statement: string
  options: IQuestionOption[]
  correct_label: string
  solution: string
  explanations: Record<string, string> // per-label explanation, may be empty
}

// Raw shape of templates.spec_json for a verified static question.
export interface IStaticSpec {
  type?: string
  statement?: string
  options?: { value: string; is_correct?: boolean; explanation?: string }[]
  solution?: string
  _verified_v1?: boolean
}

export interface ISubmitAttemptBody {
  template_id: string
  selected_label: string // 'A' | 'B' | 'C' | 'D'
  time_taken_s?: number
  session_id?: string
}

export interface IAttemptResult {
  attempt_id: string
  is_correct: boolean
  your_label: string
  correct_label: string
  your_explanation: string
  correct_explanation: string
  solution: string
}

export interface ITopicProgress {
  topic_id: string
  chapter: string
  name: string
  attempted: number
  correct: number
  accuracy: number // percent, 0-100
}

export interface IProgress {
  total_attempted: number
  total_correct: number
  accuracy: number // percent
  current_streak: number // consecutive correct from most recent
  best_streak: number
  by_topic: ITopicProgress[]
}

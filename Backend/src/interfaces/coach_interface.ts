export interface ICoachBody {
  template_id: string
  selected_label?: string // student's chosen option, if any
}

export interface ICoachResponse {
  topic_id: string
  hint: string // a nudge, not the full answer
  method: string // the concept/approach to use
  worked_solution: string // full step-by-step (verified)
  correct_label: string
  why_your_choice_wrong: string // populated only if a wrong label given
  source: 'verified' | 'ai-enriched'
}

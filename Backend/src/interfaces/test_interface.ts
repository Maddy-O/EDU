export interface IStartTestBody {
  subject: string // 'math' | 'science'
  class_level: number // 9 | 10
  num_questions: number
  blueprint_id?: string // optional: load data/mock_blueprints/<id>.json
}

export interface IBlueprintSection {
  name: string
  count: number
  marks_per_q?: number
  filters: { class_level?: number; subject?: string; branch?: string }
  difficulty_mix: { [difficulty: string]: number }
}

export interface IBlueprint {
  id: string
  name: string
  exam_pattern: string
  class_level: number
  subject_label: string
  duration_minutes: number
  total_questions: number
  total_marks: number
  marking: {
    correct: number
    wrong: number
    skipped: number
    negative: boolean
  }
  instructions?: string[]
  sections: IBlueprintSection[]
  source_filter?: string
  status_filter?: string[]
}

export interface ISubmitTestBody {
  answers: { template_id: string; selected_label: string }[]
}

// One question as served in a mock paper — NO answer leaked.
export interface IPaperQuestion {
  q_no: number
  template_id: string
  unit: string
  difficulty: number
  statement: string
  options: { label: string; value: string }[]
}

export interface ITestPaper {
  test_id: string
  subject: string
  class_level: number
  total_questions: number
  status: string
  blueprint: { unit: string; count: number }[]
  questions: IPaperQuestion[]
}

export interface ITestResultQuestion {
  q_no: number
  template_id: string
  unit: string
  statement: string
  options: { label: string; value: string }[]
  your_label: string | null
  correct_label: string
  is_correct: boolean
  solution: string
}

export interface ITestResult {
  test_id: string
  status: string
  score: number
  total: number
  percent: number
  by_unit: { unit: string; attempted: number; correct: number }[]
  questions: ITestResultQuestion[]
}

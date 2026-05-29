export interface ITopicListQuery {
  class_level: number
  subject: string
  branch?: string
}

export interface ITopic {
  id: string
  chapter: string
  name: string
  class_level: number
  subject: string
  branch: string | null
  template_count: number
}

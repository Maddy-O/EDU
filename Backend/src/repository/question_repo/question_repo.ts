import {
  DifficultyBucket,
  DIFFICULTY_RANGE,
  MODE_RANGE,
  PracticeMode,
} from '@src/constants'
import {
  IPracticeQuestionsQuery,
  IQuestion,
  IQuestionListQuery,
  IStaticSpec,
} from '@src/interfaces'
import { logger } from '@src/logger'
import { getDb } from '@src/providers'
import { presentOptions } from '@src/utils/options'

interface TemplateRow {
  id: string
  topic_id: string
  difficulty: number
  spec_json: string
}

// Only layer that touches the DB. Reads the read-mostly content DB the Python
// engine writes (templates.spec_json). Every live question is now a verified
// static spec, so no render engine is needed here.
export class QuestionRepository {
  constructor() {}

  private bucketOf(d: number): DifficultyBucket {
    if (d <= 2) return DifficultyBucket.EASY
    if (d <= 4) return DifficultyBucket.MEDIUM
    return DifficultyBucket.HARD
  }

  // Map a raw template row -> IQuestion, or null if the spec is not a usable
  // verified static question (defensive: live bank is already clean).
  private toQuestion(row: TemplateRow): IQuestion | null {
    let spec: IStaticSpec
    try {
      spec = JSON.parse(row.spec_json)
    } catch {
      return null
    }
    if (spec.type !== 'static' || !spec._verified_v1) return null
    if (!spec.statement || !Array.isArray(spec.options) || spec.options.length !== 4) {
      return null
    }

    if (spec.options.findIndex((o) => o.is_correct) < 0) return null
    const { options, correctLabel, explanations } = presentOptions(
      row.id, spec.options)

    return {
      id: row.id,
      topic_id: row.topic_id,
      difficulty: row.difficulty,
      bucket: this.bucketOf(row.difficulty),
      statement: spec.statement,
      options,
      correct_label: correctLabel,
      solution: spec.solution || '',
      explanations,
    }
  }

  public listByTopic(query: IQuestionListQuery): IQuestion[] {
    logger.info(`List Questions By Topic Repo method starts`, { __filename })
    try {
      const db = getDb()
      const where: string[] = [
        't.topic_id = ?',
        "t.status IN ('approved','published')",
      ]
      const params: any[] = [query.topic_id]

      if (query.difficulty) {
        const [lo, hi] = DIFFICULTY_RANGE[query.difficulty]
        where.push('t.difficulty BETWEEN ? AND ?')
        params.push(lo, hi)
      } else {
        const [lo, hi] = MODE_RANGE[query.mode || PracticeMode.FOUNDATION]
        where.push('t.difficulty BETWEEN ? AND ?')
        params.push(lo, hi)
      }

      // Topic sets are small (<= ~100 templates), so fetch the candidate set,
      // filter to valid verified static specs in JS, shuffle, then slice.
      const sql = `
        SELECT t.id, t.topic_id, t.difficulty, t.spec_json
        FROM templates t
        WHERE ${where.join(' AND ')}`
      const rows = db.prepare(sql).all(...params) as TemplateRow[]

      const questions: IQuestion[] = []
      for (const r of rows) {
        const q = this.toQuestion(r)
        if (q) questions.push(q)
      }
      // Fisher–Yates shuffle for a fresh practice set each request.
      for (let i = questions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[questions[i], questions[j]] = [questions[j], questions[i]]
      }
      return questions.slice(0, query.limit)
    } catch (err) {
      logger.error(`Error in List Questions By Topic Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public listPaginated(
    query: IPracticeQuestionsQuery,
  ): { items: IQuestion[]; total: number } {
    logger.info(`List Paginated Questions Repo method starts`, { __filename })
    try {
      const db = getDb()
      const [lo, hi] = MODE_RANGE[query.mode || PracticeMode.FOUNDATION]
      const whereSql = `
        t.topic_id = ?
        AND t.status IN ('approved','published')
        AND t.difficulty BETWEEN ? AND ?`
      const baseParams: any[] = [query.topic_id, lo, hi]

      const total = (
        db
          .prepare(`SELECT COUNT(*) AS c FROM templates t WHERE ${whereSql}`)
          .get(...baseParams) as { c: number }
      ).c

      const offset = (query.page - 1) * query.page_size
      const rows = db
        .prepare(
          `SELECT t.id, t.topic_id, t.difficulty, t.spec_json
           FROM templates t
           WHERE ${whereSql}
           ORDER BY t.id
           LIMIT ? OFFSET ?`,
        )
        .all(...baseParams, query.page_size, offset) as TemplateRow[]

      const items: IQuestion[] = []
      for (const r of rows) {
        const q = this.toQuestion(r)
        if (q) items.push(q)
      }
      return { items, total }
    } catch (err) {
      logger.error(`Error in List Paginated Questions Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public getByIds(ids: string[]): IQuestion[] {
    if (ids.length === 0) return []
    logger.info(`Get Questions By Ids Repo method starts`, { __filename })
    try {
      const db = getDb()
      const placeholders = ids.map(() => '?').join(',')
      const rows = db
        .prepare(
          `SELECT t.id, t.topic_id, t.difficulty, t.spec_json
           FROM templates t
           WHERE t.id IN (${placeholders}) AND t.status IN ('approved','published')`,
        )
        .all(...ids) as TemplateRow[]
      const out: IQuestion[] = []
      for (const r of rows) {
        const q = this.toQuestion(r)
        if (q) out.push(q)
      }
      return out
    } catch (err) {
      logger.error(`Error in Get Questions By Ids Repo Method ${err}`, { __filename })
      throw err
    }
  }

  // Count templates available for (topic, mode). Used to compute total set count.
  public countForTopicMode(topicId: string, mode: PracticeMode): number {
    logger.info(`Count Templates For Topic+Mode Repo method starts`, { __filename })
    try {
      const db = getDb()
      const [lo, hi] = MODE_RANGE[mode]
      const row = db
        .prepare(
          `SELECT COUNT(*) AS c
           FROM templates t
           WHERE t.topic_id = ?
             AND t.status IN ('approved','published')
             AND t.difficulty BETWEEN ? AND ?`,
        )
        .get(topicId, lo, hi) as { c: number }
      return row.c
    } catch (err) {
      logger.error(`Error in Count For Topic+Mode Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public getById(id: string): IQuestion | null {
    logger.info(`Get Question By Id Repo method starts`, { __filename })
    try {
      const db = getDb()
      const row = db
        .prepare(
          `SELECT t.id, t.topic_id, t.difficulty, t.spec_json
           FROM templates t
           WHERE t.id = ? AND t.status IN ('approved','published')`,
        )
        .get(id) as TemplateRow | undefined
      if (!row) return null
      return this.toQuestion(row)
    } catch (err) {
      logger.error(`Error in Get Question By Id Repo Method ${err}`, { __filename })
      throw err
    }
  }
}

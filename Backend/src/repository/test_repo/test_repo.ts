import { logger } from '@src/logger'
import { getDb } from '@src/providers'
import { presentOptions } from '@src/utils/options'

export interface PoolQuestion {
  template_id: string
  topic_id: string
  difficulty: number
  statement: string
  options: { label: string; value: string }[]
  correct_label: string
}

export interface SessionRow {
  id: string
  user_id: string
  subject: string
  class_level: number
  total_questions: number
  status: string
  score: number | null
  created_at: string
  submitted_at: string | null
  blueprint_id?: string | null
}

export interface SessionQ {
  session_id: string
  ord: number
  template_id: string
  topic_id: string
  unit: string
  correct_label: string
  selected_label: string | null
  is_correct: number | null
}

export interface BlueprintPoolFilters {
  class_level?: number
  subject?: string
  branch?: string
}

// Only layer that touches the DB.
export class TestRepository {
  // ---------- Blueprint-driven picking (status_filter aware) ----------

  // Candidates for one (filters × difficulty) cell of a blueprint
  // section. status_filter defaults to ('approved','published') so
  // CBSE blueprints get only the regular tier; JEE/NEET blueprints
  // pass status_filter=['competitive'] to get the JEE-Adv tier.
  public poolForBlueprint(
    filters: BlueprintPoolFilters,
    difficulty: number,
    statusFilter: string[],
    sourceFilter: string | null,
  ): PoolQuestion[] {
    const where: string[] = ['t.difficulty = ?']
    const params: (string | number)[] = [difficulty]
    const stHolders = statusFilter.map(() => '?').join(',')
    where.push(`t.status IN (${stHolders})`)
    params.push(...statusFilter)
    if (filters.class_level !== undefined) {
      where.push('tp.class_level = ?')
      params.push(filters.class_level)
    }
    if (filters.subject !== undefined) {
      where.push('tp.subject = ?')
      params.push(filters.subject)
    }
    if (filters.branch !== undefined) {
      where.push('tp.branch = ?')
      params.push(filters.branch)
    }
    if (sourceFilter) {
      where.push('t.source LIKE ?')
      params.push(sourceFilter)
    }
    // Exclude case-study sub-MCQs from mock papers (they're rendered as
    // a passage + 4 Q together by the case-study feature, not as
    // standalone MCQs in a board/competitive paper).
    where.push("(t.source IS NULL OR t.source NOT LIKE '%-case]')")

    const sql = `SELECT t.id, t.topic_id, t.difficulty, t.spec_json
                 FROM templates t JOIN topics tp ON tp.id = t.topic_id
                 WHERE ${where.join(' AND ')}`
    const rows = getDb().prepare(sql).all(...params) as {
      id: string
      topic_id: string
      difficulty: number
      spec_json: string
    }[]
    const out: PoolQuestion[] = []
    for (const r of rows) {
      let spec: any
      try {
        spec = JSON.parse(r.spec_json)
      } catch {
        continue
      }
      const opts = spec.options
      if (!Array.isArray(opts) || opts.length !== 4) continue
      if (opts.findIndex((o: any) => o.is_correct) < 0) continue
      const p = presentOptions(r.id, opts)
      out.push({
        template_id: r.id,
        topic_id: r.topic_id,
        difficulty: r.difficulty,
        statement: String(spec.statement),
        options: p.options,
        correct_label: p.correctLabel,
      })
    }
    return out
  }

  // Set of template IDs the user has already seen (any session, any
  // time) — used to make every fresh mock paper show new questions.
  public userHistoryIds(userId: string): Set<string> {
    const rows = getDb()
      .prepare(
        `SELECT template_id FROM user_template_history WHERE user_id = ?`,
      )
      .all(userId) as { template_id: string }[]
    return new Set(rows.map((r) => r.template_id))
  }

  // Upsert "last seen" for each template_id this user just got served.
  public recordHistory(userId: string, templateIds: string[],
    now: string): void {
    if (!templateIds.length) return
    const db = getDb()
    const stmt = db.prepare(
      `INSERT INTO user_template_history(user_id, template_id,
         last_seen_at, times_seen) VALUES (?, ?, ?, 1)
       ON CONFLICT(user_id, template_id) DO UPDATE SET
         last_seen_at = excluded.last_seen_at,
         times_seen   = times_seen + 1`,
    )
    const tx = db.transaction(() => {
      for (const tid of templateIds) stmt.run(userId, tid, now)
    })
    try {
      tx()
    } catch (err) {
      logger.error(`Error recordHistory ${err}`, { __filename })
      throw err
    }
  }

  // ---------- Legacy CBSE-Math blueprint path (unchanged) ----------

  // Valid, live, verified static questions for the given chapters —
  // labelled A–D exactly like QuestionRepository so grading agrees.
  public pool(classLevel: number, subject: string,
    chapters: string[]): PoolQuestion[] {
    const chapterClause = chapters.length
      ? `AND tp.chapter IN (${chapters.map(() => '?').join(',')})`
      : ''
    const rows = getDb()
      .prepare(
        `SELECT t.id, t.topic_id, t.difficulty, t.spec_json
         FROM templates t JOIN topics tp ON tp.id = t.topic_id
         WHERE t.status IN ('approved','published')
           AND t.topic_id LIKE 'topic_c${classLevel}_${subject}%'
           ${chapterClause}`,
      )
      .all(...chapters) as {
      id: string
      topic_id: string
      difficulty: number
      spec_json: string
    }[]
    const out: PoolQuestion[] = []
    for (const r of rows) {
      let spec: any
      try {
        spec = JSON.parse(r.spec_json)
      } catch {
        continue
      }
      if (spec.type !== 'static' || !spec._verified_v1) continue
      const opts = spec.options
      if (!Array.isArray(opts) || opts.length !== 4) continue
      if (opts.findIndex((o: any) => o.is_correct) < 0) continue
      const p = presentOptions(r.id, opts)
      out.push({
        template_id: r.id,
        topic_id: r.topic_id,
        difficulty: r.difficulty,
        statement: String(spec.statement),
        options: p.options,
        correct_label: p.correctLabel,
      })
    }
    return out
  }

  public createSession(s: SessionRow, qs: SessionQ[]): void {
    const db = getDb()
    const tx = db.transaction(() => {
      db.prepare(
        `INSERT INTO test_sessions (id, user_id, subject, class_level,
           total_questions, status, score, created_at, submitted_at,
           blueprint_id)
         VALUES (@id,@user_id,@subject,@class_level,@total_questions,
           @status,@score,@created_at,@submitted_at,@blueprint_id)`,
      ).run({ ...s, blueprint_id: s.blueprint_id ?? null })
      const ins = db.prepare(
        `INSERT INTO test_session_questions (session_id, ord, template_id,
           topic_id, unit, correct_label, selected_label, is_correct)
         VALUES (@session_id,@ord,@template_id,@topic_id,@unit,
           @correct_label,@selected_label,@is_correct)`,
      )
      for (const q of qs) ins.run(q)
    })
    try {
      tx()
    } catch (err) {
      logger.error(`Error createSession ${err}`, { __filename })
      throw err
    }
  }

  public getSession(id: string): SessionRow | undefined {
    return getDb()
      .prepare(`SELECT * FROM test_sessions WHERE id = ?`)
      .get(id) as SessionRow | undefined
  }

  public sessionQuestions(id: string): SessionQ[] {
    return getDb()
      .prepare(
        `SELECT * FROM test_session_questions
         WHERE session_id = ? ORDER BY ord`,
      )
      .all(id) as SessionQ[]
  }

  public grade(sessionId: string,
    graded: { template_id: string; selected: string; correct: boolean }[],
    score: number, submittedAt: string): void {
    const db = getDb()
    const tx = db.transaction(() => {
      const upd = db.prepare(
        `UPDATE test_session_questions
         SET selected_label = ?, is_correct = ?
         WHERE session_id = ? AND template_id = ?`,
      )
      for (const g of graded) {
        upd.run(g.selected, g.correct ? 1 : 0, sessionId, g.template_id)
      }
      db.prepare(
        `UPDATE test_sessions
         SET status='submitted', score=?, submitted_at=? WHERE id=?`,
      ).run(score, submittedAt, sessionId)
    })
    try {
      tx()
    } catch (err) {
      logger.error(`Error grade ${err}`, { __filename })
      throw err
    }
  }

  public listSessions(userId: string): SessionRow[] {
    return getDb()
      .prepare(
        `SELECT * FROM test_sessions WHERE user_id = ?
         ORDER BY created_at DESC LIMIT 50`,
      )
      .all(userId) as SessionRow[]
  }

  // statement/options/solution for review (read live template spec).
  public templateView(id: string):
    | { statement: string; options: { label: string; value: string }[];
        solution: string }
    | undefined {
    const r = getDb()
      .prepare(`SELECT spec_json FROM templates WHERE id = ?`)
      .get(id) as { spec_json: string } | undefined
    if (!r) return undefined
    try {
      const s = JSON.parse(r.spec_json)
      const p = presentOptions(id, s.options || [])
      return {
        statement: String(s.statement || ''),
        options: p.options,
        solution: String(s.solution || ''),
      }
    } catch {
      return undefined
    }
  }
}

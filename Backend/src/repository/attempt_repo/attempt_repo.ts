import { logger } from '@src/logger'
import { getDb } from '@src/providers'

export interface LiveTemplate {
  id: string
  topic_id: string
  spec_json: string
}

export interface InstanceRow {
  id: string
  template_id: string
  user_id: string
  seed: number
  rendered_json: string
  served_at: string
}

export interface AttemptRow {
  id: string
  user_id: string
  instance_id: string
  template_id: string
  topic_id: string
  selected_label: string
  correct_label: string
  is_correct: number
  time_taken_s: number
  session_id: string
  attempted_at: string
}

// Only layer that touches the DB. The attempts / instances /
// user_template_history tables are created by the Python engine
// (mcq/db.py:SCHEMA) and shared with the content DB.
export class AttemptRepository {
  constructor() {}

  public getLiveTemplate(id: string): LiveTemplate | undefined {
    try {
      return getDb()
        .prepare(
          `SELECT id, topic_id, spec_json FROM templates
           WHERE id = ? AND status IN ('approved','published')`,
        )
        .get(id) as LiveTemplate | undefined
    } catch (err) {
      logger.error(`Error in getLiveTemplate ${err}`, { __filename })
      throw err
    }
  }

  // Instance + attempt + history written atomically.
  public recordAttempt(inst: InstanceRow, att: AttemptRow): void {
    const db = getDb()
    const tx = db.transaction(() => {
      db.prepare(
        `INSERT INTO instances (id, template_id, user_id, seed,
           rendered_json, served_at)
         VALUES (@id, @template_id, @user_id, @seed, @rendered_json,
           @served_at)`,
      ).run(inst)
      db.prepare(
        `INSERT INTO attempts (id, user_id, instance_id, template_id,
           topic_id, selected_label, correct_label, is_correct,
           time_taken_s, session_id, attempted_at)
         VALUES (@id, @user_id, @instance_id, @template_id, @topic_id,
           @selected_label, @correct_label, @is_correct, @time_taken_s,
           @session_id, @attempted_at)`,
      ).run(att)
      db.prepare(
        `INSERT INTO user_template_history
           (user_id, template_id, last_seen_at, times_seen)
         VALUES (?, ?, ?, 1)
         ON CONFLICT(user_id, template_id) DO UPDATE SET
           times_seen = times_seen + 1,
           last_seen_at = excluded.last_seen_at`,
      ).run(att.user_id, att.template_id, att.attempted_at)
    })
    try {
      tx()
    } catch (err) {
      logger.error(`Error in recordAttempt ${err}`, { __filename })
      throw err
    }
  }

  public totals(userId: string): { attempted: number; correct: number } {
    const r = getDb()
      .prepare(
        `SELECT COUNT(*) AS attempted,
                COALESCE(SUM(is_correct),0) AS correct
         FROM attempts WHERE user_id = ?`,
      )
      .get(userId) as { attempted: number; correct: number }
    return r
  }

  // is_correct flags for the user's attempts, most recent first.
  public correctnessTimeline(userId: string): number[] {
    return (
      getDb()
        .prepare(
          `SELECT is_correct FROM attempts
           WHERE user_id = ? ORDER BY attempted_at DESC, rowid DESC`,
        )
        .all(userId) as { is_correct: number }[]
    ).map((x) => x.is_correct)
  }

  public byTopic(userId: string): {
    topic_id: string
    chapter: string
    name: string
    attempted: number
    correct: number
  }[] {
    return getDb()
      .prepare(
        `SELECT a.topic_id,
                tp.chapter AS chapter,
                tp.name    AS name,
                COUNT(*)   AS attempted,
                COALESCE(SUM(a.is_correct),0) AS correct
         FROM attempts a
         LEFT JOIN topics tp ON tp.id = a.topic_id
         WHERE a.user_id = ?
         GROUP BY a.topic_id
         ORDER BY attempted DESC`,
      )
      .all(userId) as {
      topic_id: string
      chapter: string
      name: string
      attempted: number
      correct: number
    }[]
  }
}

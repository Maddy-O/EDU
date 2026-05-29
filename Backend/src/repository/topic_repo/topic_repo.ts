import { IChapterSummary, ITopic, ITopicListQuery } from '@src/interfaces'
import { logger } from '@src/logger'
import { getDb } from '@src/providers'

// Only layer that touches the DB. Mirrors mcq/db.py:list_topics — practicable
// template_count = templates in status 'approved' | 'published'.
export class TopicRepository {
  constructor() {}

  public getTopicsInScope(query: ITopicListQuery): ITopic[] {
    logger.info(`Get Topics In Scope Repo method starts`, { __filename })
    try {
      const db = getDb()
      const where: string[] = ['t.class_level = ?', 't.subject = ?']
      const params: any[] = [query.class_level, query.subject]
      if (query.branch) {
        where.push('t.branch = ?')
        params.push(query.branch)
      }
      const sql = `
        SELECT t.id, t.chapter, t.name, t.class_level, t.subject, t.branch,
               COUNT(CASE WHEN tmpl.status IN ('approved','published') THEN tmpl.id END) AS template_count
        FROM topics t
        LEFT JOIN templates tmpl ON tmpl.topic_id = t.id
        WHERE ${where.join(' AND ')}
        GROUP BY t.id
        HAVING template_count > 0
        ORDER BY t.chapter, t.name`
      return db.prepare(sql).all(...params) as ITopic[]
    } catch (err) {
      logger.error(`Error in Get Topics In Scope Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public listChapters(classLevel: number, subject: string): IChapterSummary[] {
    logger.info(`List Chapters Repo method starts`, { __filename })
    try {
      const db = getDb()
      const sql = `
        SELECT t.chapter AS chapter,
               COUNT(DISTINCT t.id) AS topic_count,
               SUM(CASE WHEN tmpl.status IN ('approved','published') THEN 1 ELSE 0 END) AS template_count
        FROM topics t
        LEFT JOIN templates tmpl ON tmpl.topic_id = t.id
        WHERE t.class_level = ? AND t.subject = ?
        GROUP BY t.chapter
        HAVING template_count > 0
        ORDER BY t.chapter`
      return db.prepare(sql).all(classLevel, subject) as IChapterSummary[]
    } catch (err) {
      logger.error(`Error in List Chapters Repo Method ${err}`, { __filename })
      throw err
    }
  }

  // Bulk fetch topics by id — used by the Progress screen to enrich practice
  // sessions with topic name + subject without a per-session query.
  public getByIds(ids: string[]): Pick<ITopic, 'id' | 'name' | 'subject' | 'chapter' | 'class_level'>[] {
    if (ids.length === 0) return []
    logger.info(`Get Topics By Ids Repo method starts`, { __filename })
    try {
      const db = getDb()
      const placeholders = ids.map(() => '?').join(',')
      const sql = `
        SELECT id, name, subject, chapter, class_level
        FROM topics
        WHERE id IN (${placeholders})`
      return db.prepare(sql).all(...ids) as Pick<
        ITopic,
        'id' | 'name' | 'subject' | 'chapter' | 'class_level'
      >[]
    } catch (err) {
      logger.error(`Error in Get Topics By Ids Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public listTopicsByChapter(
    classLevel: number,
    subject: string,
    chapter: string,
  ): ITopic[] {
    logger.info(`List Topics By Chapter Repo method starts`, { __filename })
    try {
      const db = getDb()
      const sql = `
        SELECT t.id, t.chapter, t.name, t.class_level, t.subject, t.branch,
               COUNT(CASE WHEN tmpl.status IN ('approved','published') THEN tmpl.id END) AS template_count
        FROM topics t
        LEFT JOIN templates tmpl ON tmpl.topic_id = t.id
        WHERE t.class_level = ? AND t.subject = ? AND t.chapter = ?
        GROUP BY t.id
        HAVING template_count > 0
        ORDER BY t.name`
      return db.prepare(sql).all(classLevel, subject, chapter) as ITopic[]
    } catch (err) {
      logger.error(`Error in List Topics By Chapter Repo Method ${err}`, { __filename })
      throw err
    }
  }
}

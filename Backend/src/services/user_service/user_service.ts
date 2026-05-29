import { ERROR_CODES } from '@src/constants'
import { logger } from '@src/logger'
import { AppError } from '@src/middlewares'
import {
  AuthRepository,
  PracticeRepository,
  TopicRepository,
} from '@src/repository'

const RECENT_SESSIONS_LIMIT = 10

interface SubjectAgg {
  subject: string
  answered: number
  correct: number
  accuracy: number
}

export class UserService {
  authRepo = new AuthRepository()
  practiceRepo = new PracticeRepository()
  topicRepo = new TopicRepository()

  public async getStats(userId: string) {
    logger.info(`Get User Stats Service method starts`, { __filename })
    const user = await this.authRepo.findById(userId)
    if (!user) {
      throw new AppError(401, 'Unauthorized', ERROR_CODES.UNAUTHORIZED)
    }
    const today = new Date().toISOString().slice(0, 10)
    const answered = user.total_answered ?? 0
    const correct = user.total_correct ?? 0
    const accuracy = answered === 0 ? 0 : Math.round((correct / answered) * 100)
    const rank =
      user.class !== null && user.class !== undefined
        ? await this.practiceRepo.rankForUser(userId, user.class)
        : 0
    const [
      questions_today,
      topics_completed,
      perTopic,
      recent,
    ] = await Promise.all([
      this.practiceRepo.questionsAnsweredOn(userId, today),
      this.practiceRepo.topicsCompletedCount(userId),
      this.practiceRepo.aggregateByTopic(userId),
      this.practiceRepo.recentSessions(userId, RECENT_SESSIONS_LIMIT),
    ])

    // Enrich topic-level aggregates and recent rows with topic.subject / name
    // via a single SQLite batch lookup. Unknown topics (deleted, ungated)
    // surface in 'other'.
    const topicIds = Array.from(
      new Set<string>([
        ...perTopic.map((p) => p.topic_id),
        ...recent.map((r) => r.topic_id),
      ]),
    )
    const topics = topicIds.length > 0 ? this.topicRepo.getByIds(topicIds) : []
    const topicById = new Map(topics.map((t) => [t.id, t]))

    const subjectBuckets: Record<string, SubjectAgg> = {
      math: { subject: 'math', answered: 0, correct: 0, accuracy: 0 },
      science: { subject: 'science', answered: 0, correct: 0, accuracy: 0 },
    }
    for (const row of perTopic) {
      const subj = topicById.get(row.topic_id)?.subject
      const bucket =
        subj === 'math' || subj === 'science'
          ? subjectBuckets[subj]
          : null
      if (!bucket) continue
      bucket.answered += row.answered
      bucket.correct += row.correct
    }
    const subject_breakdown: SubjectAgg[] = Object.values(subjectBuckets).map(
      (b) => ({
        ...b,
        accuracy: b.answered === 0 ? 0 : Math.round((b.correct / b.answered) * 100),
      }),
    )

    const recent_sessions = recent.map((s) => {
      const t = topicById.get(s.topic_id)
      return {
        id: s.id,
        topic_id: s.topic_id,
        topic_name: t?.name ?? s.topic_id,
        chapter: t?.chapter ?? null,
        subject: t?.subject ?? null,
        mode: s.mode,
        score: s.score,
        total: s.total,
        accuracy: s.total === 0 ? 0 : Math.round((s.score / s.total) * 100),
        completed_at: s.completed_at,
      }
    })

    return {
      message: 'User stats fetched successfully',
      code: ERROR_CODES.SUCCESS,
      data: {
        rank,
        streak: user.current_streak ?? 0,
        questions_today,
        accuracy_overall: accuracy,
        total_questions_answered: answered,
        topics_completed,
        subject_breakdown,
        recent_sessions,
      },
    }
  }
}

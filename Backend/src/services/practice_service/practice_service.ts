import crypto from 'crypto'
import { ERROR_CODES, PRACTICE_SET_SIZE, PRACTICE_UNLOCK_PCT } from '@src/constants'
import {
  IPracticeChaptersQuery,
  IPracticeQuestionsQuery,
  IPracticeSetsQuery,
  IPracticeSubmitBody,
  IPracticeTopicsQuery,
} from '@src/interfaces'
import { logger } from '@src/logger'
import { AppError } from '@src/middlewares'
import {
  AuthRepository,
  PracticeRepository,
  QuestionRepository,
  TopicRepository,
} from '@src/repository'

export class PracticeService {
  authRepo = new AuthRepository()
  topicRepo = new TopicRepository()
  questionRepo = new QuestionRepository()
  practiceRepo = new PracticeRepository()

  private async requireClass(userId: string): Promise<number> {
    const user = await this.authRepo.findById(userId)
    if (!user) {
      throw new AppError(401, 'Unauthorized', ERROR_CODES.UNAUTHORIZED)
    }
    if (user.class === null || user.class === undefined) {
      throw new AppError(
        400,
        'Complete your profile to start practising',
        ERROR_CODES.BAD_REQUEST,
      )
    }
    return user.class
  }

  public async listChapters(userId: string, query: IPracticeChaptersQuery) {
    logger.info(`List Chapters Service method starts`, { __filename })
    const classLevel = await this.requireClass(userId)
    const chapters = this.topicRepo.listChapters(classLevel, query.subject)
    return {
      message: 'Chapters fetched successfully',
      code: ERROR_CODES.SUCCESS,
      data: {
        class_level: classLevel,
        subject: query.subject,
        chapters,
      },
    }
  }

  public async listTopics(userId: string, query: IPracticeTopicsQuery) {
    logger.info(`List Topics Service method starts`, { __filename })
    const classLevel = await this.requireClass(userId)
    const topics = this.topicRepo.listTopicsByChapter(
      classLevel,
      query.subject,
      query.chapter,
    )
    if (!topics.length) {
      throw new AppError(
        404,
        'No topics found for this chapter',
        ERROR_CODES.NOT_FOUND,
      )
    }
    return {
      message: 'Topics fetched successfully',
      code: ERROR_CODES.SUCCESS,
      data: {
        class_level: classLevel,
        subject: query.subject,
        chapter: query.chapter,
        topics,
      },
    }
  }

  private todayUtc(): string {
    return new Date().toISOString().slice(0, 10)
  }

  private nextStreak(lastDate: string | null, today: string): number {
    if (!lastDate) return 1
    if (lastDate === today) return 0
    const last = new Date(`${lastDate}T00:00:00.000Z`).getTime()
    const now = new Date(`${today}T00:00:00.000Z`).getTime()
    const diffDays = Math.round((now - last) / (24 * 60 * 60 * 1000))
    if (diffDays === 1) return 1
    return -1
  }

  public async submit(userId: string, body: IPracticeSubmitBody) {
    logger.info(`Submit Practice Service method starts`, { __filename })
    const user = await this.authRepo.findById(userId)
    if (!user) {
      throw new AppError(401, 'Unauthorized', ERROR_CODES.UNAUTHORIZED)
    }
    if (user.class === null || user.class === undefined) {
      throw new AppError(
        400,
        'Complete your profile to submit practice',
        ERROR_CODES.BAD_REQUEST,
      )
    }

    const seen = new Set<string>()
    const unique = body.answers.filter((a) => {
      if (seen.has(a.question_id)) return false
      seen.add(a.question_id)
      return true
    })
    const ids = unique.map((a) => a.question_id)
    const questions = this.questionRepo.getByIds(ids)
    const byId = new Map(questions.map((q) => [q.id, q]))

    let correct = 0
    for (const a of unique) {
      const q = byId.get(a.question_id)
      if (q && q.correct_label === a.selected_option_id) correct++
    }
    const total = unique.length
    const sessionAccuracy = total === 0 ? 0 : Math.round((correct / total) * 100)

    const oldRank = await this.practiceRepo.rankForUser(userId, user.class)

    const today = this.todayUtc()
    const prevStreak = user.current_streak ?? 0
    const streakSignal = this.nextStreak(user.last_submission_date ?? null, today)
    let newStreak = prevStreak
    if (streakSignal === 1) newStreak = prevStreak + 1
    else if (streakSignal === -1) newStreak = 1

    await this.practiceRepo.insertSession({
      id: crypto.randomUUID(),
      user_id: userId,
      topic_id: body.topic_id,
      mode: body.mode,
      score: correct,
      total,
      completed_at: new Date().toISOString(),
    })

    await this.practiceRepo.applyStatsUpdate(userId, {
      scoreDelta: correct,
      answeredDelta: total,
      correctDelta: correct,
      currentStreak: newStreak,
      lastSubmissionDate: today,
    })

    const newRank = await this.practiceRepo.rankForUser(userId, user.class)

    // Only advance set-progress when (a) the submission is a full set
    // (5 distinct questions), and (b) the student scored at least
    // PRACTICE_UNLOCK_PCT. Partial or failed attempts leave progress untouched
    // — they can retry the same set until they pass the threshold.
    let setsCompleted: number | undefined
    let setUnlocked = false
    const isFullSet = body.set_index !== undefined && total >= PRACTICE_SET_SIZE
    const passedThreshold = sessionAccuracy >= PRACTICE_UNLOCK_PCT
    if (isFullSet && passedThreshold) {
      setsCompleted = await this.practiceRepo.advanceProgress(
        userId,
        body.topic_id,
        body.mode,
        body.set_index as number,
      )
      setUnlocked = true
    } else if (isFullSet) {
      // Carry the current progress through to the response so the client can
      // re-render the sets screen without an extra round-trip.
      setsCompleted = await this.practiceRepo.getProgress(
        userId,
        body.topic_id,
        body.mode,
      )
    }

    return {
      message: 'Practice session submitted',
      code: ERROR_CODES.SUCCESS,
      data: {
        score: correct,
        total,
        accuracy: sessionAccuracy,
        rank_change: newRank - oldRank,
        new_rank: newRank,
        streak: newStreak,
        set_index: body.set_index,
        sets_completed: setsCompleted,
        set_unlocked: setUnlocked,
        unlock_threshold_pct: PRACTICE_UNLOCK_PCT,
      },
    }
  }

  public async listQuestions(userId: string, query: IPracticeQuestionsQuery) {
    logger.info(`List Paginated Questions Service method starts`, { __filename })

    // When the client requests a specific set, override pagination to the
    // canonical 5-question slice for that set and enforce unlock state.
    let effectiveQuery: IPracticeQuestionsQuery = query
    let setIndex: number | undefined
    if (query.set_index !== undefined) {
      setIndex = query.set_index
      const totalAvailable = this.questionRepo.countForTopicMode(
        query.topic_id,
        query.mode,
      )
      const totalSets = Math.ceil(totalAvailable / PRACTICE_SET_SIZE)
      if (setIndex > totalSets) {
        throw new AppError(
          400,
          `set ${setIndex} does not exist (only ${totalSets} set(s) available)`,
          ERROR_CODES.BAD_REQUEST,
        )
      }
      const setsCompleted = await this.practiceRepo.getProgress(
        userId,
        query.topic_id,
        query.mode,
      )
      if (setIndex > setsCompleted + 1) {
        throw new AppError(
          403,
          `set ${setIndex} is locked — finish set ${setsCompleted + 1} first`,
          ERROR_CODES.FORBIDDEN,
        )
      }
      effectiveQuery = {
        ...query,
        page: setIndex,
        page_size: PRACTICE_SET_SIZE,
      }
    }

    const { items, total } = this.questionRepo.listPaginated(effectiveQuery)
    const total_pages = total === 0 ? 0 : Math.ceil(total / effectiveQuery.page_size)
    if (total > 0 && effectiveQuery.page > total_pages) {
      throw new AppError(
        400,
        `page ${effectiveQuery.page} is out of range, only ${total_pages} page(s) available`,
        ERROR_CODES.BAD_REQUEST,
      )
    }
    return {
      message: 'Questions fetched successfully',
      code: ERROR_CODES.SUCCESS,
      data: {
        pagination: {
          page: effectiveQuery.page,
          page_size: effectiveQuery.page_size,
          total,
          total_pages,
          has_next: effectiveQuery.page < total_pages,
          has_prev: effectiveQuery.page > 1,
        },
        set_index: setIndex,
        set_size: setIndex ? PRACTICE_SET_SIZE : undefined,
        questions: items,
      },
    }
  }

  public async listSets(userId: string, query: IPracticeSetsQuery) {
    logger.info(`List Sets Service method starts`, { __filename })
    await this.requireClass(userId)
    const totalAvailable = this.questionRepo.countForTopicMode(query.topic_id, query.mode)
    const totalSets = Math.ceil(totalAvailable / PRACTICE_SET_SIZE)
    const setsCompleted = await this.practiceRepo.getProgress(
      userId,
      query.topic_id,
      query.mode,
    )
    const currentSet =
      setsCompleted >= totalSets ? null : Math.min(setsCompleted + 1, totalSets)
    return {
      message: 'Sets fetched successfully',
      code: ERROR_CODES.SUCCESS,
      data: {
        topic_id: query.topic_id,
        mode: query.mode,
        set_size: PRACTICE_SET_SIZE,
        unlock_threshold_pct: PRACTICE_UNLOCK_PCT,
        total_sets: totalSets,
        sets_completed: Math.min(setsCompleted, totalSets),
        current_set: currentSet,
      },
    }
  }
}

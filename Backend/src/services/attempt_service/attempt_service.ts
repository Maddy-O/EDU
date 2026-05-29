import crypto from 'crypto'
import { ERROR_CODES } from '@src/constants'
import { ISubmitAttemptBody } from '@src/interfaces'
import { logger } from '@src/logger'
import { AppError } from '@src/middlewares'
import { AttemptRepository } from '@src/repository'
import { presentOptions } from '@src/utils/options'

interface SpecOpt {
  value: unknown
  is_correct?: boolean
  explanation?: string
}
interface Spec {
  type?: string
  statement?: string
  options?: SpecOpt[]
  solution?: string
  _verified_v1?: boolean
}

export class AttemptService {
  repo = new AttemptRepository()

  // Labelling MUST match QuestionRepository: options A–D in stored order,
  // correct = first option flagged is_correct.
  public async submit(userId: string, body: ISubmitAttemptBody) {
    logger.info(`Submit Attempt Service starts`, { __filename })
    const tpl = this.repo.getLiveTemplate(body.template_id)
    if (!tpl) {
      throw new AppError(404, 'Question not found or not live',
        ERROR_CODES.NOT_FOUND)
    }
    let spec: Spec
    try {
      spec = JSON.parse(tpl.spec_json)
    } catch {
      throw new AppError(500, 'Corrupt question spec', ERROR_CODES.INTERNAL)
    }
    const opts = spec.options
    if (spec.type !== 'static' || !spec._verified_v1 ||
        !Array.isArray(opts) || opts.length !== 4) {
      throw new AppError(409, 'Question is not answerable',
        ERROR_CODES.BAD_REQUEST)
    }
    if (opts.findIndex((o) => o.is_correct) < 0) {
      throw new AppError(409, 'Question has no correct option',
        ERROR_CODES.BAD_REQUEST)
    }
    const presented = presentOptions(tpl.id, opts)
    const correctLabel = presented.correctLabel
    const yourLabel = body.selected_label
    const isCorrect = yourLabel === correctLabel

    const now = new Date().toISOString()
    const instanceId = crypto.randomUUID()
    const attemptId = crypto.randomUUID()

    this.repo.recordAttempt(
      {
        id: instanceId,
        template_id: tpl.id,
        user_id: userId,
        seed: 0,
        rendered_json: JSON.stringify({
          statement: spec.statement,
          options: presented.options,
        }),
        served_at: now,
      },
      {
        id: attemptId,
        user_id: userId,
        instance_id: instanceId,
        template_id: tpl.id,
        topic_id: tpl.topic_id,
        selected_label: yourLabel,
        correct_label: correctLabel,
        is_correct: isCorrect ? 1 : 0,
        time_taken_s: body.time_taken_s ?? 0,
        session_id: body.session_id || `sess-${userId}`,
        attempted_at: now,
      },
    )

    return {
      message: isCorrect ? 'Correct answer' : 'Incorrect answer',
      code: ERROR_CODES.SUCCESS,
      data: {
        attempt_id: attemptId,
        is_correct: isCorrect,
        your_label: yourLabel,
        correct_label: correctLabel,
        your_explanation: presented.explanations[yourLabel] || '',
        correct_explanation: presented.explanations[correctLabel] || '',
        solution: spec.solution || '',
      },
    }
  }

  public async progress(userId: string) {
    logger.info(`Attempt Progress Service starts`, { __filename })
    const { attempted, correct } = this.repo.totals(userId)
    const timeline = this.repo.correctnessTimeline(userId) // newest first

    let current = 0
    for (const v of timeline) {
      if (v === 1) current++
      else break
    }
    let best = 0
    let run = 0
    for (const v of timeline) {
      if (v === 1) {
        run++
        if (run > best) best = run
      } else {
        run = 0
      }
    }

    const by = this.repo.byTopic(userId).map((t) => ({
      topic_id: t.topic_id,
      chapter: t.chapter,
      name: t.name,
      attempted: t.attempted,
      correct: t.correct,
      accuracy: t.attempted
        ? Math.round((t.correct / t.attempted) * 1000) / 10
        : 0,
    }))

    return {
      message: 'Progress fetched successfully',
      code: ERROR_CODES.SUCCESS,
      data: {
        total_attempted: attempted,
        total_correct: correct,
        accuracy: attempted
          ? Math.round((correct / attempted) * 1000) / 10
          : 0,
        current_streak: current,
        best_streak: best,
        by_topic: by,
      },
    }
  }
}

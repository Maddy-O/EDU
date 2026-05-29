import { ERROR_CODES } from '@src/constants'
import { ICoachBody } from '@src/interfaces'
import { logger } from '@src/logger'
import { AppError } from '@src/middlewares'
import { EnvLocals } from '@src/providers'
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

export class CoachService {
  repo = new AttemptRepository()
  env = new EnvLocals()

  // The "method" should be a CONCEPT sentence, not a bare computation.
  // Pick the first sentence that reads like prose (has >= 3 word-ish
  // tokens and starts with a letter); else a safe generic nudge.
  private methodLine(solution: string): string {
    const sentences = solution
      .split(/(?<=\.)\s+/)
      .map((x) => x.trim())
      .filter(Boolean)
    for (const s of sentences) {
      const words = (s.match(/[A-Za-z]{3,}/g) || []).length
      if (/^[A-Za-z(]/.test(s) && words >= 3) return s
    }
    return (
      'Identify the concept/formula this question tests, write the ' +
      'relation, then substitute and solve step by step.'
    )
  }

  // Optional LLM enrichment — only if a server-side Groq key is set.
  // Always degrades gracefully to the verified content.
  private async enrich(prompt: string): Promise<string | null> {
    const key = this.env.getGroqApiKey
    if (!key) return null
    try {
      const ctrl = new AbortController()
      const t = setTimeout(() => ctrl.abort(), 8000)
      const r = await fetch(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          method: 'POST',
          signal: ctrl.signal,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify({
            model: this.env.getGroqModel,
            temperature: 0.2,
            messages: [
              {
                role: 'system',
                content:
                  'You are a kind Class-10 maths/science tutor. Explain ' +
                  'simply in 3-4 short steps. Do NOT change the given ' +
                  'correct answer.',
              },
              { role: 'user', content: prompt },
            ],
          }),
        },
      )
      clearTimeout(t)
      if (!r.ok) return null
      const j: any = await r.json()
      const txt = j?.choices?.[0]?.message?.content
      return typeof txt === 'string' && txt.trim() ? txt.trim() : null
    } catch (err) {
      logger.error(`Coach enrich failed (using verified): ${err}`,
        { __filename })
      return null
    }
  }

  public async explain(body: ICoachBody) {
    logger.info(`Coach explain Service starts`, { __filename })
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
    if (spec.type !== 'static' || !Array.isArray(opts) ||
        opts.length !== 4) {
      throw new AppError(409, 'Question is not explainable',
        ERROR_CODES.BAD_REQUEST)
    }
    if (opts.findIndex((o) => o.is_correct) < 0) {
      throw new AppError(409, 'Question has no correct option',
        ERROR_CODES.BAD_REQUEST)
    }
    const presented = presentOptions(tpl.id, opts)
    const correctLabel = presented.correctLabel
    const correctValue =
      presented.options.find((o) => o.label === correctLabel)?.value || ''
    const solution = spec.solution || ''
    const method = this.methodLine(solution)

    let whyWrong = ''
    if (body.selected_label && body.selected_label !== correctLabel) {
      whyWrong = presented.explanations[body.selected_label] ||
        'That option does not follow from the correct method above.'
    }

    const hint =
      'Re-read what is asked and what is given, recall the relevant ' +
      'formula/theorem, and write the equation before plugging in numbers.'

    let worked = solution
    let source: 'verified' | 'ai-enriched' = 'verified'
    const enriched = await this.enrich(
      `Question: ${spec.statement}\n` +
        `Correct option (${correctLabel}): ${correctValue}\n` +
        `Verified solution: ${solution}\n` +
        `Re-explain the solution simply for a Class-10 student. ` +
        `Keep the same final answer.`,
    )
    if (enriched) {
      worked = enriched
      source = 'ai-enriched'
    }

    return {
      message: 'Explanation ready',
      code: ERROR_CODES.SUCCESS,
      data: {
        topic_id: tpl.topic_id,
        hint,
        method,
        worked_solution: worked,
        correct_label: correctLabel,
        why_your_choice_wrong: whyWrong,
        source,
      },
    }
  }
}

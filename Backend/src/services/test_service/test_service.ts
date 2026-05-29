import crypto from 'crypto'
import { CBSE_MATH_BLUEPRINT, ERROR_CODES } from '@src/constants'
import { IBlueprint, IBlueprintSection, IStartTestBody } from '@src/interfaces'
import { logger } from '@src/logger'
import { AppError } from '@src/middlewares'
import {
  AttemptRepository,
  PoolQuestion,
  SessionQ,
  TestRepository,
} from '@src/repository'
import { listBlueprints, loadBlueprint } from './blueprint_loader'

function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Largest-remainder apportionment of `n` across weighted units.
function allocate(n: number, units: { unit: string; marks: number }[]) {
  const total = units.reduce((s, u) => s + u.marks, 0)
  const raw = units.map((u) => ({ unit: u.unit, exact: (n * u.marks) / total }))
  const out = raw.map((r) => ({ unit: r.unit, count: Math.floor(r.exact) }))
  let left = n - out.reduce((s, o) => s + o.count, 0)
  const byFrac = raw
    .map((r, i) => ({ i, frac: r.exact - Math.floor(r.exact) }))
    .sort((a, b) => b.frac - a.frac)
  for (let k = 0; k < byFrac.length && left > 0; k++, left--) {
    out[byFrac[k].i].count++
  }
  return out
}

export class TestService {
  repo = new TestRepository()
  attemptRepo = new AttemptRepository()

  // Pick all questions for one blueprint section, honouring its
  // difficulty mix + status filter + source filter, while excluding
  // anything the user has already seen. Each (difficulty cell) is
  // filled to its target count independently; if the exact (d,
  // status) cell is short, the cell tops up from neighbouring
  // difficulties (d±1, d±2, ...) within the same section filter.
  private pickSection(section: IBlueprintSection,
    statusFilter: string[], sourceFilter: string | null,
    history: Set<string>, seenInSession: Set<string>,
  ): { q: PoolQuestion; unit: string }[] {
    const picked: { q: PoolQuestion; unit: string }[] = []
    const diffs = Object.keys(section.difficulty_mix)
      .map((d) => parseInt(d, 10))
      .sort((a, b) => a - b)

    const takeFromDifficulty = (
      d: number, need: number,
    ): { q: PoolQuestion; unit: string }[] => {
      if (d <= 0 || need <= 0) return []
      let cands = this.repo.poolForBlueprint(section.filters, d,
        statusFilter, sourceFilter)
        .filter((q) => !seenInSession.has(q.template_id))
      // Prefer Q the user has never seen; only fall back to LRU if
      // EVERY candidate is in history.
      const fresh = cands.filter((q) => !history.has(q.template_id))
      cands = fresh.length ? fresh : cands
      shuffle(cands)
      const taken = cands.slice(0, need)
      for (const c of taken) seenInSession.add(c.template_id)
      return taken.map((q) => ({ q, unit: section.name }))
    }

    for (const d of diffs) {
      const wantCell = section.difficulty_mix[String(d)] || 0
      if (!wantCell) continue
      let got = takeFromDifficulty(d, wantCell)
      picked.push(...got)

      // Cell still short — relax difficulty (closest first) until
      // either filled or all neighbouring difficulties exhausted.
      if (got.length < wantCell) {
        const ladder = [d - 1, d + 1, d - 2, d + 2, d - 3, d + 3, d - 4, d + 4]
        for (const dd of ladder) {
          if (got.length >= wantCell) break
          const more = takeFromDifficulty(dd, wantCell - got.length)
          got = [...got, ...more]
          picked.push(...more)
        }
      }
    }
    return picked
  }

  // New blueprint-driven path: load JSON spec, fan out across its
  // sections, build a fresh paper, persist a session, and stamp the
  // user's history so the next call returns NEW questions.
  private async startFromBlueprint(userId: string, bp: IBlueprint) {
    const history = this.repo.userHistoryIds(userId)
    const seen: Set<string> = new Set()
    const statusFilter = bp.status_filter && bp.status_filter.length
      ? bp.status_filter : ['approved', 'published']
    const srcFilter = bp.source_filter ?? null

    const chosen: { q: PoolQuestion; unit: string }[] = []
    for (const sec of bp.sections) {
      const got = this.pickSection(sec, statusFilter, srcFilter,
        history, seen)
      chosen.push(...got)
    }
    if (!chosen.length) {
      throw new AppError(404,
        `No questions available for blueprint ${bp.id}`,
        ERROR_CODES.NOT_FOUND)
    }

    const testId = crypto.randomUUID()
    const now = new Date().toISOString()
    const sqs: SessionQ[] = chosen.map((c, i) => ({
      session_id: testId,
      ord: i + 1,
      template_id: c.q.template_id,
      topic_id: c.q.topic_id,
      unit: c.unit,
      correct_label: c.q.correct_label,
      selected_label: null,
      is_correct: null,
    }))
    this.repo.createSession(
      {
        id: testId,
        user_id: userId,
        subject: bp.subject_label,
        class_level: bp.class_level,
        total_questions: chosen.length,
        status: 'in_progress',
        score: null,
        created_at: now,
        submitted_at: null,
        blueprint_id: bp.id,
      },
      sqs,
    )
    this.repo.recordHistory(userId,
      chosen.map((c) => c.q.template_id), now)

    const sectionCounts = bp.sections.map((s) => ({
      unit: s.name,
      count: chosen.filter((c) => c.unit === s.name).length,
    })).filter((b) => b.count > 0)

    return {
      message: 'Mock test created',
      code: ERROR_CODES.SUCCESS,
      data: {
        test_id: testId,
        blueprint_id: bp.id,
        blueprint_name: bp.name,
        exam_pattern: bp.exam_pattern,
        subject: bp.subject_label,
        class_level: bp.class_level,
        total_questions: chosen.length,
        total_marks: bp.total_marks,
        duration_minutes: bp.duration_minutes,
        marking: bp.marking,
        instructions: bp.instructions ?? [],
        status: 'in_progress',
        blueprint: sectionCounts,
        questions: chosen.map((c, i) => ({
          q_no: i + 1,
          template_id: c.q.template_id,
          unit: c.unit,
          difficulty: c.q.difficulty,
          statement: c.q.statement,
          options: c.q.options,
        })),
      },
    }
  }

  public listBlueprints() {
    return {
      message: 'Mock-paper blueprints',
      code: ERROR_CODES.SUCCESS,
      data: listBlueprints(),
    }
  }

  public async start(userId: string, body: IStartTestBody) {
    logger.info(`Start Test Service`, { __filename })

    // Blueprint-driven path: load JSON spec and dispatch.
    if (body.blueprint_id) {
      const bp = loadBlueprint(body.blueprint_id)
      return this.startFromBlueprint(userId, bp)
    }

    const { subject, class_level: cls, num_questions: num } = body

    const useBlueprint = subject === 'math' && cls === 10
    const units = useBlueprint
      ? CBSE_MATH_BLUEPRINT.map((u) => ({ unit: u.unit, marks: u.marks,
        chapters: u.chapters }))
      : [{ unit: 'Mixed', marks: 1, chapters: [] as string[] }]

    const alloc = allocate(num, units)
    const chosen: { q: PoolQuestion; unit: string }[] = []
    const usedIds = new Set<string>()
    const leftovers: { q: PoolQuestion; unit: string }[] = []

    for (const u of units) {
      const want = alloc.find((a) => a.unit === u.unit)?.count ?? 0
      const pool = shuffle(this.repo.pool(cls, subject, u.chapters))
      let taken = 0
      for (const q of pool) {
        if (usedIds.has(q.template_id)) continue
        if (taken < want) {
          chosen.push({ q, unit: u.unit })
          usedIds.add(q.template_id)
          taken++
        } else {
          leftovers.push({ q, unit: u.unit })
        }
      }
    }
    // Top up if any unit was short of live questions.
    for (const l of shuffle(leftovers)) {
      if (chosen.length >= num) break
      if (usedIds.has(l.q.template_id)) continue
      chosen.push(l)
      usedIds.add(l.q.template_id)
    }
    if (!chosen.length) {
      throw new AppError(404, 'No questions available for this selection',
        ERROR_CODES.NOT_FOUND)
    }

    const testId = crypto.randomUUID()
    const now = new Date().toISOString()
    const sqs: SessionQ[] = chosen.map((c, i) => ({
      session_id: testId,
      ord: i + 1,
      template_id: c.q.template_id,
      topic_id: c.q.topic_id,
      unit: c.unit,
      correct_label: c.q.correct_label,
      selected_label: null,
      is_correct: null,
    }))
    this.repo.createSession(
      {
        id: testId,
        user_id: userId,
        subject,
        class_level: cls,
        total_questions: chosen.length,
        status: 'in_progress',
        score: null,
        created_at: now,
        submitted_at: null,
      },
      sqs,
    )

    const bp = units
      .map((u) => ({
        unit: u.unit,
        count: chosen.filter((c) => c.unit === u.unit).length,
      }))
      .filter((b) => b.count > 0)

    return {
      message: 'Mock test created',
      code: ERROR_CODES.SUCCESS,
      data: {
        test_id: testId,
        subject,
        class_level: cls,
        total_questions: chosen.length,
        status: 'in_progress',
        blueprint: bp,
        questions: chosen.map((c, i) => ({
          q_no: i + 1,
          template_id: c.q.template_id,
          unit: c.unit,
          difficulty: c.q.difficulty,
          statement: c.q.statement,
          options: c.q.options,
        })),
      },
    }
  }

  public async submit(userId: string, testId: string,
    answers: { template_id: string; selected_label: string }[]) {
    logger.info(`Submit Test Service`, { __filename })
    const session = this.repo.getSession(testId)
    if (!session || session.user_id !== userId) {
      throw new AppError(404, 'Test not found', ERROR_CODES.NOT_FOUND)
    }
    if (session.status === 'submitted') {
      throw new AppError(409, 'Test already submitted',
        ERROR_CODES.CONFLICT)
    }
    const sqs = this.repo.sessionQuestions(testId)
    const ansMap = new Map(
      answers.map((a) => [a.template_id, a.selected_label]),
    )
    const now = new Date().toISOString()

    const graded = sqs.map((q) => {
      const sel = ansMap.get(q.template_id) ?? null
      const correct = sel !== null && sel === q.correct_label
      return { template_id: q.template_id, selected: sel ?? '',
        correct, unit: q.unit, topic_id: q.topic_id }
    })
    const score = graded.filter((g) => g.correct).length

    this.repo.grade(
      testId,
      graded.map((g) => ({
        template_id: g.template_id,
        selected: g.selected,
        correct: g.correct,
      })),
      score,
      now,
    )

    // Feed answered questions into the unified attempts/progress store.
    for (const g of graded) {
      if (!g.selected) continue
      const instId = crypto.randomUUID()
      const sq = sqs.find((s) => s.template_id === g.template_id)!
      this.attemptRepo.recordAttempt(
        {
          id: instId,
          template_id: g.template_id,
          user_id: userId,
          seed: 0,
          rendered_json: JSON.stringify({ test: testId }),
          served_at: now,
        },
        {
          id: crypto.randomUUID(),
          user_id: userId,
          instance_id: instId,
          template_id: g.template_id,
          topic_id: g.topic_id,
          selected_label: g.selected,
          correct_label: sq.correct_label,
          is_correct: g.correct ? 1 : 0,
          time_taken_s: 0,
          session_id: `test-${testId}`,
          attempted_at: now,
        },
      )
    }

    const byUnit = new Map<string, { attempted: number; correct: number }>()
    for (const g of graded) {
      const e = byUnit.get(g.unit) || { attempted: 0, correct: 0 }
      if (g.selected) e.attempted++
      if (g.correct) e.correct++
      byUnit.set(g.unit, e)
    }

    return {
      message: 'Test submitted',
      code: ERROR_CODES.SUCCESS,
      data: {
        test_id: testId,
        status: 'submitted',
        score,
        total: sqs.length,
        percent: sqs.length
          ? Math.round((score / sqs.length) * 1000) / 10
          : 0,
        by_unit: [...byUnit].map(([unit, v]) => ({ unit, ...v })),
      },
    }
  }

  public async result(userId: string, testId: string) {
    logger.info(`Test Result Service`, { __filename })
    const session = this.repo.getSession(testId)
    if (!session || session.user_id !== userId) {
      throw new AppError(404, 'Test not found', ERROR_CODES.NOT_FOUND)
    }
    const sqs = this.repo.sessionQuestions(testId)
    const submitted = session.status === 'submitted'

    const questions = sqs.map((q) => {
      const v = this.repo.templateView(q.template_id)
      const base = {
        q_no: q.ord,
        template_id: q.template_id,
        unit: q.unit,
        statement: v?.statement || '',
        options: v?.options || [],
      }
      if (!submitted) return base // mock still running: no answers leaked
      return {
        ...base,
        your_label: q.selected_label,
        correct_label: q.correct_label,
        is_correct: q.is_correct === 1,
        solution: v?.solution || '',
      }
    })

    const byUnit = new Map<string, { attempted: number; correct: number }>()
    for (const q of sqs) {
      const e = byUnit.get(q.unit) || { attempted: 0, correct: 0 }
      if (q.selected_label) e.attempted++
      if (q.is_correct === 1) e.correct++
      byUnit.set(q.unit, e)
    }

    return {
      message: 'Test result',
      code: ERROR_CODES.SUCCESS,
      data: {
        test_id: testId,
        status: session.status,
        score: session.score ?? 0,
        total: session.total_questions,
        percent: submitted && session.total_questions
          ? Math.round(((session.score ?? 0) / session.total_questions) *
              1000) / 10
          : 0,
        by_unit: [...byUnit].map(([unit, v]) => ({ unit, ...v })),
        questions,
      },
    }
  }

  public async list(userId: string) {
    logger.info(`List Tests Service`, { __filename })
    const rows = this.repo.listSessions(userId)
    return {
      message: 'Tests fetched',
      code: ERROR_CODES.SUCCESS,
      data: rows.map((s) => ({
        test_id: s.id,
        subject: s.subject,
        class_level: s.class_level,
        total: s.total_questions,
        status: s.status,
        score: s.score,
        percent:
          s.status === 'submitted' && s.total_questions
            ? Math.round(((s.score ?? 0) / s.total_questions) * 1000) / 10
            : null,
        created_at: s.created_at,
        submitted_at: s.submitted_at,
      })),
    }
  }
}

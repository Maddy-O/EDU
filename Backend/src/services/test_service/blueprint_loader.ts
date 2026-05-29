import fs from 'fs'
import path from 'path'
import { ERROR_CODES } from '@src/constants'
import { IBlueprint } from '@src/interfaces'
import { logger } from '@src/logger'
import { AppError } from '@src/middlewares'

// Blueprints are authored in data/mock_blueprints/*.json at the repo
// root. The Python tooling (scripts/mock_paper_gen.py, scripts/
// export_mock_paper_pdf.py) reads the same files — they are the
// single source of truth for what a mock paper looks like.
//
// On disk:
//   <repo>/data/mock_blueprints/cbse_c10_math.json
//   <repo>/data/mock_blueprints/jee_main_foundation.json
//   ...
//
// The server runs from <repo>/server so we resolve up one directory.

const BLUEPRINTS_DIR = path.resolve(
  process.cwd(), '..', 'data', 'mock_blueprints',
)

// Sanitise to defend against filesystem traversal — Joi already
// restricts blueprint_id to [a-z0-9_-]+ but this is a second line.
function safeId(id: string): string {
  if (!/^[a-z0-9_\-]+$/.test(id)) {
    throw new AppError(400, `Invalid blueprint id: ${id}`,
      ERROR_CODES.BAD_REQUEST)
  }
  return id
}

// Filenames use underscores (cbse_c10_science.json) but blueprint
// `id` fields use hyphens (cbse-c10-science). Read every JSON in the
// dir once, map by id → path.
function scanIndex(): Map<string, string> {
  const idx = new Map<string, string>()
  if (!fs.existsSync(BLUEPRINTS_DIR)) return idx
  for (const f of fs.readdirSync(BLUEPRINTS_DIR)) {
    if (!f.endsWith('.json')) continue
    try {
      const raw = fs.readFileSync(path.join(BLUEPRINTS_DIR, f), 'utf8')
      const bp = JSON.parse(raw) as IBlueprint
      if (bp.id) idx.set(bp.id, path.join(BLUEPRINTS_DIR, f))
    } catch (err) {
      logger.warn(`Skipped malformed blueprint ${f}: ${err}`,
        { __filename })
    }
  }
  return idx
}

export function loadBlueprint(id: string): IBlueprint {
  const safe = safeId(id)
  const idx = scanIndex()
  let fp = idx.get(safe)
  // Fallback: try a literal <id>.json file too (handles future
  // blueprints whose filename happens to match the id directly).
  if (!fp) {
    const literal = path.join(BLUEPRINTS_DIR, `${safe}.json`)
    if (fs.existsSync(literal)) fp = literal
  }
  if (!fp) {
    throw new AppError(404,
      `Blueprint not found: ${id}`, ERROR_CODES.NOT_FOUND)
  }
  try {
    const raw = fs.readFileSync(fp, 'utf8')
    return JSON.parse(raw) as IBlueprint
  } catch (err) {
    logger.error(`Failed to parse blueprint ${id}: ${err}`,
      { __filename })
    throw new AppError(500, `Failed to load blueprint ${id}`,
      ERROR_CODES.INTERNAL)
  }
}

export function listBlueprints(): {
  id: string; name: string; exam_pattern: string; class_level: number;
  subject_label: string; total_questions: number; total_marks: number;
  duration_minutes: number;
}[] {
  if (!fs.existsSync(BLUEPRINTS_DIR)) {
    logger.warn(`Blueprint dir missing at ${BLUEPRINTS_DIR}`,
      { __filename })
    return []
  }
  const out: ReturnType<typeof listBlueprints> = []
  for (const f of fs.readdirSync(BLUEPRINTS_DIR)) {
    if (!f.endsWith('.json')) continue
    try {
      const raw = fs.readFileSync(path.join(BLUEPRINTS_DIR, f), 'utf8')
      const bp = JSON.parse(raw) as IBlueprint
      out.push({
        id: bp.id,
        name: bp.name,
        exam_pattern: bp.exam_pattern,
        class_level: bp.class_level,
        subject_label: bp.subject_label,
        total_questions: bp.total_questions,
        total_marks: bp.total_marks,
        duration_minutes: bp.duration_minutes,
      })
    } catch (err) {
      logger.warn(`Skipped malformed blueprint ${f}: ${err}`,
        { __filename })
    }
  }
  out.sort((a, b) => a.id.localeCompare(b.id))
  return out
}

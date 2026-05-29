import { useSQLiteContext } from 'expo-sqlite';
import { Chapter, Topic, Question, PracticeMode } from '@/types';
import { presentOptions } from '@/utils/presentOptions';

// Foundation mode: difficulty 1–4. Competitive: difficulty 5 only.
const MODE_RANGE: Record<PracticeMode, [number, number]> = {
  foundation: [1, 4],
  competitive: [5, 5],
};

interface TemplateRow {
  id: string;
  topic_id: string;
  difficulty: number;
  spec_json: string;
}

interface RawSpec {
  type?: string;
  _verified_v1?: boolean;
  statement?: string;
  solution?: string;
  options?: { value: unknown; is_correct?: boolean }[];
}

function rowToQuestion(row: TemplateRow): Question | null {
  let spec: RawSpec;
  try {
    spec = JSON.parse(row.spec_json);
  } catch {
    return null;
  }
  if (spec.type !== 'static' || !spec._verified_v1) return null;
  if (!spec.statement || !Array.isArray(spec.options) || spec.options.length !== 4) return null;
  if (!spec.options.some((o) => o.is_correct)) return null;

  const { options, correctLabel } = presentOptions(row.id, spec.options);
  return {
    id: row.id,
    text: spec.statement,
    options: options.map((o) => ({ id: o.label, text: o.value })),
    correct_option_id: correctLabel,
    explanation: spec.solution,
    difficulty: row.difficulty,
  };
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function useLocalDb() {
  const db = useSQLiteContext();

  async function getChapters(subject: string, classLevel: number): Promise<Chapter[]> {
    const rows = await db.getAllAsync<{ chapter: string; topic_count: number }>(
      `SELECT t.chapter,
              COUNT(DISTINCT t.id) AS topic_count
       FROM topics t
       LEFT JOIN templates tmpl ON tmpl.topic_id = t.id
       WHERE t.class_level = ? AND t.subject = ?
       GROUP BY t.chapter
       HAVING SUM(CASE WHEN tmpl.status IN ('approved','published') THEN 1 ELSE 0 END) > 0
       ORDER BY t.chapter`,
      [classLevel, subject],
    );
    return rows.map((r) => ({ name: r.chapter, topic_count: r.topic_count }));
  }

  async function getTopicsInChapter(
    subject: string,
    chapter: string,
    classLevel: number,
  ): Promise<Topic[]> {
    const rows = await db.getAllAsync<{
      id: string;
      name: string;
      chapter: string;
      subject: string;
      template_count: number;
    }>(
      `SELECT t.id, t.name, t.chapter, t.subject,
              COUNT(CASE WHEN tmpl.status IN ('approved','published') THEN tmpl.id END) AS template_count
       FROM topics t
       LEFT JOIN templates tmpl ON tmpl.topic_id = t.id
       WHERE t.class_level = ? AND t.subject = ? AND t.chapter = ?
       GROUP BY t.id
       HAVING template_count > 0
       ORDER BY t.name`,
      [classLevel, subject, chapter],
    );
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      chapter: r.chapter,
      subject: r.subject,
      question_count: r.template_count,
    }));
  }

  async function getQuestions(
    topicId: string,
    mode: PracticeMode,
    limit = 50,
    setIndex?: number,
  ): Promise<Question[]> {
    const [lo, hi] = MODE_RANGE[mode];
    const rows = await db.getAllAsync<TemplateRow>(
      `SELECT id, topic_id, difficulty, spec_json
       FROM templates
       WHERE topic_id = ?
         AND status IN ('approved','published')
         AND difficulty BETWEEN ? AND ?`,
      [topicId, lo, hi],
    );

    const questions = rows.map(rowToQuestion).filter((q): q is Question => q !== null);
    const shuffled = shuffle(questions);

    if (setIndex !== undefined) {
      const SET_SIZE = 5;
      const start = (setIndex - 1) * SET_SIZE;
      return shuffled.slice(start, start + SET_SIZE);
    }
    return shuffled.slice(0, limit);
  }

  async function countQuestions(topicId: string, mode: PracticeMode): Promise<number> {
    const [lo, hi] = MODE_RANGE[mode];
    const row = await db.getFirstAsync<{ c: number }>(
      `SELECT COUNT(*) AS c
       FROM templates
       WHERE topic_id = ?
         AND status IN ('approved','published')
         AND difficulty BETWEEN ? AND ?`,
      [topicId, lo, hi],
    );
    return row?.c ?? 0;
  }

  return { getChapters, getTopicsInChapter, getQuestions, countQuestions };
}

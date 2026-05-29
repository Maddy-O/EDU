import type Database from 'better-sqlite3'
import { logger } from '@src/logger'

// App-owned mock-test tables (created IF NOT EXISTS, like the auth
// schema). Note: user_id is intentionally NOT foreign-keyed to a
// `users(id)` table in this DB — account data lives in MongoDB now,
// so the SQLite `users` table (which exists historically but is no
// longer populated) cannot be used as a referential target. We treat
// user_id as an opaque string here.
const TEST_SCHEMA = `
CREATE TABLE IF NOT EXISTS test_sessions (
    id              TEXT PRIMARY KEY,
    user_id         TEXT NOT NULL,
    subject         TEXT NOT NULL,
    class_level     INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    status          TEXT NOT NULL DEFAULT 'in_progress',
    score           INTEGER,
    created_at      TEXT NOT NULL,
    submitted_at    TEXT,
    blueprint_id    TEXT
);

CREATE TABLE IF NOT EXISTS test_session_questions (
    session_id     TEXT NOT NULL REFERENCES test_sessions(id),
    ord            INTEGER NOT NULL,
    template_id    TEXT NOT NULL,
    topic_id       TEXT NOT NULL,
    unit           TEXT NOT NULL,
    correct_label  TEXT NOT NULL,
    selected_label TEXT,
    is_correct     INTEGER,
    PRIMARY KEY (session_id, template_id)
);

CREATE TABLE IF NOT EXISTS user_template_history (
    user_id      TEXT NOT NULL,
    template_id  TEXT NOT NULL,
    last_seen_at TEXT NOT NULL,
    times_seen   INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (user_id, template_id)
);

CREATE INDEX IF NOT EXISTS idx_test_sessions_user
    ON test_sessions(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_tsq_session
    ON test_session_questions(session_id, ord);
CREATE INDEX IF NOT EXISTS idx_history_user
    ON user_template_history(user_id, last_seen_at);
`

// Drop the stale `user_id → users(id)` FK on an existing
// test_sessions table (pre-Mongo migration). Idempotent: only
// rebuilds if the FK is still there.
function dropStaleUserFkOnTestSessions(db: Database.Database) {
  const fks = db
    .prepare(`PRAGMA foreign_key_list(test_sessions)`)
    .all() as { table: string; from: string }[]
  const hasStaleFk = fks.some(
    (fk) => fk.table === 'users' && fk.from === 'user_id',
  )
  if (!hasStaleFk) return

  // Rebuild the table preserving all rows + the new blueprint_id
  // column (which we just added in the CREATE above for fresh DBs).
  // Use defer_foreign_keys so the rebuild itself doesn't trip the FK.
  db.pragma('foreign_keys = OFF')
  const tx = db.transaction(() => {
    const cols = db
      .prepare(`PRAGMA table_info(test_sessions)`)
      .all() as { name: string }[]
    const hasBlueprintId = cols.some((c) => c.name === 'blueprint_id')
    const colList = hasBlueprintId
      ? 'id, user_id, subject, class_level, total_questions, status,' +
        ' score, created_at, submitted_at, blueprint_id'
      : 'id, user_id, subject, class_level, total_questions, status,' +
        ' score, created_at, submitted_at'
    db.exec(`
      CREATE TABLE test_sessions_new (
          id              TEXT PRIMARY KEY,
          user_id         TEXT NOT NULL,
          subject         TEXT NOT NULL,
          class_level     INTEGER NOT NULL,
          total_questions INTEGER NOT NULL,
          status          TEXT NOT NULL DEFAULT 'in_progress',
          score           INTEGER,
          created_at      TEXT NOT NULL,
          submitted_at    TEXT,
          blueprint_id    TEXT
      );
      INSERT INTO test_sessions_new (${colList})
      SELECT ${colList} FROM test_sessions;
      DROP TABLE test_sessions;
      ALTER TABLE test_sessions_new RENAME TO test_sessions;
      CREATE INDEX IF NOT EXISTS idx_test_sessions_user
          ON test_sessions(user_id, created_at);
    `)
  })
  try {
    tx()
    logger.info('Rebuilt test_sessions without stale users(id) FK',
      { __filename })
  } finally {
    db.pragma('foreign_keys = ON')
  }
}

export const initTestSchema = (db: Database.Database): void => {
  try {
    db.exec(TEST_SCHEMA)
    // Idempotent migration: add blueprint_id column if missing on an
    // older table that we did NOT rebuild below.
    const cols = db
      .prepare(`PRAGMA table_info(test_sessions)`)
      .all() as { name: string }[]
    if (!cols.some((c) => c.name === 'blueprint_id')) {
      db.exec(`ALTER TABLE test_sessions ADD COLUMN blueprint_id TEXT`)
      logger.info('Added blueprint_id column to test_sessions',
        { __filename })
    }
    // Rebuild test_sessions to drop the obsolete users(id) FK if a
    // prior server build created it. This is what was causing
    // `FOREIGN KEY constraint failed` on createSession.
    dropStaleUserFkOnTestSessions(db)
    logger.info(
      'Test schema ensured (test_sessions, test_session_questions, ' +
      'user_template_history)',
      { __filename })
  } catch (err) {
    logger.error(`Error ensuring test schema: ${err}`, { __filename })
    throw err
  }
}

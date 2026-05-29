import type Database from 'better-sqlite3'
import { logger } from '@src/logger'

// App-owned auth tables. The content tables (topics/templates/...) are
// written by the Python engine; these are owned by the Node API. Created
// with IF NOT EXISTS so they coexist safely with mcq/db.py:init_db (which
// only ever touches content tables) and survive content regeneration.
const AUTH_SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name          TEXT,
    role_name     TEXT NOT NULL DEFAULT 'student',
    created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id         TEXT PRIMARY KEY,
    user_id    TEXT NOT NULL REFERENCES users(id),
    token_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    revoked    INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_refresh_token_hash ON refresh_tokens(token_hash);
CREATE INDEX IF NOT EXISTS idx_refresh_user ON refresh_tokens(user_id);
`

export const initAuthSchema = (db: Database.Database): void => {
  try {
    db.exec(AUTH_SCHEMA)
    logger.info('Auth schema ensured (users, refresh_tokens)', { __filename })
  } catch (err) {
    logger.error(`Error ensuring auth schema: ${err}`, { __filename })
    throw err
  }
}

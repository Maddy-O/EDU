import path from 'path'
import Database from 'better-sqlite3'
import { logger } from '@src/logger'
import { EnvLocals } from '@src/providers'
import { initTestSchema } from './test_schema'

let db: Database.Database | null = null

// Connects (read-mostly) to the SQLite content DB the Python engine writes.
// Account data (users + refresh tokens) no longer lives here — it moved to
// the local MongoDB (see mongo_connection.ts). This file now only owns the
// content DB and the app's test-session tables.
export const connectDatabase = (): Database.Database => {
  if (db) return db
  const envLocals = new EnvLocals()
  const dbPath = path.resolve(process.cwd(), envLocals.getDbPath)
  try {
    db = new Database(dbPath, { fileMustExist: false })
    db.pragma('journal_mode = WAL')
    db.pragma('busy_timeout = 5000')
    db.pragma('foreign_keys = ON')
    logger.info(`Database Connected Successfully at ${dbPath}`, { __filename })
    initTestSchema(db)
    return db
  } catch (err) {
    logger.error(`Error connecting to SQLite DB at ${dbPath}: ${err}`, { __filename })
    throw err
  }
}

export const getDb = (): Database.Database => {
  if (!db) return connectDatabase()
  return db
}

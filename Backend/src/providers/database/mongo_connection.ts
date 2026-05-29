import { Db, MongoClient } from 'mongodb'
import { logger } from '@src/logger'
import { EnvLocals } from '@src/providers'

let client: MongoClient | null = null
let mongoDb: Db | null = null

// Owns the app's account data (users + refresh_tokens) in a local MongoDB.
// Content tables (topics/templates/...) stay in SQLite, written by the
// Python engine. Indexes are ensured once on first connect so email
// uniqueness and token lookups are enforced by Mongo itself.
export const connectMongo = async (): Promise<Db> => {
  if (mongoDb) return mongoDb
  const env = new EnvLocals()
  const uri = env.getMongoUri
  try {
    client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 })
    await client.connect()
    mongoDb = client.db(env.getMongoDbName)

    await mongoDb.collection('users').createIndex({ email: 1 }, { unique: true })
    await mongoDb.collection('refresh_tokens').createIndex({ token_hash: 1 })
    await mongoDb.collection('refresh_tokens').createIndex({ user_id: 1 })
    await mongoDb.collection('email_otps').createIndex({ email: 1 }, { unique: true })
    await mongoDb.collection('users').createIndex({ username: 1 }, { unique: true })
    await mongoDb
      .collection('password_reset_tokens')
      .createIndex({ token_hash: 1 })
    await mongoDb
      .collection('practice_sessions')
      .createIndex({ user_id: 1, completed_at: 1 })
    await mongoDb.collection('practice_sessions').createIndex({ user_id: 1, topic_id: 1 })
    await mongoDb.collection('users').createIndex({ class: 1, score: -1, created_at: 1 })

    logger.info(`MongoDB Connected Successfully at ${uri}/${env.getMongoDbName}`, {
      __filename,
    })
    return mongoDb
  } catch (err) {
    logger.error(`Error connecting to MongoDB at ${uri}: ${err}`, { __filename })
    throw err
  }
}

export const getMongo = (): Db => {
  if (!mongoDb) {
    throw new Error('MongoDB not connected yet — call connectMongo() on boot')
  }
  return mongoDb
}

export const closeMongo = async (): Promise<void> => {
  if (client) {
    await client.close()
    client = null
    mongoDb = null
  }
}

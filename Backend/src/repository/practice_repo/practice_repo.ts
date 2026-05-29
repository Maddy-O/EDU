import { Collection } from 'mongodb'
import { LeaderboardFilter, PracticeMode } from '@src/constants'
import {
  ILeaderboardEntry,
  IPracticeProgressRow,
  IPracticeSessionRow,
  IUserRow,
} from '@src/interfaces'
import { logger } from '@src/logger'
import { getMongo } from '@src/providers'

const NO_MONGO_ID = { projection: { _id: 0 } }

export interface ILeaderboardScope {
  classLevel: number
  filter: LeaderboardFilter
  city: string | null
  school: string | null
}

export interface IStatsUpdate {
  scoreDelta: number
  answeredDelta: number
  correctDelta: number
  currentStreak: number
  lastSubmissionDate: string
}

export class PracticeRepository {
  private get users(): Collection<IUserRow> {
    return getMongo().collection<IUserRow>('users')
  }

  private get sessions(): Collection<IPracticeSessionRow> {
    return getMongo().collection<IPracticeSessionRow>('practice_sessions')
  }

  private get progress(): Collection<IPracticeProgressRow> {
    return getMongo().collection<IPracticeProgressRow>('practice_progress')
  }

  public async getProgress(
    userId: string,
    topicId: string,
    mode: PracticeMode,
  ): Promise<number> {
    try {
      const row = await this.progress.findOne(
        { user_id: userId, topic_id: topicId, mode },
        { projection: { _id: 0, sets_completed: 1 } },
      )
      return row?.sets_completed ?? 0
    } catch (err) {
      logger.error(`Error in Get Progress Repo Method ${err}`, { __filename })
      throw err
    }
  }

  // Advance a user's set progress to the higher of (existing, setIndex).
  // Returns the new sets_completed value.
  public async advanceProgress(
    userId: string,
    topicId: string,
    mode: PracticeMode,
    setIndex: number,
  ): Promise<number> {
    try {
      const now = new Date().toISOString()
      await this.progress.updateOne(
        { user_id: userId, topic_id: topicId, mode },
        {
          $max: { sets_completed: setIndex },
          $set: { updated_at: now },
          $setOnInsert: { user_id: userId, topic_id: topicId, mode },
        },
        { upsert: true },
      )
      const row = await this.progress.findOne(
        { user_id: userId, topic_id: topicId, mode },
        { projection: { _id: 0, sets_completed: 1 } },
      )
      return row?.sets_completed ?? setIndex
    } catch (err) {
      logger.error(`Error in Advance Progress Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async insertSession(row: IPracticeSessionRow): Promise<void> {
    try {
      await this.sessions.insertOne({ ...row })
    } catch (err) {
      logger.error(`Error in Insert Session Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async applyStatsUpdate(
    userId: string,
    update: IStatsUpdate,
  ): Promise<void> {
    try {
      await this.users.updateOne(
        { id: userId },
        {
          $inc: {
            score: update.scoreDelta,
            total_answered: update.answeredDelta,
            total_correct: update.correctDelta,
          },
          $set: {
            current_streak: update.currentStreak,
            last_submission_date: update.lastSubmissionDate,
          },
        },
      )
    } catch (err) {
      logger.error(`Error in Apply Stats Update Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async rankForUser(userId: string, classLevel: number): Promise<number> {
    try {
      const user = await this.users.findOne({ id: userId }, NO_MONGO_ID)
      const myScore = user?.score ?? 0
      const myCreatedAt = user?.created_at ?? new Date().toISOString()
      const ahead = await this.users.countDocuments({
        class: classLevel,
        $or: [
          { score: { $gt: myScore } },
          { score: myScore, created_at: { $lt: myCreatedAt } },
        ],
      })
      return ahead + 1
    } catch (err) {
      logger.error(`Error in Rank For User Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async questionsAnsweredOn(
    userId: string,
    isoDate: string,
  ): Promise<number> {
    try {
      const start = `${isoDate}T00:00:00.000Z`
      const end = `${isoDate}T23:59:59.999Z`
      const res = await this.sessions
        .aggregate<{ total: number }>([
          { $match: { user_id: userId, completed_at: { $gte: start, $lte: end } } },
          { $group: { _id: null, total: { $sum: '$total' } } },
        ])
        .toArray()
      return res[0]?.total ?? 0
    } catch (err) {
      logger.error(`Error in Questions Today Repo Method ${err}`, { __filename })
      throw err
    }
  }

  // Aggregate every session for a user grouped by topic so the Progress
  // screen can compute per-subject totals after enriching with topic.subject.
  public async aggregateByTopic(userId: string): Promise<
    { topic_id: string; answered: number; correct: number; sessions: number }[]
  > {
    try {
      const rows = await this.sessions
        .aggregate<{
          _id: string
          answered: number
          correct: number
          sessions: number
        }>([
          { $match: { user_id: userId } },
          {
            $group: {
              _id: '$topic_id',
              answered: { $sum: '$total' },
              correct: { $sum: '$score' },
              sessions: { $sum: 1 },
            },
          },
        ])
        .toArray()
      return rows.map((r) => ({
        topic_id: r._id,
        answered: r.answered,
        correct: r.correct,
        sessions: r.sessions,
      }))
    } catch (err) {
      logger.error(`Error in Aggregate By Topic Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async recentSessions(
    userId: string,
    limit: number,
  ): Promise<IPracticeSessionRow[]> {
    try {
      return await this.sessions
        .find({ user_id: userId }, { projection: { _id: 0 } })
        .sort({ completed_at: -1 })
        .limit(limit)
        .toArray()
    } catch (err) {
      logger.error(`Error in Recent Sessions Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async topicsCompletedCount(userId: string): Promise<number> {
    try {
      const ids = await this.sessions.distinct('topic_id', { user_id: userId })
      return ids.length
    } catch (err) {
      logger.error(`Error in Topics Completed Repo Method ${err}`, { __filename })
      throw err
    }
  }

  private scopeFilter(scope: ILeaderboardScope): Record<string, unknown> {
    const filter: Record<string, unknown> = { class: scope.classLevel }
    if (scope.filter === LeaderboardFilter.CITY) filter.city = scope.city
    if (scope.filter === LeaderboardFilter.SCHOOL) filter.school_name = scope.school
    return filter
  }

  public async leaderboardTotal(scope: ILeaderboardScope): Promise<number> {
    try {
      return await this.users.countDocuments(this.scopeFilter(scope))
    } catch (err) {
      logger.error(`Error in Leaderboard Total Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async leaderboardEntries(
    scope: ILeaderboardScope,
    page: number,
    limit: number,
  ): Promise<ILeaderboardEntry[]> {
    try {
      const skip = (page - 1) * limit
      const rows = await this.users
        .find(this.scopeFilter(scope), {
          projection: {
            _id: 0,
            id: 1,
            name: 1,
            username: 1,
            school_name: 1,
            city: 1,
            score: 1,
            total_answered: 1,
            total_correct: 1,
            created_at: 1,
          },
        })
        .sort({ score: -1, created_at: 1 })
        .skip(skip)
        .limit(limit)
        .toArray()
      return rows.map((u, idx) => {
        const answered = (u as any).total_answered ?? 0
        const correct = (u as any).total_correct ?? 0
        const accuracy = answered === 0 ? 0 : Math.round((correct / answered) * 100)
        return {
          rank: skip + idx + 1,
          user_id: u.id,
          name: u.name,
          username: u.username,
          school_name: u.school_name,
          city: u.city,
          score: (u as any).score ?? 0,
          accuracy,
        }
      })
    } catch (err) {
      logger.error(`Error in Leaderboard Entries Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async rankWithinScope(
    userId: string,
    scope: ILeaderboardScope,
  ): Promise<number> {
    try {
      const user = await this.users.findOne({ id: userId }, NO_MONGO_ID)
      if (!user) return 0
      const myScore = (user as any).score ?? 0
      const myCreatedAt = user.created_at
      const ahead = await this.users.countDocuments({
        ...this.scopeFilter(scope),
        $or: [
          { score: { $gt: myScore } },
          { score: myScore, created_at: { $lt: myCreatedAt } },
        ],
      })
      return ahead + 1
    } catch (err) {
      logger.error(`Error in Rank Within Scope Repo Method ${err}`, { __filename })
      throw err
    }
  }
}

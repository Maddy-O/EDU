import { Collection } from 'mongodb'
import {
  IEmailOtpRow,
  IPasswordResetTokenRow,
  IRefreshTokenRow,
  IUpdateProfileBody,
  IUserRow,
} from '@src/interfaces'
import { logger } from '@src/logger'
import { getMongo } from '@src/providers'

// Only layer that touches the store. Owns the app's account data in the
// local MongoDB: `users` and `refresh_tokens` collections. Documents use
// our own string `id`; Mongo's `_id` is projected out so callers only ever
// see the IUserRow / IRefreshTokenRow shapes.
const NO_MONGO_ID = { projection: { _id: 0 } }

export class AuthRepository {
  private get users(): Collection<IUserRow> {
    return getMongo().collection<IUserRow>('users')
  }

  private get refreshTokens(): Collection<IRefreshTokenRow> {
    return getMongo().collection<IRefreshTokenRow>('refresh_tokens')
  }

  private get emailOtps(): Collection<IEmailOtpRow> {
    return getMongo().collection<IEmailOtpRow>('email_otps')
  }

  private get passwordResetTokens(): Collection<IPasswordResetTokenRow> {
    return getMongo().collection<IPasswordResetTokenRow>('password_reset_tokens')
  }

  public async findByUsername(username: string): Promise<IUserRow | undefined> {
    try {
      const doc = await this.users.findOne({ username }, NO_MONGO_ID)
      return doc ?? undefined
    } catch (err) {
      logger.error(`Error in Find By Username Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async updateProfile(
    userId: string,
    fields: IUpdateProfileBody,
  ): Promise<IUserRow | undefined> {
    logger.info(`Update Profile Repo method starts`, { __filename })
    try {
      const res = await this.users.findOneAndUpdate(
        { id: userId },
        { $set: { ...fields } },
        { returnDocument: 'after', projection: { _id: 0 } },
      )
      return res ?? undefined
    } catch (err) {
      logger.error(`Error in Update Profile Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async insertResetToken(row: IPasswordResetTokenRow): Promise<void> {
    try {
      await this.passwordResetTokens.insertOne({ ...row })
    } catch (err) {
      logger.error(`Error in Insert Reset Token Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async findResetByHash(
    tokenHash: string,
  ): Promise<IPasswordResetTokenRow | undefined> {
    try {
      const doc = await this.passwordResetTokens.findOne(
        { token_hash: tokenHash },
        NO_MONGO_ID,
      )
      return doc ?? undefined
    } catch (err) {
      logger.error(`Error in Find Reset By Hash Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async markResetTokenUsed(id: string): Promise<void> {
    try {
      await this.passwordResetTokens.updateOne({ id }, { $set: { used: 1 } })
    } catch (err) {
      logger.error(`Error in Mark Reset Token Used Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async createUser(row: IUserRow): Promise<void> {
    logger.info(`Create User Repo method starts`, { __filename })
    try {
      await this.users.insertOne({ ...row })
    } catch (err) {
      logger.error(`Error in Create User Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async findByEmail(email: string): Promise<IUserRow | undefined> {
    try {
      const doc = await this.users.findOne({ email }, NO_MONGO_ID)
      return doc ?? undefined
    } catch (err) {
      logger.error(`Error in Find By Email Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async findById(id: string): Promise<IUserRow | undefined> {
    try {
      const doc = await this.users.findOne({ id }, NO_MONGO_ID)
      return doc ?? undefined
    } catch (err) {
      logger.error(`Error in Find By Id Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async updatePasswordByEmail(
    email: string,
    passwordHash: string,
  ): Promise<boolean> {
    logger.info(`Update Password Repo method starts`, { __filename })
    try {
      const res = await this.users.updateOne(
        { email },
        { $set: { password_hash: passwordHash } },
      )
      return res.matchedCount > 0
    } catch (err) {
      logger.error(`Error in Update Password Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async setUserVerified(email: string): Promise<boolean> {
    logger.info(`Set User Verified Repo method starts`, { __filename })
    try {
      const res = await this.users.updateOne(
        { email },
        { $set: { is_verified: 1 } },
      )
      return res.matchedCount > 0
    } catch (err) {
      logger.error(`Error in Set User Verified Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async upsertOtp(row: IEmailOtpRow): Promise<void> {
    logger.info(`Upsert OTP Repo method starts`, { __filename })
    try {
      await this.emailOtps.replaceOne({ email: row.email }, { ...row }, { upsert: true })
    } catch (err) {
      logger.error(`Error in Upsert OTP Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async findOtpByEmail(email: string): Promise<IEmailOtpRow | undefined> {
    try {
      const doc = await this.emailOtps.findOne({ email }, NO_MONGO_ID)
      return doc ?? undefined
    } catch (err) {
      logger.error(`Error in Find OTP By Email Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async incrementOtpAttempts(email: string): Promise<void> {
    try {
      await this.emailOtps.updateOne({ email }, { $inc: { attempts: 1 } })
    } catch (err) {
      logger.error(`Error in Increment OTP Attempts Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async deleteOtpByEmail(email: string): Promise<void> {
    try {
      await this.emailOtps.deleteOne({ email })
    } catch (err) {
      logger.error(`Error in Delete OTP By Email Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async insertRefreshToken(row: IRefreshTokenRow): Promise<void> {
    try {
      await this.refreshTokens.insertOne({ ...row })
    } catch (err) {
      logger.error(`Error in Insert Refresh Token Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async findRefreshByHash(
    tokenHash: string,
  ): Promise<IRefreshTokenRow | undefined> {
    try {
      const doc = await this.refreshTokens.findOne(
        { token_hash: tokenHash },
        NO_MONGO_ID,
      )
      return doc ?? undefined
    } catch (err) {
      logger.error(`Error in Find Refresh By Hash Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async revokeRefreshTokenById(id: string): Promise<void> {
    try {
      await this.refreshTokens.updateOne({ id }, { $set: { revoked: 1 } })
    } catch (err) {
      logger.error(`Error in Revoke Refresh Token Repo Method ${err}`, { __filename })
      throw err
    }
  }

  public async revokeAllForUser(userId: string): Promise<void> {
    try {
      await this.refreshTokens.updateMany(
        { user_id: userId, revoked: 0 },
        { $set: { revoked: 1 } },
      )
    } catch (err) {
      logger.error(`Error in Revoke All For User Repo Method ${err}`, { __filename })
      throw err
    }
  }
}

import crypto from 'crypto'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { OAuth2Client } from 'google-auth-library'
import { ERROR_CODES } from '@src/constants'
import {
  IAuthUser,
  IForgotPasswordBody,
  IGoogleAuthBody,
  ILoginBody,
  IResendOtpBody,
  IResetPasswordBody,
  ISignupBody,
  ITokenPair,
  IUserRow,
  IVerifyOtpBody,
} from '@src/interfaces'
import { logger } from '@src/logger'
import { AppError } from '@src/middlewares'
import { EnvLocals, Mailer } from '@src/providers'
import { AuthRepository } from '@src/repository'

export class AuthService {
  authRepo = new AuthRepository()
  env = new EnvLocals()
  mailer = new Mailer()
  googleClient = new OAuth2Client(this.env.getGoogleClientId)

  private toAuthUser(u: IUserRow): IAuthUser {
    return {
      id: u.id,
      name: u.name,
      username: u.username,
      email: u.email,
      class: u.class,
      school_name: u.school_name,
      city: u.city,
      plan: u.plan,
      avatar_url: u.avatar_url,
      created_at: u.created_at,
    }
  }

  private isProfileComplete(u: IUserRow): boolean {
    return (
      !!u.username &&
      u.class !== null &&
      u.class !== undefined &&
      !!u.school_name &&
      !!u.city
    )
  }

  private authData(user: IUserRow, tokens: ITokenPair) {
    return {
      user: this.toAuthUser(user),
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    }
  }

  private sha256(value: string): string {
    return crypto.createHash('sha256').update(value).digest('hex')
  }

  private async issueOtp(email: string): Promise<void> {
    const otp = crypto.randomInt(100000, 1000000).toString()
    const now = new Date()
    const expiresAt = new Date(
      now.getTime() + this.env.getOtpExpiresMinutes * 60 * 1000,
    )
    await this.authRepo.upsertOtp({
      email,
      otp_hash: this.sha256(otp),
      expires_at: expiresAt.toISOString(),
      attempts: 0,
      created_at: now.toISOString(),
    })
    await this.mailer.sendOtpEmail(email, otp)
  }

  private async issueTokens(user: IUserRow): Promise<ITokenPair> {
    const accessToken = jwt.sign(
      { id: user.id, role_name: user.role_name },
      this.env.getJwtSecret,
      { expiresIn: this.env.getJwtAccessExpiresIn } as jwt.SignOptions,
    )
    const decoded = jwt.decode(accessToken) as { exp: number; iat: number }
    const accessTokenExpiresIn = decoded.exp - decoded.iat

    const rawRefresh = crypto.randomBytes(48).toString('hex')
    const now = new Date()
    const expiresAt = new Date(
      now.getTime() + this.env.getRefreshExpiresDays * 24 * 60 * 60 * 1000,
    )
    await this.authRepo.insertRefreshToken({
      id: crypto.randomUUID(),
      user_id: user.id,
      token_hash: this.sha256(rawRefresh),
      expires_at: expiresAt.toISOString(),
      revoked: 0,
      created_at: now.toISOString(),
    })

    return { accessToken, refreshToken: rawRefresh, accessTokenExpiresIn }
  }

  private async generateUniqueUsername(name: string): Promise<string> {
    const base =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 12) || 'user'
    for (let i = 0; i < 10; i++) {
      const suffix = crypto.randomBytes(2).toString('hex')
      const candidate = `${base}_${suffix}`.slice(0, 20)
      if (!(await this.authRepo.findByUsername(candidate))) {
        return candidate
      }
    }
    return `user_${crypto.randomBytes(4).toString('hex')}`
  }

  public async checkUsername(usernameValue: string) {
    logger.info(`Check Username Service method starts`, { __filename })
    const existing = await this.authRepo.findByUsername(usernameValue)
    return {
      message: 'Username availability checked',
      code: ERROR_CODES.SUCCESS,
      data: { available: !existing },
    }
  }

  public async signup(body: ISignupBody) {
    logger.info(`Signup Service method starts`, { __filename })
    const existingEmail = await this.authRepo.findByEmail(body.email)
    if (existingEmail && existingEmail.is_verified === 1) {
      throw new AppError(409, 'Email already registered', ERROR_CODES.CONFLICT)
    }
    const existingUsername = await this.authRepo.findByUsername(body.username)
    if (
      existingUsername &&
      (!existingEmail || existingUsername.id !== existingEmail.id)
    ) {
      throw new AppError(409, 'Username already taken', ERROR_CODES.CONFLICT)
    }
    const passwordHash = await bcrypt.hash(body.password, this.env.getBcryptSaltRounds)
    if (existingEmail) {
      await this.authRepo.updateProfile(existingEmail.id, {
        name: body.name,
        username: body.username,
        class: body.class,
        school_name: body.school_name,
        city: body.city,
      })
      await this.authRepo.updatePasswordByEmail(existingEmail.email, passwordHash)
    } else {
      const user: IUserRow = {
        id: crypto.randomUUID(),
        email: body.email,
        password_hash: passwordHash,
        name: body.name,
        username: body.username,
        class: body.class,
        school_name: body.school_name,
        city: body.city,
        phone: null,
        plan: 'free',
        avatar_url: null,
        role_name: 'student',
        auth_provider: 'email',
        is_verified: 0,
        is_suspended: 0,
        score: 0,
        total_answered: 0,
        total_correct: 0,
        current_streak: 0,
        last_submission_date: null,
        created_at: new Date().toISOString(),
      }
      await this.authRepo.createUser(user)
    }
    await this.issueOtp(body.email)
    return {
      message: 'Signup successful, an OTP has been sent to your email for verification',
      code: ERROR_CODES.SUCCESS,
      data: { email: body.email },
    }
  }

  public async verifyOtp(body: IVerifyOtpBody) {
    logger.info(`Verify OTP Service method starts`, { __filename })
    const row = await this.authRepo.findOtpByEmail(body.email)
    if (!row || new Date(row.expires_at) <= new Date()) {
      throw new AppError(
        400,
        'OTP is invalid or expired, please request a new one',
        ERROR_CODES.INVALID_REQUEST,
      )
    }
    if (row.attempts >= this.env.getOtpMaxAttempts) {
      await this.authRepo.deleteOtpByEmail(body.email)
      throw new AppError(
        429,
        'Too many incorrect attempts, please request a new OTP',
        ERROR_CODES.TOO_MANY_REQUESTS,
      )
    }
    if (this.sha256(body.otp) !== row.otp_hash) {
      await this.authRepo.incrementOtpAttempts(body.email)
      throw new AppError(400, 'Incorrect OTP', ERROR_CODES.INVALID_REQUEST)
    }
    const user = await this.authRepo.findByEmail(body.email)
    if (!user) {
      throw new AppError(400, 'User not found', ERROR_CODES.NOT_FOUND)
    }
    await this.authRepo.setUserVerified(body.email)
    await this.authRepo.deleteOtpByEmail(body.email)
    const verifiedUser: IUserRow = { ...user, is_verified: 1 }
    const tokens = await this.issueTokens(verifiedUser)
    return {
      message: 'Email verified successfully',
      code: ERROR_CODES.SUCCESS,
      data: this.authData(verifiedUser, tokens),
    }
  }

  public async resendOtp(body: IResendOtpBody) {
    logger.info(`Resend OTP Service method starts`, { __filename })
    const user = await this.authRepo.findByEmail(body.email)
    if (!user) {
      throw new AppError(
        400,
        'No account is registered with that email',
        ERROR_CODES.NOT_FOUND,
      )
    }
    if (user.is_verified === 1) {
      throw new AppError(400, 'Email is already verified', ERROR_CODES.BAD_REQUEST)
    }
    await this.issueOtp(body.email)
    return {
      message: 'A new OTP has been sent to your email',
      code: ERROR_CODES.SUCCESS,
      data: { email: body.email },
    }
  }

  public async login(body: ILoginBody) {
    logger.info(`Login Service method starts`, { __filename })
    const user = await this.authRepo.findByEmail(body.email)
    if (
      !user ||
      !user.password_hash ||
      !(await bcrypt.compare(body.password, user.password_hash))
    ) {
      throw new AppError(401, 'Invalid email or password', ERROR_CODES.UNAUTHORIZED)
    }
    if (user.is_suspended === 1) {
      throw new AppError(403, 'Account suspended', ERROR_CODES.UNAUTHORIZED)
    }
    if (user.is_verified !== 1) {
      throw new AppError(
        403,
        'Email not verified, please verify your email before logging in',
        ERROR_CODES.UNAUTHORIZED,
      )
    }
    const tokens = await this.issueTokens(user)
    return {
      message: 'Login successful',
      code: ERROR_CODES.SUCCESS,
      data: this.authData(user, tokens),
    }
  }

  public async googleAuth(body: IGoogleAuthBody) {
    logger.info(`Google Auth Service method starts`, { __filename })
    let payload
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken: body.id_token,
        audience: this.env.getGoogleClientId,
      })
      payload = ticket.getPayload()
    } catch (err) {
      logger.error(`Google token verification failed: ${err}`, { __filename })
      throw new AppError(401, 'Invalid Google token', ERROR_CODES.UNAUTHORIZED)
    }
    if (!payload || !payload.email) {
      throw new AppError(401, 'Invalid Google token', ERROR_CODES.UNAUTHORIZED)
    }
    const email = payload.email.toLowerCase()
    let user = await this.authRepo.findByEmail(email)
    let created = false
    if (user) {
      if (user.is_suspended === 1) {
        throw new AppError(403, 'Account suspended', ERROR_CODES.UNAUTHORIZED)
      }
    } else {
      user = {
        id: crypto.randomUUID(),
        email,
        password_hash: null,
        name: payload.name || email.split('@')[0],
        username: await this.generateUniqueUsername(payload.name || email),
        class: null,
        school_name: null,
        city: null,
        phone: null,
        plan: 'free',
        avatar_url: payload.picture || null,
        role_name: 'student',
        auth_provider: 'google',
        is_verified: 1,
        is_suspended: 0,
        score: 0,
        total_answered: 0,
        total_correct: 0,
        current_streak: 0,
        last_submission_date: null,
        created_at: new Date().toISOString(),
      }
      await this.authRepo.createUser(user)
      created = true
    }
    const tokens = await this.issueTokens(user)
    return {
      created,
      body: {
        message: created ? 'Account created' : 'Login successful',
        code: ERROR_CODES.SUCCESS,
        data: {
          ...this.authData(user, tokens),
          profile_complete: this.isProfileComplete(user),
        },
      },
    }
  }

  public async forgotPassword(body: IForgotPasswordBody) {
    logger.info(`Forgot Password Service method starts`, { __filename })
    const user = await this.authRepo.findByEmail(body.email)
    if (user && user.password_hash) {
      const rawToken = crypto.randomBytes(32).toString('hex')
      const now = new Date()
      const expiresAt = new Date(
        now.getTime() + this.env.getResetTokenExpiresMinutes * 60 * 1000,
      )
      await this.authRepo.insertResetToken({
        id: crypto.randomUUID(),
        user_id: user.id,
        token_hash: this.sha256(rawToken),
        expires_at: expiresAt.toISOString(),
        used: 0,
        created_at: now.toISOString(),
      })
      const resetLink = `${this.env.getAppResetUrlBase}?token=${rawToken}`
      await this.mailer.sendResetPasswordEmail(user.email, resetLink)
    }
    return {
      message: 'If this email exists, a reset link has been sent',
      code: ERROR_CODES.SUCCESS,
      data: null,
    }
  }

  public async resetPassword(body: IResetPasswordBody) {
    logger.info(`Reset Password Service method starts`, { __filename })
    const row = await this.authRepo.findResetByHash(this.sha256(body.token))
    if (!row || row.used === 1 || new Date(row.expires_at) <= new Date()) {
      throw new AppError(
        400,
        'Reset token invalid or expired',
        ERROR_CODES.BAD_REQUEST,
      )
    }
    const user = await this.authRepo.findById(row.user_id)
    if (!user) {
      throw new AppError(
        400,
        'Reset token invalid or expired',
        ERROR_CODES.BAD_REQUEST,
      )
    }
    const passwordHash = await bcrypt.hash(body.password, this.env.getBcryptSaltRounds)
    await this.authRepo.updatePasswordByEmail(user.email, passwordHash)
    await this.authRepo.markResetTokenUsed(row.id)
    await this.authRepo.revokeAllForUser(user.id)
    return {
      message: 'Password reset successful',
      code: ERROR_CODES.SUCCESS,
      data: null,
    }
  }

  public async refresh(rawRefresh: string) {
    logger.info(`Refresh Service method starts`, { __filename })
    const row = await this.authRepo.findRefreshByHash(this.sha256(rawRefresh))
    if (!row || row.revoked === 1 || new Date(row.expires_at) <= new Date()) {
      throw new AppError(
        401,
        'Refresh token invalid or expired',
        ERROR_CODES.UNAUTHORIZED,
      )
    }
    const user = await this.authRepo.findById(row.user_id)
    if (!user) {
      throw new AppError(
        401,
        'Refresh token invalid or expired',
        ERROR_CODES.UNAUTHORIZED,
      )
    }
    await this.authRepo.revokeRefreshTokenById(row.id)
    const tokens = await this.issueTokens(user)
    return {
      message: 'Token refreshed',
      code: ERROR_CODES.SUCCESS,
      data: {
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
      },
    }
  }

  public async logout(rawRefresh: string) {
    logger.info(`Logout Service method starts`, { __filename })
    const row = await this.authRepo.findRefreshByHash(this.sha256(rawRefresh))
    if (row && row.revoked === 0) {
      await this.authRepo.revokeRefreshTokenById(row.id)
    }
    return { message: 'Logged out', code: ERROR_CODES.SUCCESS, data: null }
  }

  public async me(userId: string) {
    logger.info(`Me Service method starts`, { __filename })
    const user = await this.authRepo.findById(userId)
    if (!user) {
      throw new AppError(401, 'Unauthorized', ERROR_CODES.UNAUTHORIZED)
    }
    return {
      message: 'User fetched successfully',
      code: ERROR_CODES.SUCCESS,
      data: this.toAuthUser(user),
    }
  }
}

import dotenv from 'dotenv'

dotenv.config()

export class EnvLocals {
  private readonly port = process.env.PORT || '8000'
  private readonly nodeEnv = process.env.NODE_ENV || 'DEVELOPMENT'
  private readonly dbPath = process.env.DB_PATH || '../data/mcq.db'
  private readonly mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017'
  private readonly mongoDbName = process.env.MONGO_DB_NAME || 'mcq_platform'
  private readonly jwtSecret = process.env.JWT_TOKEN_SECRET || ''
  private readonly jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d'
  // Short-lived access token; the app silently uses the refresh token to
  // get a new one without logging the student out.
  private readonly jwtAccessExpiresIn = process.env.JWT_ACCESS_EXPIRES_IN || '15m'
  private readonly refreshExpiresDays = Number(process.env.JWT_REFRESH_EXPIRES_DAYS || '30')
  private readonly bcryptSaltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || '10')
  private readonly groqApiKey = process.env.GROQ_API_KEY || ''
  private readonly groqModel = process.env.GROQ_MODEL || 'llama-3.1-8b-instant'
  private readonly smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com'
  private readonly smtpPort = Number(process.env.SMTP_PORT || '587')
  private readonly smtpUser = process.env.SMTP_USER || ''
  private readonly smtpPass = process.env.SMTP_PASS || ''
  private readonly smtpFrom = process.env.SMTP_FROM || 'MCQ Platform <no-reply@mcq-platform.local>'
  private readonly otpExpiresMinutes = Number(process.env.OTP_EXPIRES_MINUTES || '10')
  private readonly otpMaxAttempts = Number(process.env.OTP_MAX_ATTEMPTS || '5')
  private readonly googleClientId = process.env.GOOGLE_CLIENT_ID || ''
  private readonly resetTokenExpiresMinutes = Number(
    process.env.RESET_TOKEN_EXPIRES_MINUTES || '60',
  )
  private readonly appResetUrlBase =
    process.env.APP_RESET_URL_BASE || 'http://localhost:3000/reset-password'

  get getPort(): string {
    return this.port
  }
  get getNodeEnv(): string {
    return this.nodeEnv
  }
  get getDbPath(): string {
    return this.dbPath
  }
  get getMongoUri(): string {
    return this.mongoUri
  }
  get getMongoDbName(): string {
    return this.mongoDbName
  }
  get getJwtSecret(): string {
    return this.jwtSecret
  }
  get getJwtExpiresIn(): string {
    return this.jwtExpiresIn
  }
  get getJwtAccessExpiresIn(): string {
    return this.jwtAccessExpiresIn
  }
  get getRefreshExpiresDays(): number {
    return this.refreshExpiresDays
  }
  get getBcryptSaltRounds(): number {
    return this.bcryptSaltRounds
  }
  get getGroqApiKey(): string {
    return this.groqApiKey
  }
  get getGroqModel(): string {
    return this.groqModel
  }
  get getSmtpHost(): string {
    return this.smtpHost
  }
  get getSmtpPort(): number {
    return this.smtpPort
  }
  get getSmtpUser(): string {
    return this.smtpUser
  }
  get getSmtpPass(): string {
    return this.smtpPass
  }
  get getSmtpFrom(): string {
    return this.smtpFrom
  }
  get getOtpExpiresMinutes(): number {
    return this.otpExpiresMinutes
  }
  get getOtpMaxAttempts(): number {
    return this.otpMaxAttempts
  }
  get getGoogleClientId(): string {
    return this.googleClientId
  }
  get getResetTokenExpiresMinutes(): number {
    return this.resetTokenExpiresMinutes
  }
  get getAppResetUrlBase(): string {
    return this.appResetUrlBase
  }
}

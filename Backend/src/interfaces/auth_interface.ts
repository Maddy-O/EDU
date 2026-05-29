export interface ISignupBody {
  name: string
  username: string
  email: string
  password: string
  class: number
  school_name: string
  city: string
}

export interface ILoginBody {
  email: string
  password: string
}

export interface IRefreshBody {
  refresh_token: string
}

export interface IForgotPasswordBody {
  email: string
}

export interface IResetPasswordBody {
  token: string
  password: string
}

export interface IVerifyOtpBody {
  email: string
  otp: string
}

export interface IResendOtpBody {
  email: string
}

export interface ICheckUsernameQuery {
  username: string
}

export interface IGoogleAuthBody {
  id_token: string
}

export interface IUpdateProfileBody {
  name?: string
  username?: string
  class?: number
  school_name?: string
  city?: string
  phone?: string
}

export interface ICompleteProfileBody {
  username: string
  class: number
  school_name: string
  city: string
}

export interface IUserRow {
  id: string
  email: string
  password_hash: string | null
  name: string
  username: string
  class: number | null
  school_name: string | null
  city: string | null
  phone: string | null
  plan: string
  avatar_url: string | null
  role_name: string
  auth_provider: string
  is_verified: number
  is_suspended: number
  score: number
  total_answered: number
  total_correct: number
  current_streak: number
  last_submission_date: string | null
  created_at: string
}

export interface IEmailOtpRow {
  email: string
  otp_hash: string
  expires_at: string
  attempts: number
  created_at: string
}

export interface IRefreshTokenRow {
  id: string
  user_id: string
  token_hash: string
  expires_at: string
  revoked: number
  created_at: string
}

export interface IPasswordResetTokenRow {
  id: string
  user_id: string
  token_hash: string
  expires_at: string
  used: number
  created_at: string
}

export interface IAuthUser {
  id: string
  name: string
  username: string
  email: string
  class: number | null
  school_name: string | null
  city: string | null
  plan: string
  avatar_url: string | null
  created_at: string
}

export interface ITokenPair {
  accessToken: string
  refreshToken: string
  accessTokenExpiresIn: number
}

export interface IAuthData {
  user: IAuthUser
  access_token: string
  refresh_token: string
}

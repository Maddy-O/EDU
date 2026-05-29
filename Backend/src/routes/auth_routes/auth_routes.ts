import express from 'express'
import rateLimit from 'express-rate-limit'
import { AuthController } from '@src/controllers'
import { auth } from '@src/middlewares'

const authRouter = express.Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Too many login attempts. Try again in 15 minutes.', code: 'ERR-400' },
  standardHeaders: true,
  legacyHeaders: false,
})

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: 'Too many OTP requests. Try again in 15 minutes.', code: 'ERR-400' },
  standardHeaders: true,
  legacyHeaders: false,
})

const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { message: 'Too many accounts created from this IP. Try again in an hour.', code: 'ERR-400' },
  standardHeaders: true,
  legacyHeaders: false,
})

authRouter.route('/check-username').get(AuthController.checkUsername)
authRouter.route('/signup').post(signupLimiter, AuthController.signup)
authRouter.route('/verify-otp').post(otpLimiter, AuthController.verifyOtp)
authRouter.route('/resend-otp').post(otpLimiter, AuthController.resendOtp)
authRouter.route('/login').post(loginLimiter, AuthController.login)
authRouter.route('/google').post(loginLimiter, AuthController.googleAuth)
authRouter.route('/refresh').post(AuthController.refresh)
authRouter.route('/logout').post(auth, AuthController.logout)
authRouter.route('/forgot-password').post(otpLimiter, AuthController.forgotPassword)
authRouter.route('/reset-password').post(AuthController.resetPassword)
authRouter.route('/me').get(auth, AuthController.me)

export { authRouter }

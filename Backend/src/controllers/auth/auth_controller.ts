import { NextFunction, Request, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import { logger } from '@src/logger'
import {
  checkUsernameSchema,
  forgotPasswordSchema,
  googleAuthSchema,
  loginSchema,
  refreshSchema,
  resendOtpSchema,
  resetPasswordSchema,
  signupSchema,
  verifyOtpSchema,
} from '@src/req_validation_schema'
import { AuthService } from '@src/services'
import { ApiRequest } from '@src/types'

export class AuthController {
  static authService = new AuthService()

  public static async signup(req: Request, res: Response, next: NextFunction) {
    logger.info(`Signup Controller method starts`, { __filename })
    try {
      const body = await signupSchema.validateAsync(req.body)
      const result = await AuthController.authService.signup(body)
      return res.status(StatusCodes.CREATED).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async checkUsername(req: Request, res: Response, next: NextFunction) {
    logger.info(`Check Username Controller method starts`, { __filename })
    try {
      const { username } = await checkUsernameSchema.validateAsync({
        username: req.query.username,
      })
      const result = await AuthController.authService.checkUsername(username)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async googleAuth(req: Request, res: Response, next: NextFunction) {
    logger.info(`Google Auth Controller method starts`, { __filename })
    try {
      const body = await googleAuthSchema.validateAsync(req.body)
      const { created, body: result } = await AuthController.authService.googleAuth(body)
      return res
        .status(created ? StatusCodes.CREATED : StatusCodes.OK)
        .json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async resetPassword(req: Request, res: Response, next: NextFunction) {
    logger.info(`Reset Password Controller method starts`, { __filename })
    try {
      const body = await resetPasswordSchema.validateAsync(req.body)
      const result = await AuthController.authService.resetPassword(body)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async verifyOtp(req: Request, res: Response, next: NextFunction) {
    logger.info(`Verify OTP Controller method starts`, { __filename })
    try {
      const body = await verifyOtpSchema.validateAsync(req.body)
      const result = await AuthController.authService.verifyOtp(body)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async resendOtp(req: Request, res: Response, next: NextFunction) {
    logger.info(`Resend OTP Controller method starts`, { __filename })
    try {
      const body = await resendOtpSchema.validateAsync(req.body)
      const result = await AuthController.authService.resendOtp(body)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async login(req: Request, res: Response, next: NextFunction) {
    logger.info(`Login Controller method starts`, { __filename })
    try {
      const body = await loginSchema.validateAsync(req.body)
      const result = await AuthController.authService.login(body)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async forgotPassword(req: Request, res: Response, next: NextFunction) {
    logger.info(`Forgot Password Controller method starts`, { __filename })
    try {
      const body = await forgotPasswordSchema.validateAsync(req.body)
      const result = await AuthController.authService.forgotPassword(body)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async refresh(req: Request, res: Response, next: NextFunction) {
    logger.info(`Refresh Controller method starts`, { __filename })
    try {
      const { refresh_token } = await refreshSchema.validateAsync(req.body)
      const result = await AuthController.authService.refresh(refresh_token)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async logout(req: Request, res: Response, next: NextFunction) {
    logger.info(`Logout Controller method starts`, { __filename })
    try {
      const { refresh_token } = await refreshSchema.validateAsync(req.body)
      const result = await AuthController.authService.logout(refresh_token)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async me(req: Request, res: Response, next: NextFunction) {
    logger.info(`Me Controller method starts`, { __filename })
    try {
      const userId = (req as ApiRequest).id
      const result = await AuthController.authService.me(userId)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }
}

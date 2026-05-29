import { NextFunction, Request, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import { logger } from '@src/logger'
import { completeProfileSchema, updateProfileSchema } from '@src/req_validation_schema'
import { ProfileService } from '@src/services'
import { ApiRequest } from '@src/types'

export class ProfileController {
  static profileService = new ProfileService()

  public static async updateProfile(req: Request, res: Response, next: NextFunction) {
    logger.info(`Update Profile Controller method starts`, { __filename })
    try {
      const userId = (req as ApiRequest).id
      const body = await updateProfileSchema.validateAsync(req.body)
      const result = await ProfileController.profileService.updateProfile(userId, body)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async completeProfile(req: Request, res: Response, next: NextFunction) {
    logger.info(`Complete Profile Controller method starts`, { __filename })
    try {
      const userId = (req as ApiRequest).id
      const body = await completeProfileSchema.validateAsync(req.body)
      const result = await ProfileController.profileService.completeProfile(userId, body)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }
}

import { NextFunction, Request, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import { logger } from '@src/logger'
import { UserService } from '@src/services'
import { ApiRequest } from '@src/types'

export class UserController {
  static userService = new UserService()

  public static async getStats(req: Request, res: Response, next: NextFunction) {
    logger.info(`Get User Stats Controller method starts`, { __filename })
    try {
      const userId = (req as ApiRequest).id
      const result = await UserController.userService.getStats(userId)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }
}

import { NextFunction, Request, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import { logger } from '@src/logger'
import { coachSchema } from '@src/req_validation_schema'
import { CoachService } from '@src/services'

export class CoachController {
  static coachService = new CoachService()

  public static async explain(
    req: Request, res: Response, next: NextFunction) {
    logger.info(`Coach explain Controller starts`, { __filename })
    try {
      const body = await coachSchema.validateAsync(req.body)
      const result = await CoachController.coachService.explain(body)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }
}

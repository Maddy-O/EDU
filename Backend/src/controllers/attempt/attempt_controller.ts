import { NextFunction, Request, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import { logger } from '@src/logger'
import { submitAttemptSchema } from '@src/req_validation_schema'
import { AttemptService } from '@src/services'
import { ApiRequest } from '@src/types'

export class AttemptController {
  static attemptService = new AttemptService()

  public static async submit(req: Request, res: Response, next: NextFunction) {
    logger.info(`Submit Attempt Controller starts`, { __filename })
    try {
      const body = await submitAttemptSchema.validateAsync(req.body)
      const userId = (req as ApiRequest).id
      const result = await AttemptController.attemptService.submit(
        userId, body)
      return res.status(StatusCodes.CREATED).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async progress(
    req: Request, res: Response, next: NextFunction) {
    logger.info(`Attempt Progress Controller starts`, { __filename })
    try {
      const userId = (req as ApiRequest).id
      const result = await AttemptController.attemptService.progress(userId)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }
}

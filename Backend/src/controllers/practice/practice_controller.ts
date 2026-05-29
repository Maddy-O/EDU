import { NextFunction, Request, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import { logger } from '@src/logger'
import {
  practiceChaptersSchema,
  practiceQuestionsSchema,
  practiceSetsSchema,
  practiceSubmitSchema,
  practiceTopicsSchema,
} from '@src/req_validation_schema'
import { PracticeService } from '@src/services'
import { ApiRequest } from '@src/types'

export class PracticeController {
  static practiceService = new PracticeService()

  public static async listChapters(req: Request, res: Response, next: NextFunction) {
    logger.info(`List Chapters Controller method starts`, { __filename })
    try {
      const userId = (req as ApiRequest).id
      const query = await practiceChaptersSchema.validateAsync({
        subject: req.query.subject,
      })
      const result = await PracticeController.practiceService.listChapters(userId, query)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async listTopics(req: Request, res: Response, next: NextFunction) {
    logger.info(`List Topics Controller method starts`, { __filename })
    try {
      const userId = (req as ApiRequest).id
      const query = await practiceTopicsSchema.validateAsync({
        subject: req.query.subject,
        chapter: req.query.chapter,
      })
      const result = await PracticeController.practiceService.listTopics(userId, query)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async submit(req: Request, res: Response, next: NextFunction) {
    logger.info(`Submit Practice Controller method starts`, { __filename })
    try {
      const userId = (req as ApiRequest).id
      const body = await practiceSubmitSchema.validateAsync(req.body)
      const result = await PracticeController.practiceService.submit(userId, body)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async listQuestions(req: Request, res: Response, next: NextFunction) {
    logger.info(`List Paginated Questions Controller method starts`, { __filename })
    try {
      const userId = (req as ApiRequest).id
      const query = await practiceQuestionsSchema.validateAsync({
        topic_id: req.query.topic_id,
        page: req.query.page !== undefined ? Number(req.query.page) : undefined,
        page_size:
          req.query.page_size !== undefined ? Number(req.query.page_size) : undefined,
        mode: req.query.mode || undefined,
        set_index:
          req.query.set_index !== undefined ? Number(req.query.set_index) : undefined,
      })
      const result = await PracticeController.practiceService.listQuestions(
        userId,
        query,
      )
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }

  public static async listSets(req: Request, res: Response, next: NextFunction) {
    logger.info(`List Sets Controller method starts`, { __filename })
    try {
      const userId = (req as ApiRequest).id
      const query = await practiceSetsSchema.validateAsync({
        topic_id: req.query.topic_id,
        mode: req.query.mode || undefined,
      })
      const result = await PracticeController.practiceService.listSets(userId, query)
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }
}

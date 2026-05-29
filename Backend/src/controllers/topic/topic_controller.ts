import { NextFunction, Request, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import Joi from 'joi'
import { ITopicListQuery } from '@src/interfaces'
import { logger } from '@src/logger'
import { listTopicsSchema } from '@src/req_validation_schema'
import { TopicService } from '@src/services'

export class TopicController {
  static topicService = new TopicService()

  public static async listTopics(req: Request, res: Response, next: NextFunction) {
    logger.info(`List Topics Controller method starts`, { __filename })
    const schema: Joi.ObjectSchema<ITopicListQuery> = listTopicsSchema
    try {
      const result: ITopicListQuery = await schema.validateAsync({
        class_level: Number(req.query.class_level ?? req.query.class),
        subject: req.query.subject,
        branch: req.query.branch || undefined,
      })
      const topics = await TopicController.topicService.listTopics(result)
      return res.status(StatusCodes.OK).json(topics)
    } catch (err) {
      next(err)
    }
  }
}

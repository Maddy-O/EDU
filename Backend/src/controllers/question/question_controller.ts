import { NextFunction, Request, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import Joi from 'joi'
import { IQuestionListQuery } from '@src/interfaces'
import { logger } from '@src/logger'
import { getQuestionByIdSchema, listQuestionsSchema } from '@src/req_validation_schema'
import { QuestionService } from '@src/services'

export class QuestionController {
  static questionService = new QuestionService()

  public static async listQuestions(req: Request, res: Response, next: NextFunction) {
    logger.info(`List Questions Controller method starts`, { __filename })
    const schema: Joi.ObjectSchema<IQuestionListQuery> = listQuestionsSchema
    try {
      const result: IQuestionListQuery = await schema.validateAsync({
        topic_id: req.query.topic_id,
        limit: req.query.limit !== undefined ? Number(req.query.limit) : undefined,
        difficulty: req.query.difficulty || undefined,
        mode: req.query.mode || undefined,
      })
      const questions = await QuestionController.questionService.listQuestions(result)
      return res.status(StatusCodes.OK).json(questions)
    } catch (err) {
      next(err)
    }
  }

  public static async getQuestion(req: Request, res: Response, next: NextFunction) {
    logger.info(`Get Question Controller method starts`, { __filename })
    try {
      const { id } = await getQuestionByIdSchema.validateAsync({ id: req.params.id })
      const question = await QuestionController.questionService.getQuestion(id)
      return res.status(StatusCodes.OK).json(question)
    } catch (err) {
      next(err)
    }
  }
}

import { ERROR_CODES } from '@src/constants'
import { IQuestionListQuery } from '@src/interfaces'
import { logger } from '@src/logger'
import { AppError } from '@src/middlewares'
import { QuestionRepository } from '@src/repository'

export class QuestionService {
  questionRepo = new QuestionRepository()

  public async listQuestions(query: IQuestionListQuery) {
    logger.info(`List Questions Service method starts`, { __filename })
    try {
      const questions = this.questionRepo.listByTopic(query)
      if (!questions.length) {
        throw new AppError(
          404,
          'No practice questions found for this topic / difficulty',
          ERROR_CODES.NOT_FOUND,
        )
      }
      return {
        message: 'Questions fetched successfully',
        code: ERROR_CODES.SUCCESS,
        data: { count: questions.length, questions },
      }
    } catch (err) {
      throw err
    }
  }

  public async getQuestion(id: string) {
    logger.info(`Get Question Service method starts`, { __filename })
    try {
      const question = this.questionRepo.getById(id)
      if (!question) {
        throw new AppError(404, 'Question not found', ERROR_CODES.NOT_FOUND)
      }
      return {
        message: 'Question fetched successfully',
        code: ERROR_CODES.SUCCESS,
        data: question,
      }
    } catch (err) {
      throw err
    }
  }
}

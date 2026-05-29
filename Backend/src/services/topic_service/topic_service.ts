import { ERROR_CODES } from '@src/constants'
import { ITopicListQuery } from '@src/interfaces'
import { logger } from '@src/logger'
import { AppError } from '@src/middlewares'
import { TopicRepository } from '@src/repository'

export class TopicService {
  topicRepo = new TopicRepository()

  public async listTopics(query: ITopicListQuery) {
    logger.info(`List Topics Service method starts`, { __filename })
    try {
      const topics = this.topicRepo.getTopicsInScope(query)
      if (!topics.length) {
        throw new AppError(404, 'No topics with practice questions in this scope', ERROR_CODES.NOT_FOUND)
      }
      return { message: 'Topics fetched successfully', code: ERROR_CODES.SUCCESS, data: topics }
    } catch (err) {
      throw err
    }
  }
}

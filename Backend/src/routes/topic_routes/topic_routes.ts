import express from 'express'
import { TopicController } from '@src/controllers'

const topicRouter = express.Router()

topicRouter.route('/').get(TopicController.listTopics)

export { topicRouter }

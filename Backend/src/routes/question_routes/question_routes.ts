import express from 'express'
import { QuestionController } from '@src/controllers'

const questionRouter = express.Router()

questionRouter.route('/').get(QuestionController.listQuestions)
questionRouter.route('/:id').get(QuestionController.getQuestion)

export { questionRouter }

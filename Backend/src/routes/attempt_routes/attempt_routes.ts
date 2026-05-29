import express from 'express'
import { AttemptController } from '@src/controllers'

const attemptRouter = express.Router()

attemptRouter.route('/').post(AttemptController.submit)
attemptRouter.route('/progress').get(AttemptController.progress)

export { attemptRouter }

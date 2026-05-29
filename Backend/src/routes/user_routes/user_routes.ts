import express from 'express'
import { UserController } from '@src/controllers'

const userRouter = express.Router()

userRouter.route('/stats').get(UserController.getStats)

export { userRouter }

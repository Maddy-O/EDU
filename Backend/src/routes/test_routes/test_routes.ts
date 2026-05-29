import express from 'express'
import { TestController } from '@src/controllers'

const testRouter = express.Router()

testRouter.route('/blueprints').get(TestController.blueprints)
testRouter.route('/').post(TestController.start).get(TestController.list)
testRouter.route('/:id/submit').post(TestController.submit)
testRouter.route('/:id').get(TestController.result)

export { testRouter }

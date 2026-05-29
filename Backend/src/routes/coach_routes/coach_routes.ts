import express from 'express'
import { CoachController } from '@src/controllers'

const coachRouter = express.Router()

coachRouter.route('/explain').post(CoachController.explain)

export { coachRouter }

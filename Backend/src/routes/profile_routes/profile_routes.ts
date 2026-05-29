import express from 'express'
import { ProfileController } from '@src/controllers'

const profileRouter = express.Router()

profileRouter.route('/me').patch(ProfileController.updateProfile)
profileRouter.route('/complete').post(ProfileController.completeProfile)

export { profileRouter }

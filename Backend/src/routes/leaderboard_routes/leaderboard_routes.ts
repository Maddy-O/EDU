import express from 'express'
import { LeaderboardController } from '@src/controllers'

const leaderboardRouter = express.Router()

leaderboardRouter.route('/').get(LeaderboardController.getLeaderboard)

export { leaderboardRouter }

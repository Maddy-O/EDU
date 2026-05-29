import { Express } from 'express'
import { auth } from '@src/middlewares'
import {
  attemptRouter,
  authRouter,
  coachRouter,
  leaderboardRouter,
  practiceRouter,
  profileRouter,
  questionRouter,
  testRouter,
  topicRouter,
  userRouter,
} from '@src/routes'

export const configureRoutes = (app: Express) => {
  // Public: account creation + token lifecycle.
  app.use('/auth', authRouter)
  // Login-gated: a student must be authenticated.
  app.use('/profile', auth, profileRouter)
  app.use('/practice', auth, practiceRouter)
  app.use('/user', auth, userRouter)
  app.use('/leaderboard', auth, leaderboardRouter)
  app.use('/topics', auth, topicRouter)
  app.use('/questions', auth, questionRouter)
  app.use('/attempts', auth, attemptRouter)
  app.use('/coach', auth, coachRouter)
  app.use('/tests', auth, testRouter)
}

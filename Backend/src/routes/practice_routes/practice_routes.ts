import express from 'express'
import { PracticeController } from '@src/controllers'

const practiceRouter = express.Router()

// /chapters, /topics, /questions removed — content is now served from
// the bundled on-device SQLite DB. Only set-progression and submission
// still require a server round-trip.
practiceRouter.route('/sets').get(PracticeController.listSets)
practiceRouter.route('/submit').post(PracticeController.submit)

export { practiceRouter }

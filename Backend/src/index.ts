import './register_alias'
import express, { Express, Request, Response } from 'express'
import bodyParser from 'body-parser'
import helmet from 'helmet'
import dotenv from 'dotenv'
import cors from 'cors'
import { configureRoutes, corsOptions } from './config'
import { errorLogger, errorResponder, notFound, requestLogger } from './middlewares'
import { logger } from './logger'
import { Server, connectDatabase, connectMongo } from './providers'

dotenv.config()
connectDatabase()
const PORT = process.env.PORT || 8000
const app: Express = express()
app.use(helmet())

app.use(cors(corsOptions))
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))
app.use(requestLogger)

configureRoutes(app)

app.get('/', (_req: Request, res: Response) => {
  res.send('<h1>EduRank API</h1>')
})

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', ts: new Date().toISOString() })
})

app.use(errorLogger)
app.use(errorResponder)
app.use(notFound)

connectMongo()
  .then(() => Server(app, PORT))
  .catch((err) => {
    logger.error(`Failed to connect to MongoDB, server not started: ${err}`, {
      __filename,
    })
    process.exit(1)
  })

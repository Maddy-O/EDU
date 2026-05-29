import { Application } from 'express'
import { logger } from '@src/logger'

export const Server = (app: Application, PORT: number | string) => {
  app
    .listen(PORT, () => {
      logger.info(`Server Running on port ${PORT} and PID ${process.pid}`, { __filename })
    })
    .on('error', (_error) => {
      logger.error(`Error while starting server ${_error.message}`, { __filename })
      process.exit(1)
    })
}

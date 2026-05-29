import { NextFunction, Request, Response } from 'express'
import { ERROR_CODES } from '@src/constants'
import { logger } from '@src/logger'

export class AppError extends Error {
  public statusCode: number
  public errorCode: string

  constructor(statusCode: number, message: string, errorCode: string = ERROR_CODES.BAD_REQUEST) {
    super(message)
    Object.setPrototypeOf(this, AppError.prototype)
    this.name = Error.name
    this.statusCode = statusCode
    this.errorCode = errorCode
    Error.captureStackTrace(this)
  }
}

export const errorLogger = (error: any, _req: Request, _res: Response, next: NextFunction) => {
  logger.error(`${error.message} ${error.stack ? '\n' + error.stack : ''}`, { __filename })
  next(error)
}

export const errorResponder = (error: any, _req: Request, res: Response, _next: NextFunction) => {
  res.header('Content-Type', 'application/json')
  if (error?.isJoi) {
    const fields: Record<string, string> = {}
    for (const detail of error.details || []) {
      const field = detail.path?.join('.') || 'unknown'
      if (!fields[field]) fields[field] = detail.message
    }
    return res.status(422).json({
      message: 'Validation failed',
      code: ERROR_CODES.VALIDATION,
      data: fields,
    })
  }
  const status = error.statusCode || 400
  res.status(status).json({
    message: error.message || 'Something went wrong',
    code: error.errorCode || ERROR_CODES.BAD_REQUEST,
    data: null,
  })
}

export const notFound = (_req: Request, res: Response) => {
  res.status(404).json({
    message: 'Route Not Found',
    code: ERROR_CODES.NOT_FOUND,
    data: null,
  })
}

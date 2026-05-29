import { NextFunction, Request, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import jwt from 'jsonwebtoken'
import { ErrorConstant } from '@src/constants'
import { logger } from '@src/logger'
import { EnvLocals } from '@src/providers'
import { ApiRequest } from '@src/types'

export const auth = (req: Request, res: Response, next: NextFunction) => {
  logger.info(`Auth Middleware starts`, { __filename })
  try {
    const header = req.headers.authorization
    if (!header) {
      return res.status(StatusCodes.UNAUTHORIZED).json(ErrorConstant.TOKEN_REQUIRED)
    }
    // Accept both "Bearer <token>" (standard, what the app sends) and a
    // raw token, so existing callers keep working.
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : header
    const envLocals = new EnvLocals()
    const decoded = jwt.verify(token, envLocals.getJwtSecret) as { id: string; role_name: string }
    ;(req as ApiRequest).id = decoded.id
    ;(req as ApiRequest).userType = decoded.role_name
    next()
  } catch (err) {
    logger.error(`Error in Auth Middleware ${err}`, { __filename })
    return res.status(StatusCodes.UNAUTHORIZED).json(ErrorConstant.UNAUTHORIZED)
  }
}

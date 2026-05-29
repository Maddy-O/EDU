import { NextFunction, Request, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import { logger } from '@src/logger'
import { leaderboardSchema } from '@src/req_validation_schema'
import { LeaderboardService } from '@src/services'
import { ApiRequest } from '@src/types'

export class LeaderboardController {
  static leaderboardService = new LeaderboardService()

  public static async getLeaderboard(req: Request, res: Response, next: NextFunction) {
    logger.info(`Get Leaderboard Controller method starts`, { __filename })
    try {
      const userId = (req as ApiRequest).id
      const query = await leaderboardSchema.validateAsync({
        class: req.query.class !== undefined ? Number(req.query.class) : undefined,
        filter: req.query.filter,
        page: req.query.page !== undefined ? Number(req.query.page) : undefined,
        limit: req.query.limit !== undefined ? Number(req.query.limit) : undefined,
      })
      const result = await LeaderboardController.leaderboardService.getLeaderboard(
        userId,
        query,
      )
      return res.status(StatusCodes.OK).json(result)
    } catch (err) {
      next(err)
    }
  }
}

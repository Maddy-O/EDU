import { ERROR_CODES, LeaderboardFilter } from '@src/constants'
import { ILeaderboardQuery } from '@src/interfaces'
import { logger } from '@src/logger'
import { AppError } from '@src/middlewares'
import { AuthRepository, PracticeRepository } from '@src/repository'

export class LeaderboardService {
  authRepo = new AuthRepository()
  practiceRepo = new PracticeRepository()

  public async getLeaderboard(userId: string, query: ILeaderboardQuery) {
    logger.info(`Get Leaderboard Service method starts`, { __filename })
    const user = await this.authRepo.findById(userId)
    if (!user) {
      throw new AppError(401, 'Unauthorized', ERROR_CODES.UNAUTHORIZED)
    }
    if (query.filter === LeaderboardFilter.CITY && !user.city) {
      throw new AppError(
        400,
        'Complete your profile to view the city leaderboard',
        ERROR_CODES.BAD_REQUEST,
      )
    }
    if (query.filter === LeaderboardFilter.SCHOOL && !user.school_name) {
      throw new AppError(
        400,
        'Complete your profile to view the school leaderboard',
        ERROR_CODES.BAD_REQUEST,
      )
    }

    const scope = {
      classLevel: query.class,
      filter: query.filter,
      city: user.city,
      school: user.school_name,
    }

    const [entries, total] = await Promise.all([
      this.practiceRepo.leaderboardEntries(scope, query.page, query.limit),
      this.practiceRepo.leaderboardTotal(scope),
    ])

    const answered = user.total_answered ?? 0
    const correct = user.total_correct ?? 0
    const accuracy = answered === 0 ? 0 : Math.round((correct / answered) * 100)
    const rank =
      user.class === query.class
        ? await this.practiceRepo.rankWithinScope(userId, scope)
        : 0

    return {
      message: 'Leaderboard fetched successfully',
      code: ERROR_CODES.SUCCESS,
      data: {
        entries,
        my_rank: {
          rank,
          score: user.score ?? 0,
          accuracy,
        },
        total,
      },
    }
  }
}

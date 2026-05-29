import { ERROR_CODES } from '@src/constants'
import {
  IAuthUser,
  ICompleteProfileBody,
  IUpdateProfileBody,
  IUserRow,
} from '@src/interfaces'
import { logger } from '@src/logger'
import { AppError } from '@src/middlewares'
import { AuthRepository } from '@src/repository'

export class ProfileService {
  authRepo = new AuthRepository()

  private toAuthUser(u: IUserRow): IAuthUser {
    return {
      id: u.id,
      name: u.name,
      username: u.username,
      email: u.email,
      class: u.class,
      school_name: u.school_name,
      city: u.city,
      plan: u.plan,
      avatar_url: u.avatar_url,
      created_at: u.created_at,
    }
  }

  private isProfileComplete(u: IUserRow): boolean {
    return (
      !!u.username &&
      u.class !== null &&
      u.class !== undefined &&
      !!u.school_name &&
      !!u.city
    )
  }

  private async assertUsernameFree(username: string, userId: string) {
    const owner = await this.authRepo.findByUsername(username)
    if (owner && owner.id !== userId) {
      throw new AppError(409, 'Username already taken', ERROR_CODES.CONFLICT)
    }
  }

  public async updateProfile(userId: string, body: IUpdateProfileBody) {
    logger.info(`Update Profile Service method starts`, { __filename })
    const current = await this.authRepo.findById(userId)
    if (!current) {
      throw new AppError(401, 'Unauthorized', ERROR_CODES.UNAUTHORIZED)
    }
    if (body.username && body.username !== current.username) {
      await this.assertUsernameFree(body.username, userId)
    }
    const updated = await this.authRepo.updateProfile(userId, body)
    if (!updated) {
      throw new AppError(401, 'Unauthorized', ERROR_CODES.UNAUTHORIZED)
    }
    return {
      message: 'Profile updated successfully',
      code: ERROR_CODES.SUCCESS,
      data: this.toAuthUser(updated),
    }
  }

  public async completeProfile(userId: string, body: ICompleteProfileBody) {
    logger.info(`Complete Profile Service method starts`, { __filename })
    const current = await this.authRepo.findById(userId)
    if (!current) {
      throw new AppError(401, 'Unauthorized', ERROR_CODES.UNAUTHORIZED)
    }
    if (body.username !== current.username) {
      await this.assertUsernameFree(body.username, userId)
    }
    const updated = await this.authRepo.updateProfile(userId, {
      username: body.username,
      class: body.class,
      school_name: body.school_name,
      city: body.city,
    })
    if (!updated) {
      throw new AppError(401, 'Unauthorized', ERROR_CODES.UNAUTHORIZED)
    }
    return {
      message: 'Profile completed successfully',
      code: ERROR_CODES.SUCCESS,
      data: {
        ...this.toAuthUser(updated),
        profile_complete: this.isProfileComplete(updated),
      },
    }
  }
}

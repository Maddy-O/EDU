import { NextFunction, Request, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import { logger } from '@src/logger'
import { startTestSchema, submitTestSchema } from '@src/req_validation_schema'
import { TestService } from '@src/services'
import { ApiRequest } from '@src/types'

export class TestController {
  static svc = new TestService()

  public static async start(req: Request, res: Response, next: NextFunction) {
    logger.info(`Start Test Controller`, { __filename })
    try {
      const body = await startTestSchema.validateAsync(req.body || {})
      const uid = (req as ApiRequest).id
      const r = await TestController.svc.start(uid, body)
      return res.status(StatusCodes.CREATED).json(r)
    } catch (err) {
      next(err)
    }
  }

  public static async submit(req: Request, res: Response, next: NextFunction) {
    logger.info(`Submit Test Controller`, { __filename })
    try {
      const body = await submitTestSchema.validateAsync(req.body)
      const uid = (req as ApiRequest).id
      const r = await TestController.svc.submit(uid, req.params.id,
        body.answers)
      return res.status(StatusCodes.OK).json(r)
    } catch (err) {
      next(err)
    }
  }

  public static async result(req: Request, res: Response, next: NextFunction) {
    logger.info(`Test Result Controller`, { __filename })
    try {
      const uid = (req as ApiRequest).id
      const r = await TestController.svc.result(uid, req.params.id)
      return res.status(StatusCodes.OK).json(r)
    } catch (err) {
      next(err)
    }
  }

  public static async list(req: Request, res: Response, next: NextFunction) {
    logger.info(`List Tests Controller`, { __filename })
    try {
      const uid = (req as ApiRequest).id
      const r = await TestController.svc.list(uid)
      return res.status(StatusCodes.OK).json(r)
    } catch (err) {
      next(err)
    }
  }

  public static async blueprints(_req: Request, res: Response,
    next: NextFunction) {
    logger.info(`List Blueprints Controller`, { __filename })
    try {
      const r = TestController.svc.listBlueprints()
      return res.status(StatusCodes.OK).json(r)
    } catch (err) {
      next(err)
    }
  }
}

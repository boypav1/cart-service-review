import { NextFunction, Request, RequestHandler, Response } from 'express'

import { AppError } from '../models/errors'

type AsyncHandler = (req: Request, res: Response) => Promise<void>

export function asyncHandler(handler: AsyncHandler): RequestHandler {
  return (req, res, next) => {
    handler(req, res)
      .catch(next)
  }
}

export function errorHandler(error: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (error instanceof AppError) {
    res.status(error.status).json({ error: error.code, message: error.message })
    return
  }
  console.error('[cart] unhandled error', error)
  res.status(500).json({ error: 'INTERNAL_ERROR' })
}

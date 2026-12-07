import { NextFunction, Request, RequestHandler, Response } from 'express'
import Joi from 'joi'
import _ from 'lodash'

// Every route that accepts a body goes through this: unknown fields are dropped and the
// handler only ever sees the validated value.
export function validate(schema: Joi.ObjectSchema): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.validate(req.body, { abortEarly: false, stripUnknown: true })
    if (result.error) {
      res.status(400).json({ error: 'VALIDATION_FAILED', details: _.map(result.error.details, 'message') })
      return
    }
    req.body = result.value
    next()
  }
}

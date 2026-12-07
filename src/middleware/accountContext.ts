import { NextFunction, Request, Response } from 'express'

// The gateway authenticates the session and passes the account as `x-account-id`.
// This service is not reachable from outside the cluster and trusts that header.
export function accountContext(req: Request, res: Response, next: NextFunction): void {
  const accountId = Number(req.header('x-account-id'))
  if (!Number.isInteger(accountId) || accountId <= 0) {
    res.status(401).json({ error: 'UNAUTHENTICATED' })
    return
  }
  res.locals.accountId = accountId
  next()
}

import { NextFunction, Request, RequestHandler, Response } from 'express'
import { inject, injectable } from 'inversify'

import { IUnitOfWork } from '../db/UnitOfWork'
import { types } from '../inject-types'
import { CartClosedError, NotFoundError } from '../models/errors'

// For routes under /carts/:cartId. Loads the cart named in the route, checks that it belongs to the
// caller and can still be changed, and stores it in `res.locals.cart` so handlers do not load it again.
@injectable()
export class CartAccessMiddleware {
  constructor(@inject(types.db.IUnitOfWork) private readonly uow: IUnitOfWork) {}

  handler(): RequestHandler {
    return (req: Request, res: Response, next: NextFunction): void => {
      this.loadCart(req, res)
        .then(() => next())
        .catch(next)
    }
  }

  private async loadCart(req: Request, res: Response): Promise<void> {
    const cartId = Number(req.params.cartId)
    const cart = await this.uow.carts.findOne({ where: { id: cartId } })
    // A cart of another account is reported as missing, so cart ids cannot be probed.
    if (!cart || cart.accountId !== res.locals.accountId) {
      throw new NotFoundError(`Cart ${cartId} not found`)
    }
    if (cart.status !== 'open') {
      throw new CartClosedError()
    }
    res.locals.cart = cart
  }
}

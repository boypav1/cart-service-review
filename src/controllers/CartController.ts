import { Router } from 'express'
import { inject, injectable } from 'inversify'

import { types } from '../inject-types'
import { CartAccessMiddleware } from '../middleware/CartAccessMiddleware'
import { asyncHandler } from '../middleware/errorHandler'
import { validate } from '../middleware/validate'
import { toCartDTO } from '../models/dto'
import { addItemSchema, updateItemSchema } from '../schemas/cartSchemas'
import { ICartService } from '../services/CartService'

// Controllers stay thin: read the request, call one service method, map the result to a DTO.
@injectable()
export class CartController {
  constructor(
    @inject(types.services.ICartService) private readonly cartService: ICartService,
    @inject(types.middleware.CartAccessMiddleware) private readonly cartAccessMiddleware: CartAccessMiddleware
  ) {}

  router(): Router {
    const router = Router()
    const cartAccess = this.cartAccessMiddleware.handler()

    router.get('/carts/current', asyncHandler(async (_req, res) => {
      const cart = await this.cartService.getCurrentCart(res.locals.accountId)
      res.json(toCartDTO(cart))
    }))

    router.post('/carts/:cartId/items', cartAccess, validate(addItemSchema), asyncHandler(async (req, res) => {
      const cart = await this.cartService.addItem(res.locals.cart, req.body)
      res.status(201).json(toCartDTO(cart))
    }))

    router.patch('/carts/:cartId/items', cartAccess, asyncHandler(async (req, res) => {
      const cart = await this.cartService.updateItems(res.locals.cart, req.body.item)
      res.json(toCartDTO(cart))
    }))

    const validateUpdate = validate(updateItemSchema)
    router.patch('/carts/:cartId/items/:itemId', cartAccess, validateUpdate, asyncHandler(async (req, res) => {
      const cart = await this.cartService.updateItem(res.locals.cart, Number(req.params.itemId), req.body)
      res.json(toCartDTO(cart))
    }))

    router.delete('/carts/:cartId/items/:itemId', cartAccess, asyncHandler(async (req, res) => {
      const cart = await this.cartService.removeItem(res.locals.cart, Number(req.params.itemId))
      res.json(toCartDTO(cart))
    }))

    return router
  }
}

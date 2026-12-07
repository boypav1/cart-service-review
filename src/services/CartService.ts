import { inject, injectable } from 'inversify'

import { ICatalogClient } from '../clients/CatalogClient'
import { IRepositories, IUnitOfWork } from '../db/UnitOfWork'
import { Cart } from '../entities/Cart'
import { types } from '../inject-types'
import { IAddItemRequest } from '../models/dto'
import { ICartPricingService } from './CartPricingService'

export interface ICartService {
  /** The account's open cart with its items. Created on first use. */
  getCurrentCart(accountId: number): Promise<Cart>
  /** `cart` is the caller's open cart, as resolved by CartAccessMiddleware. */
  addItem(cart: Cart, request: IAddItemRequest): Promise<Cart>
}

@injectable()
export class CartService implements ICartService {
  constructor(
    @inject(types.db.IUnitOfWork) private readonly uow: IUnitOfWork,
    @inject(types.clients.ICatalogClient) private readonly catalogClient: ICatalogClient,
    @inject(types.services.ICartPricingService) private readonly pricing: ICartPricingService
  ) {}

  async getCurrentCart(accountId: number): Promise<Cart> {
    const existing = await this.uow.carts.findOne({ where: { accountId, status: 'open' }, relations: { items: true } })
    if (existing) {
      return existing
    }
    const created = await this.uow.carts.save(this.uow.carts.create({ accountId, status: 'open', subtotalCents: 0 }))
    created.items = []
    return created
  }

  async addItem(cart: Cart, request: IAddItemRequest): Promise<Cart> {
    const { productId, quantity, termMonths } = request
    const product = await this.catalogClient.getProduct(productId)
    this.pricing.validateLine(product, quantity, termMonths)
    const lineTotalCents = this.pricing.priceLine(product, quantity, termMonths)

    await this.uow.transaction(async repos => {
      const item = repos.cartItems.create({
        cartId: cart.id,
        productId,
        quantity,
        termMonths,
        unitPriceCents: product.monthlyPriceCents,
        lineTotalCents
      })
      await repos.cartItems.save(item)
      await this.recalculate(repos, cart.id)
    })

    return this.getCurrentCart(cart.accountId)
  }

  // The subtotal is always rebuilt from the stored lines, inside the caller's transaction and with the
  // cart row locked, so two concurrent changes to one cart cannot overwrite each other's total.
  private async recalculate(repos: IRepositories, cartId: number): Promise<void> {
    await repos.carts.findOne({ where: { id: cartId }, lock: { mode: 'pessimistic_write' } })
    const items = await repos.cartItems.find({ where: { cartId } })
    const subtotalCents = this.pricing.sumLines(items)
    await repos.carts.update({ id: cartId }, { subtotalCents })
  }
}

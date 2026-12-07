import { injectable } from 'inversify'
import _ from 'lodash'

import { IProduct } from '../clients/CatalogClient'
import { CartItem } from '../entities/CartItem'
import { InvalidCartItemError } from '../models/errors'

interface ITermDiscount {
  minTermMonths: number
  percent: number
}

// Longest term first: the first tier the term reaches applies.
const TERM_DISCOUNTS: ITermDiscount[] = [
  { minTermMonths: 36, percent: 25 },
  { minTermMonths: 12, percent: 10 }
]

export interface ICartPricingService {
  /** Throws InvalidCartItemError when the product cannot be bought with this quantity and term. */
  validateLine(product: IProduct, quantity: number, termMonths: number): void
  /**
   * Price of a line for its whole term, in integer cents.
   * Pure arithmetic: it does not check the quantity or the term. Call `validateLine` first.
   */
  priceLine(product: IProduct, quantity: number, termMonths: number): number
  sumLines(items: CartItem[]): number
}

// The only place that knows how a cart is priced. All amounts are integer cents.
@injectable()
export class CartPricingService implements ICartPricingService {
  validateLine(product: IProduct, quantity: number, termMonths: number): void {
    if (!_.includes(product.allowedTerms, termMonths)) {
      throw new InvalidCartItemError(`${product.sku} cannot be bought for ${termMonths} months`)
    }
    if (!_.isInteger(quantity) || quantity < 1 || quantity > product.maxQuantity) {
      throw new InvalidCartItemError(`${product.sku} quantity must be between 1 and ${product.maxQuantity}`)
    }
  }

  priceLine(product: IProduct, quantity: number, termMonths: number): number {
    const discount = _.find(TERM_DISCOUNTS, tier => termMonths >= tier.minTermMonths)
    const percentToPay = 100 - (discount?.percent ?? 0)
    const fullPriceCents = product.monthlyPriceCents * termMonths * quantity
    return Math.round((fullPriceCents * percentToPay) / 100)
  }

  sumLines(items: CartItem[]): number {
    return _.sumBy(items, 'lineTotalCents')
  }
}

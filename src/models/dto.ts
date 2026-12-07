import _ from 'lodash'

import { Cart } from '../entities/Cart'
import { CartItem } from '../entities/CartItem'

export interface IAddItemRequest {
  productId: number
  quantity: number
  termMonths: number
}

export interface ICartItemDTO {
  id: number
  productId: number
  quantity: number
  termMonths: number
  unitPriceCents: number
  lineTotalCents: number
}

export interface ICartDTO {
  id: number
  status: string
  subtotalCents: number
  items: ICartItemDTO[]
}

function toCartItemDTO(item: CartItem): ICartItemDTO {
  return _.pick(item, ['id', 'productId', 'quantity', 'termMonths', 'unitPriceCents', 'lineTotalCents'])
}

export function toCartDTO(cart: Cart): ICartDTO {
  return {
    id: cart.id,
    status: cart.status,
    subtotalCents: cart.subtotalCents,
    items: _.map(_.sortBy(cart.items, 'id'), toCartItemDTO)
  }
}

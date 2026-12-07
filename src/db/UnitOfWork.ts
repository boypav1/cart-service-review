import { inject, injectable } from 'inversify'
import { DataSource, Repository } from 'typeorm'

import { Cart } from '../entities/Cart'
import { CartItem } from '../entities/CartItem'
import { types } from '../inject-types'

export interface IRepositories {
  carts: Repository<Cart>
  cartItems: Repository<CartItem>
}

export interface IUnitOfWork extends IRepositories {
  /** Runs `work` in one database transaction. Use the repositories passed to it, not the outer ones. */
  transaction<T>(work: (repos: IRepositories) => Promise<T>): Promise<T>
}

@injectable()
export class UnitOfWork implements IUnitOfWork {
  constructor(@inject(types.db.DataSource) private readonly dataSource: DataSource) {}

  get carts(): Repository<Cart> {
    return this.dataSource.getRepository(Cart)
  }

  get cartItems(): Repository<CartItem> {
    return this.dataSource.getRepository(CartItem)
  }

  transaction<T>(work: (repos: IRepositories) => Promise<T>): Promise<T> {
    return this.dataSource.transaction(manager => {
      return work({ carts: manager.getRepository(Cart), cartItems: manager.getRepository(CartItem) })
    })
  }
}

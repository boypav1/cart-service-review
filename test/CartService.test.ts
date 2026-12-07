import { ICatalogClient, IProduct } from '../src/clients/CatalogClient'
import { IRepositories, IUnitOfWork } from '../src/db/UnitOfWork'
import { Cart } from '../src/entities/Cart'
import { InvalidCartItemError } from '../src/models/errors'
import { CartPricingService } from '../src/services/CartPricingService'
import { CartService } from '../src/services/CartService'

const cart = { id: 7, accountId: 1001, status: 'open', subtotalCents: 0 } as Cart
const vps: IProduct = { id: 3, sku: 'vps-basic', name: 'VPS Basic', monthlyPriceCents: 1500, allowedTerms: [1, 12, 24], maxQuantity: 5 }

function createRepos() {
  return {
    carts: {
      findOne: jest.fn().mockResolvedValue({ id: 7, accountId: 1001, status: 'open', subtotalCents: 0, items: [] }),
      update: jest.fn().mockResolvedValue(undefined),
      create: jest.fn(),
      save: jest.fn()
    },
    cartItems: {
      create: jest.fn(value => value),
      save: jest.fn().mockResolvedValue(undefined),
      find: jest.fn().mockResolvedValue([{ lineTotalCents: 16200 }, { lineTotalCents: 3000 }])
    }
  }
}

describe('CartService.addItem', () => {
  it('stores the priced line and rebuilds the subtotal from all lines in one transaction', async () => {
    const outer = createRepos()
    const inner = createRepos()
    const uow = {
      ...outer,
      transaction: jest.fn((work: (repos: IRepositories) => Promise<void>) => work(inner as unknown as IRepositories))
    } as unknown as IUnitOfWork
    const catalogClient = { getProduct: jest.fn().mockResolvedValue(vps), getProducts: jest.fn() } as ICatalogClient
    const service = new CartService(uow, catalogClient, new CartPricingService())

    await service.addItem(cart, { productId: 3, quantity: 1, termMonths: 12 })

    expect(inner.cartItems.save).toHaveBeenCalledWith({
      cartId: 7, productId: 3, quantity: 1, termMonths: 12, unitPriceCents: 1500, lineTotalCents: 16200
    })
    expect(inner.carts.update).toHaveBeenCalledWith({ id: 7 }, { subtotalCents: 19200 })
    expect(outer.cartItems.save).not.toHaveBeenCalled()
  })

  it('rejects a line the catalog does not allow before touching the database', async () => {
    const outer = createRepos()
    const uow = { ...outer, transaction: jest.fn() } as unknown as IUnitOfWork
    const catalogClient = { getProduct: jest.fn().mockResolvedValue(vps), getProducts: jest.fn() } as ICatalogClient
    const service = new CartService(uow, catalogClient, new CartPricingService())

    await expect(service.addItem(cart, { productId: 3, quantity: 9, termMonths: 12 })).rejects.toThrow(InvalidCartItemError)
    expect(uow.transaction).not.toHaveBeenCalled()
  })
})

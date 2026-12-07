import { Container } from 'inversify'
import { DataSource } from 'typeorm'

import { CatalogClient, ICatalogClient } from './clients/CatalogClient'
import { CartController } from './controllers/CartController'
import { IUnitOfWork, UnitOfWork } from './db/UnitOfWork'
import { types } from './inject-types'
import { CartAccessMiddleware } from './middleware/CartAccessMiddleware'
import { CartPricingService, ICartPricingService } from './services/CartPricingService'
import { CartService, ICartService } from './services/CartService'

export function bootstrap(dataSource: DataSource): Container {
  const container = new Container({ defaultScope: 'Singleton' })

  container.bind<DataSource>(types.db.DataSource).toConstantValue(dataSource)
  container.bind<IUnitOfWork>(types.db.IUnitOfWork).to(UnitOfWork)
  container.bind<ICatalogClient>(types.clients.ICatalogClient).to(CatalogClient)
  container.bind<ICartPricingService>(types.services.ICartPricingService).to(CartPricingService)
  container.bind<ICartService>(types.services.ICartService).to(CartService)
  container.bind<CartAccessMiddleware>(types.middleware.CartAccessMiddleware).to(CartAccessMiddleware)
  container.bind<CartController>(types.controllers.CartController).to(CartController)

  return container
}

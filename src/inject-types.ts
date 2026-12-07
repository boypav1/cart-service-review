export const types = {
  db: {
    DataSource: Symbol.for('db:DataSource'),
    IUnitOfWork: Symbol.for('db:IUnitOfWork')
  },
  clients: {
    ICatalogClient: Symbol.for('clients:ICatalogClient')
  },
  services: {
    ICartService: Symbol.for('services:ICartService'),
    ICartPricingService: Symbol.for('services:ICartPricingService')
  },
  middleware: {
    CartAccessMiddleware: Symbol.for('middleware:CartAccessMiddleware')
  },
  controllers: {
    CartController: Symbol.for('controllers:CartController')
  }
}

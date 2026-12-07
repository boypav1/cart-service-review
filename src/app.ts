import 'reflect-metadata'
import express, { NextFunction, Request, Response } from 'express'

import { bootstrap } from './bootstrap'
import { config } from './config'
import { CartController } from './controllers/CartController'
import { createDataSource } from './db/dataSource'
import { types } from './inject-types'
import { accountContext } from './middleware/accountContext'
import { errorHandler } from './middleware/errorHandler'

// Stands in for the gateway on local runs. A request that sends its own `x-account-id` keeps it.
function localGateway(req: Request, _res: Response, next: NextFunction): void {
  if (config.localAccountId && !req.header('x-account-id')) {
    req.headers['x-account-id'] = config.localAccountId
  }
  next()
}

async function main(): Promise<void> {
  const dataSource = await createDataSource().initialize()
  const container = bootstrap(dataSource)
  const cartController = container.get<CartController>(types.controllers.CartController)

  const app = express()
  app.use(express.json())
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })
  app.use(localGateway)
  app.use(accountContext)
  app.use(cartController.router())
  app.use(errorHandler)

  app.listen(config.port, () => console.log(`[cart] listening on ${config.port}`))
}

main()
  .catch(error => {
    console.error('[cart] failed to start', error)
    process.exit(1)
  })

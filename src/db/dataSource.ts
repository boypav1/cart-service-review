import { DataSource } from 'typeorm'

import { config } from '../config'
import { Cart } from '../entities/Cart'
import { CartItem } from '../entities/CartItem'

// The schema and the seed data live in db/init/*.sql. MySQL runs them when its volume is first created.
export function createDataSource(): DataSource {
  return new DataSource({
    type: 'mysql',
    ...config.db,
    entities: [Cart, CartItem],
    synchronize: false
  })
}

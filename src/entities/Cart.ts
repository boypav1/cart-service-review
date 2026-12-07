import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'

import { CartItem } from './CartItem'

export type CartStatus = 'open' | 'checked_out'

@Entity('carts')
export class Cart {
  @PrimaryGeneratedColumn()
  id!: number

  @Index()
  @Column({ type: 'int' })
  accountId!: number

  @Column({ type: 'varchar', length: 16, default: 'open' })
  status!: CartStatus

  /** Sum of the line totals, in integer cents. Derived from the items, never set on its own. */
  @Column({ type: 'int', default: 0 })
  subtotalCents!: number

  @OneToMany(() => CartItem, item => item.cart)
  items!: CartItem[]

  @UpdateDateColumn()
  updatedAt!: Date
}

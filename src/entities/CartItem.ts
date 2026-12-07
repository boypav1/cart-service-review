import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm'

import { Cart } from './Cart'

@Entity('cart_items')
export class CartItem {
  @PrimaryGeneratedColumn()
  id!: number

  @Index()
  @Column({ type: 'int' })
  cartId!: number

  @ManyToOne(() => Cart, cart => cart.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cartId' })
  cart!: Cart

  @Column({ type: 'int' })
  productId!: number

  @Column({ type: 'int' })
  quantity!: number

  @Column({ type: 'int' })
  termMonths!: number

  /** Monthly catalog price at the time the line was last priced, in integer cents. */
  @Column({ type: 'int' })
  unitPriceCents!: number

  /** Price of the whole line for the whole term, after term discount, in integer cents. */
  @Column({ type: 'int' })
  lineTotalCents!: number
}

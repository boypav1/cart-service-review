import { IProduct } from '../src/clients/CatalogClient'
import { InvalidCartItemError } from '../src/models/errors'
import { CartPricingService } from '../src/services/CartPricingService'

const vps: IProduct = { id: 3, sku: 'vps-basic', name: 'VPS Basic', monthlyPriceCents: 1500, allowedTerms: [1, 12, 24], maxQuantity: 5 }
const starter: IProduct = { id: 1, sku: 'shared-starter', name: 'Shared Starter', monthlyPriceCents: 599, allowedTerms: [1, 12, 36], maxQuantity: 1 }

describe('CartPricingService', () => {
  const pricing = new CartPricingService()

  describe('priceLine', () => {
    it('charges the full monthly price for a one-month term', () => {
      expect(pricing.priceLine(vps, 2, 1)).toBe(3000)
    })

    it('takes 10% off from 12 months, including terms between tiers', () => {
      expect(pricing.priceLine(vps, 1, 12)).toBe(16200)
      expect(pricing.priceLine(vps, 1, 24)).toBe(32400)
    })

    it('takes 25% off from 36 months', () => {
      expect(pricing.priceLine(starter, 1, 36)).toBe(16173)
    })

    it('rounds to whole cents', () => {
      // 599 * 12 * 0.9 = 6469.2
      expect(pricing.priceLine(starter, 1, 12)).toBe(6469)
    })
  })

  describe('validateLine', () => {
    it('rejects a term the product is not sold for', () => {
      expect(() => pricing.validateLine(starter, 1, 24)).toThrow(InvalidCartItemError)
    })

    it('rejects quantities outside 1..maxQuantity', () => {
      expect(() => pricing.validateLine(starter, 2, 12)).toThrow(InvalidCartItemError)
      expect(() => pricing.validateLine(vps, 0, 12)).toThrow(InvalidCartItemError)
      expect(() => pricing.validateLine(vps, -1, 12)).toThrow(InvalidCartItemError)
    })

    it('accepts a valid line', () => {
      expect(() => pricing.validateLine(vps, 5, 24)).not.toThrow()
    })
  })
})

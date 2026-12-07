import axios from 'axios'
import { injectable } from 'inversify'
import _ from 'lodash'

import { config } from '../config'
import { InvalidCartItemError, UpstreamError } from '../models/errors'

export interface IProduct {
  id: number
  sku: string
  name: string
  monthlyPriceCents: number
  allowedTerms: number[]
  maxQuantity: number
}

export interface ICatalogClient {
  getProduct(productId: number): Promise<IProduct>
  /** Fetches several products in one request. */
  getProducts(productIds: number[]): Promise<IProduct[]>
}

@injectable()
export class CatalogClient implements ICatalogClient {
  private readonly http = axios.create({ baseURL: config.catalogServiceUrl, timeout: 3000 })

  async getProduct(productId: number): Promise<IProduct> {
    try {
      const response = await this.http.get<IProduct>(`/products/${productId}`)
      return response.data
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new InvalidCartItemError(`Unknown product ${productId}`)
      }
      throw new UpstreamError('catalog-service')
    }
  }

  async getProducts(productIds: number[]): Promise<IProduct[]> {
    const ids = _.join(_.uniq(productIds), ',')
    try {
      const response = await this.http.get<IProduct[]>('/products', { params: { ids } })
      return response.data
    } catch (error) {
      throw new UpstreamError('catalog-service')
    }
  }
}

// services/ProductCatalogService.ts
import api from '@/api'
import type {PaginatedResponse, ProductCatalog } from '@/types/api'

export interface ProductCatalogFilters {
  search?: string
  parent_department?: number | null
  ordering?: string
  page?: number
  page_size?: number
}

export class ProductCatalogService {
  private static readonly baseUrl = '/api/products'

  static async getAll(filters: ProductCatalogFilters = {}): Promise<PaginatedResponse<ProductCatalog>> {
    const params = new URLSearchParams()

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })

    const response = await api.get(`${this.baseUrl}/?${params.toString()}`)
    return response.data
  }

  static async create(data: Partial<ProductCatalog>): Promise<ProductCatalog> {
    const response = await api.post(`${this.baseUrl}/`, data)
    return response.data
  }

  static async update(id: number, data: Partial<ProductCatalog>): Promise<ProductCatalog> {
    const response = await api.put(`${this.baseUrl}/${id}/`, data)
    return response.data
  }

  static async partialUpdate(id: number, data: Partial<ProductCatalog>): Promise<ProductCatalog> {
    const response = await api.patch(`${this.baseUrl}/${id}/`, data)
    return response.data
  }

  static async getDetail(id: number): Promise<any> {
    const response = await api.get(`${this.baseUrl}/${id}/`)
    return response.data
  }
}

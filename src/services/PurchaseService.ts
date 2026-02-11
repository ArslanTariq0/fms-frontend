// services/departmentService.ts
import api from '@/api'
import type { PaginatedResponse, Purchase } from '@/types/api'
export interface PurchaseFilters {
  search?: string
  parent_department?: number | null
  ordering?: string
  page?: number
  page_size?: number
}

export class PurchaseService {
  private static readonly baseUrl = '/api/purchase'

  static async getAll(filters: PurchaseFilters = {}): Promise<PaginatedResponse<Purchase>> {
    const params = new URLSearchParams()

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })

    const response = await api.get(`${this.baseUrl}/?${params.toString()}`)
    return response.data
  }

  static async create(data: Partial<Purchase>): Promise<Purchase> {
    const response = await api.post(`${this.baseUrl}/`, data)
    return response.data
  }
  static async getById(id: number): Promise<Purchase> {
     const response = await api.get(`/api/purchase-detail/${id}/`)
    return response.data
  }

  static async update(id: number, data: Partial<Purchase>): Promise<Purchase> {
    const response = await api.put(`${this.baseUrl}/${id}/`, data)
    return response.data
  }

  static async partialUpdate(id: number, data: Partial<Purchase>): Promise<Purchase> {
    const response = await api.patch(`${this.baseUrl}/${id}/`, data)
    return response.data
  }
   static async addPayment(data: PurchasePaymentData): Promise<any> {
    const response = await api.post('/api/purchase-payments/', data)
    return response.data
  }
}

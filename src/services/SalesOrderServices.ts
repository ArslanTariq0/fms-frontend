// services/departmentService.ts
import api from '@/api'
import type { PaginatedResponse, Sales } from '@/types/api'

export interface SalesFilters {
  search?: string
  parent_department?: number | null
  ordering?: string
  page?: number
  page_size?: number
}

export class SalesService {
  private static readonly baseUrl = '/api/sales'

  static async getAll(filters: SalesFilters = {}): Promise<PaginatedResponse<Sales>> {
    const params = new URLSearchParams()

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })

    const response = await api.get(`${this.baseUrl}/?${params.toString()}`)
    return response.data
  }

  static async create(data: Partial<Sales>): Promise<Sales> {
    const response = await api.post(`${this.baseUrl}/`, data)
    return response.data
  }
  static async getById(id: number): Promise<Sales> {
     const response = await api.get(`/api/sale-detail/${id}/`)
    return response.data
  }
  static async addPayment(data: SalePaymentData): Promise<any> {
    const response = await api.post('/api/sale-payments/', data)
    return response.data
  }

  static async update(id: number, data: Partial<Sales>): Promise<Sales> {
    const response = await api.put(`${this.baseUrl}/${id}/`, data)
    return response.data
  }

  static async partialUpdate(id: number, data: Partial<Sales>): Promise<Sales> {
    const response = await api.patch(`${this.baseUrl}/${id}/`, data)
    return response.data
  }
}

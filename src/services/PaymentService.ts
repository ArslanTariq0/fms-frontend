// services/departmentService.ts
import api from '@/api'
import type {PaginatedResponse, Payment} from '@/types/api'

export interface PaymentFilters {
  search?: string
  parent_department?: number | null
  ordering?: string
  page?: number
  page_size?: number
}

export class PaymentService {
  private static readonly baseUrl = '/api/sales-orders'

  static async getAll(filters:PaymentFilters = {}): Promise<PaginatedResponse<Payment>> {
    const params = new URLSearchParams()

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })

    const response = await api.get(`${this.baseUrl}/?${params.toString()}`)
    return response.data
  }

  static async create(data: Partial<Payment>): Promise<Payment> {
    const response = await api.post(`${this.baseUrl}/`, data)
    return response.data
  }

  static async update(id: number, data: Partial<Payment>): Promise<Payment> {
    const response = await api.put(`${this.baseUrl}/${id}/`, data)
    return response.data
  }

  static async partialUpdate(id: number, data: Partial<Payment>): Promise<Payment> {
    const response = await api.patch(`${this.baseUrl}/${id}/`, data)
    return response.data
  }
}

// services/departmentService.ts
import api from '@/api'
import type {PaginatedResponse, Customer } from '@/types/api'
export interface CustomerFilters {
  search?: string
  parent_department?: number | null
  ordering?: string
  page?: number
  page_size?: number
}

export class    CustomerService {
  private static readonly baseUrl = '/api/customer'

  static async getAll(filters: CustomerFilters = {}): Promise<PaginatedResponse<Customer>> {
    const params = new URLSearchParams()

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })

    const response = await api.get(`${this.baseUrl}/?${params.toString()}`)
    return response.data
  }

  static async create(data: Partial<Customer>): Promise<Customer> {
    const response = await api.post(`${this.baseUrl}/`, data)
    return response.data
  }

  static async update(id: number, data: Partial<Customer>): Promise<Customer> {
    const response = await api.put(`${this.baseUrl}/${id}/`, data)
    return response.data
  }
static async getById(id: number): Promise<Customer> {
  const response = await api.get(`${this.baseUrl}/${id}/`)
  return response.data
}
  static async getDetail(id: number): Promise<Customer> {
  const response = await api.get(`/api/customer-detail/${id}/`)
  return response.data
}
  static async partialUpdate(id: number, data: Partial<Customer>): Promise<Customer> {
    const response = await api.patch(`${this.baseUrl}/${id}/`, data)
    return response.data
  }
}

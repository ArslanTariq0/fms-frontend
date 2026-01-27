// services/SalesHistoryService.ts
import api from '@/api'
import type { PaginatedResponse } from '@/types/api'

export interface SalesHistory {
  id: number
  sale: number                // the related sale ID
  action: string              // e.g., "Created", "Updated"
  change_description: string  // text describing the change
  old_total?: string
  new_total?: string
  old_payment_status?: string
  new_payment_status?: string
  old_items?: Array<{ product_name: string; quantity: number; price: number }>
  new_items?: Array<{ product_name: string; quantity: number; price: number }>
  created_at: string
  // add more fields later if needed
}

export interface SalesHistoryFilters {
  sale_id?: number
  page?: number
  page_size?: number
}

export class SalesHistoryService {
  private static readonly baseUrl = '/api/sale-history'

  static async getAll(
    filters: SalesHistoryFilters = {}
  ): Promise<PaginatedResponse<SalesHistory>> {
    const params = new URLSearchParams()

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })

    const response = await api.get(`${this.baseUrl}/?${params.toString()}`)
    return response.data
  }
}

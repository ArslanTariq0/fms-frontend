// services/PurchaseHistoryService.ts
import api from '@/api'
import type { PaginatedResponse } from '@/types/api'

export interface PurchaseHistory {
  id: number
  purchase: number
  action: string
  change_description: string
  old_total: string
  new_total: string
  created_at: string
  // baqi fields bhi add kar sakte ho later
}

export interface PurchaseHistoryFilters {
  purchase_id?: number
  page?: number
  page_size?: number
}

export class PurchaseHistoryService {
  private static readonly baseUrl = '/api/purchase-history'

  static async getAll(
    filters: PurchaseHistoryFilters = {}
  ): Promise<PaginatedResponse<PurchaseHistory>> {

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

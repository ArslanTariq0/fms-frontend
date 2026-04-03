import api from '@/api'
import type { PaginatedResponse } from '@/types/api'

export interface PurchaseHistoryItem {
  id: number
  purchase: number
  performed_by: number
  performed_by_name: string
  action: 'CREATED' | 'UPDATED_FIELDS' | 'ITEMS_UPDATED'
  old_supplier_name?: string | null
  new_supplier_name?: string | null
  old_inventory_name?: string | null
  new_inventory_name?: string | null
  old_purchase_date?: string | null
  new_purchase_date?: string | null
  old_payment_method?: string | null
  new_payment_method?: string | null
  old_payment_status?: string | null
  new_payment_status?: string | null
  old_subtotal?: string | null
  new_subtotal?: string | null
  old_discount?: string | null
  new_discount?: string | null
  old_total?: string | null
  new_total?: string | null
  old_items?: Array<{ product_id: number; product_name: string; quantity: number; price: number }>
  new_items?: Array<{ product_id: number; product_name: string; quantity: number; price: number }>
  change_description: string
  created_at: string
}

export interface PurchaseHistoryFilters {
  purchase?: number
  page?: number
  page_size?: number
}

export class PurchaseHistoryService {
  private static readonly baseUrl = '/api/purchase-history'

  static async getAll(
    filters: PurchaseHistoryFilters = {}
  ): Promise<PaginatedResponse<PurchaseHistoryItem>> {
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
import api from '@/api'
import type { PaginatedResponse } from '@/types/api'

export interface ExpenseHistoryItem {
  id: number
  expense: number
  performed_by: number
  performed_by_name: string
  action: 'CREATED' | 'UPDATED'
  old_category?: string | null
  new_category?: string | null
  old_category_name?: string | null
  new_category_name?: string | null
  old_title?: string | null
  new_title?: string | null
  old_amount?: string | null
  new_amount?: string | null
  old_expense_date?: string | null
  new_expense_date?: string | null
  old_payment_method?: string | null
  new_payment_method?: string | null
  old_reference_number?: string | null
  new_reference_number?: string | null
  old_notes?: string | null
  new_notes?: string | null
  change_description: string
  created_at: string
}

export interface ExpenseHistoryFilters {
  expense?: number
  page?: number
  page_size?: number
}

export class ExpenseHistoryService {
  private static readonly baseUrl = '/api/expense-history'

  static async getAll(
    filters: ExpenseHistoryFilters = {}
  ): Promise<PaginatedResponse<ExpenseHistoryItem>> {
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
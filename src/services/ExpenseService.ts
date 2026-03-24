import api from '@/api'
import type { PaginatedResponse, Expense, ExpenseCategory, ExpenseStatistics, ExpenseAttachment } from '@/types/api'

export interface ExpenseCategoryFilters {
  search?: string
  is_active?: boolean
  ordering?: string
  page?: number
  page_size?: number
}

export interface ExpenseFilters {
  search?: string
  category?: string
  payment_method?: string
  expense_date_from?: string
  expense_date_to?: string
  expense_date?: string
  today?: boolean
  this_week?: boolean
  this_month?: boolean
  min_amount?: number | string
  max_amount?: number | string
  ordering?: string
  page?: number
  page_size?: number
}

// ── Expense Categories ────────────────────────────────────────────────────────

export class ExpenseCategoryService {
  private static readonly baseUrl = '/api/expense-categories'

  static async getAll(filters: ExpenseCategoryFilters = {}): Promise<PaginatedResponse<ExpenseCategory>> {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })
    const response = await api.get(`${this.baseUrl}/?${params.toString()}`)
    return response.data
  }

  static async create(data: Partial<ExpenseCategory>): Promise<ExpenseCategory> {
    const response = await api.post(`${this.baseUrl}/`, data)
    return response.data
  }

  static async update(id: number, data: Partial<ExpenseCategory>): Promise<ExpenseCategory> {
    const response = await api.patch(`${this.baseUrl}/${id}/`, data)
    return response.data
  }

  static async getById(id: number): Promise<ExpenseCategory> {
    const response = await api.get(`${this.baseUrl}/${id}/`)
    return response.data
  }

  static async delete(id: number): Promise<void> {
    await api.delete(`${this.baseUrl}/${id}/`)
  }
}

// ── Expenses ─────────────────────────────────────────────────────────────────

export class ExpenseService {
  private static readonly baseUrl = '/api/expenses'

  static async getAll(filters: ExpenseFilters = {}): Promise<PaginatedResponse<Expense>> {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })
    const response = await api.get(`${this.baseUrl}/?${params.toString()}`)
    return response.data
  }

  static async getById(id: number): Promise<Expense> {
    const response = await api.get(`${this.baseUrl}/${id}/`)
    return response.data
  }

  static async create(data: Partial<Expense>): Promise<Expense> {
    const response = await api.post(`${this.baseUrl}/`, data)
    return response.data
  }

  static async update(id: number, data: Partial<Expense>): Promise<Expense> {
    const response = await api.patch(`${this.baseUrl}/${id}/`, data)
    return response.data
  }

  /**
   * Two-step delete.
   * First call (confirm=false): returns 200 with { detail, expense, hint }
   * Second call (confirm=true): returns 204 No Content
   */
  static async delete(id: number, confirm = false): Promise<any> {
    const url = confirm ? `${this.baseUrl}/${id}/?confirm=true` : `${this.baseUrl}/${id}/`
    const response = await api.delete(url)
    return response.data ?? null
  }

  static async getStatistics(filters: ExpenseFilters = {}): Promise<ExpenseStatistics> {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })
    const response = await api.get(`${this.baseUrl}/statistics/?${params.toString()}`)
    return response.data
  }
}

// ── Expense Attachments ───────────────────────────────────────────────────────

export class ExpenseAttachmentService {
  private static readonly baseUrl = '/api/expense-attachments'

  static async getByExpense(expenseId: number): Promise<ExpenseAttachment[]> {
    const response = await api.get(`${this.baseUrl}/?expense=${expenseId}`)
    return response.data.results ?? response.data
  }

  static async create(data: FormData): Promise<ExpenseAttachment> {
    const response = await api.post(`${this.baseUrl}/`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  }

  static async delete(id: number): Promise<void> {
    await api.delete(`${this.baseUrl}/${id}/`)
  }
}

// services/InventoryAdjustmentService.ts
import api from '@/api'
import type { PaginatedResponse } from '@/types/api'

// ── Types ────────────────────────────────────────────────────────────────────

export interface StockAdjustmentItem {
  id?: number
  product: number
  product_name?: string
  system_quantity: number
  actual_quantity: number
  difference?: number
  unit_price: string
  current_stock?: number
}

export interface StockAdjustment {
  id?: number
  inventory: number
  inventory_name?: string
  reference_purchase?: number | null
  adjustment_date: string
  adjustment_type: 'INCREASE' | 'DECREASE'
  reason: 'PURCHASE_CORRECTION' | 'DAMAGE' | 'THEFT' | 'EXPIRY' | 'COUNT' | 'OTHER'
  notes?: string
  reference_number?: string
  items: StockAdjustmentItem[]
  created_at?: string
}

export interface StockAvailability {
  product_id: number
  product_name: string
  inventory_id: number
  inventory_name: string
  system_quantity: number
  available_stock: number
  total_purchased: number
  total_sold: number
}

export interface PurchaseReturnItem {
  id?: number
  product: number
  product_name?: string
  quantity: number
  price: string
  max_returnable?: number
}

export interface PurchaseReturnPreviewItem {
  product_id: number
  product_name: string
  original_quantity: number
  sold_quantity: number
  already_returned: number
  max_returnable: number
  unit_price: string
}

export interface PurchaseReturnPreview {
  purchase_id: number
  purchase_date: string
  supplier: string
  items: PurchaseReturnPreviewItem[]
}

export interface PurchaseReturn {
  id?: number
  original_purchase: number
  purchase_info?: {
    id: number
    purchase_date: string
    total: string
    invoice_number: string
  }
  supplier: number
  supplier_name?: string
  inventory: number
  inventory_name?: string
  return_date: string
  reason: 'DEFECTIVE' | 'WRONG_ITEM' | 'EXCESS_STOCK' | 'QUALITY_ISSUE' | 'PRICE_DISPUTE' | 'OTHER'
  notes?: string
  status?: 'PENDING' | 'APPROVED' | 'REJECTED'
  debit_note_number?: string
  subtotal?: string
  total?: string
  items: PurchaseReturnItem[]
  created_at?: string
}

export interface SaleReturnItem {
  id?: number
  product: number
  product_name?: string
  quantity: number
  price: string
  max_returnable?: number
}

export interface SaleReturnPreviewItem {
  product_id: number
  product_name: string
  sold_quantity: number
  already_returned: number
  max_returnable: number
  unit_price: string
}

export interface SaleReturnPreview {
  sale_id: number
  sale_date: string
  customer: string
  items: SaleReturnPreviewItem[]
}

export interface SaleReturn {
  id?: number
  original_sale: number
  sale_info?: {
    id: number
    sale_date: string
    total: string
  }
  customer: number
  customer_name?: string
  inventory: number
  inventory_name?: string
  return_date: string
  reason: 'DEFECTIVE' | 'WRONG_ITEM' | 'NOT_NEEDED' | 'QUALITY_ISSUE' | 'OTHER'
  notes?: string
  status?: 'PENDING' | 'APPROVED' | 'REJECTED'
  credit_note_number?: string
  subtotal?: string
  total?: string
  items: SaleReturnItem[]
  created_at?: string
}

export interface AdjustmentFilters {
  page?: number
  page_size?: number
  search?: string
}

// ── Stock Adjustments ────────────────────────────────────────────────────────

export class StockAdjustmentService {
  private static readonly baseUrl = '/api/stock-adjustments'

  static async getAll(filters: AdjustmentFilters = {}): Promise<PaginatedResponse<StockAdjustment>> {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })
    const response = await api.get(`${this.baseUrl}/?${params.toString()}`)
    return response.data
  }

  static async getById(id: number): Promise<StockAdjustment> {
    const response = await api.get(`${this.baseUrl}/${id}/`)
    return response.data
  }

  static async create(data: StockAdjustment): Promise<StockAdjustment> {
    const response = await api.post(`${this.baseUrl}/`, data)
    return response.data
  }

  static async checkAvailability(productId: number, inventoryId: number): Promise<StockAvailability> {
    const response = await api.get(
      `${this.baseUrl}/availability/?product_id=${productId}&inventory_id=${inventoryId}`,
    )
    return response.data
  }
}

// ── Purchase Returns ─────────────────────────────────────────────────────────

export class PurchaseReturnService {
  private static readonly baseUrl = '/api/purchase-returns'

  static async getAll(filters: AdjustmentFilters = {}): Promise<PaginatedResponse<PurchaseReturn>> {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })
    const response = await api.get(`${this.baseUrl}/?${params.toString()}`)
    return response.data
  }

  static async getById(id: number): Promise<PurchaseReturn> {
    const response = await api.get(`${this.baseUrl}/${id}/`)
    return response.data
  }

  static async getPreview(purchaseId: number): Promise<PurchaseReturnPreview> {
    const response = await api.get(`${this.baseUrl}/preview/?purchase_id=${purchaseId}`)
    return response.data
  }

  static async create(data: PurchaseReturn): Promise<PurchaseReturn> {
    const response = await api.post(`${this.baseUrl}/`, data)
    return response.data
  }

  static async partialUpdate(id: number, data: Partial<PurchaseReturn>): Promise<PurchaseReturn> {
    const response = await api.patch(`${this.baseUrl}/${id}/`, data)
    return response.data
  }

  static async getByPurchase(purchaseId: number): Promise<PurchaseReturn[]> {
    const response = await api.get(`${this.baseUrl}/by-purchase/${purchaseId}/`)
    return response.data
  }
}

// ── Sale Returns ─────────────────────────────────────────────────────────────

export class SaleReturnService {
  private static readonly baseUrl = '/api/sale-returns'

  static async getAll(filters: AdjustmentFilters = {}): Promise<PaginatedResponse<SaleReturn>> {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })
    const response = await api.get(`${this.baseUrl}/?${params.toString()}`)
    return response.data
  }

  static async getById(id: number): Promise<SaleReturn> {
    const response = await api.get(`${this.baseUrl}/${id}/`)
    return response.data
  }

  static async getPreview(saleId: number): Promise<SaleReturnPreview> {
    const response = await api.get(`${this.baseUrl}/preview/?sale_id=${saleId}`)
    return response.data
  }

  static async create(data: SaleReturn): Promise<SaleReturn> {
    const response = await api.post(`${this.baseUrl}/`, data)
    return response.data
  }

  static async partialUpdate(id: number, data: Partial<SaleReturn>): Promise<SaleReturn> {
    const response = await api.patch(`${this.baseUrl}/${id}/`, data)
    return response.data
  }

  static async getBySale(saleId: number): Promise<SaleReturn[]> {
    const response = await api.get(`${this.baseUrl}/by-sale/${saleId}/`)
    return response.data
  }
}

// services/PurchaseService.ts
import api from '@/api'
import type { PaginatedResponse, Purchase } from '@/types/api'

export interface PurchaseFilters {
  search?: string
  parent_department?: number | null
  ordering?: string
  page?: number
  page_size?: number
}

export interface PurchaseAttachmentData {
  id?: number
  purchase: number
  file: string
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

  /**
   * Create purchase with attachments using FormData
   */
  static async createWithAttachments(formData: FormData): Promise<Purchase> {
    const response = await api.post(`${this.baseUrl}/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  }

  /**
   * Update purchase with attachments using FormData
   */
  static async updateWithAttachments(id: number, formData: FormData): Promise<Purchase> {
    const response = await api.put(`${this.baseUrl}/${id}/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  }

  /**
   * Regular create without attachments (legacy support)
   */
  static async create(data: Partial<Purchase>): Promise<Purchase> {
    const response = await api.post(`${this.baseUrl}/`, data)
    return response.data
  }

  /**
   * Regular update without attachments
   */
  static async update(id: number, data: Partial<Purchase>): Promise<Purchase> {
    const response = await api.patch(`${this.baseUrl}/${id}/`, data)
    return response.data
  }

  static async getById(id: number): Promise<Purchase> {
    const response = await api.get(`/api/purchase-detail/${id}/`)
    return response.data
  }

  static async addAttachment(formData: FormData): Promise<any> {
    const response = await api.post('/api/purchase-attachments/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  }

  static async getAttachments(purchaseId: number): Promise<PurchaseAttachmentData[]> {
    const response = await api.get(`/api/purchase-attachments/?purchase=${purchaseId}`)
    return response.data.results || response.data
  }

  static async deleteAttachment(id: number): Promise<void> {
    await api.delete(`/api/purchase-attachments/${id}/`)
  }

  static async partialUpdate(id: number, data: Partial<Purchase>): Promise<Purchase> {
    const response = await api.patch(`${this.baseUrl}/${id}/`, data)
    return response.data
  }

  static async addPayment(data: any): Promise<any> {
    const response = await api.post('/api/purchase-payments/', data)
    return response.data
  }
}

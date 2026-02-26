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
    const response = await api.patch(`${this.baseUrl}/${id}/`, data)
    return response.data
  }

  static async partialUpdate(id: number, data: Partial<Sales>): Promise<Sales> {
    const response = await api.patch(`${this.baseUrl}/${id}/`, data)
    return response.data
  }

  static getInvoiceUrl(id: number): string {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || ''
    const cleanBaseUrl = baseUrl.replace(/\/$/, '')
    return `${cleanBaseUrl}/api/sales/${id}/invoice/`
  }

  static async downloadInvoice(id: number): Promise<void> {
    const response = await api.get(`/api/sales/${id}/invoice/`, {
      responseType: 'blob',
      headers: {
        Accept: 'application/pdf',
      },
    })

    const blob = new Blob([response.data], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = `invoice_sale_${id}.pdf`
    link.style.display = 'none'

    document.body.appendChild(link)
    link.click()

    // Clean up immediately — delay ensures the click has fired
    setTimeout(() => {
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }, 100)
  }
}

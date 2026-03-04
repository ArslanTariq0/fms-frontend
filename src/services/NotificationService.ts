import api from '@/api'

export interface Notification {
  id: number
  title: string
  message: string
  notification_type: 'EXPIRY_WARNING' | 'EXPIRY_CRITICAL' | 'EXPIRY_EXPIRED'
  purchase_item: number | null
  purchase_item_product: string | null
  expiry_date: string | null
  is_read: boolean
  created_at: string
}

export interface NotificationListResponse {
  count: number
  next: string | null
  previous: string | null
  results: Notification[]
}

export class NotificationService {
  private static readonly baseUrl = '/api/notifications'

  static async getAll(params: { is_read?: boolean; page?: number } = {}): Promise<NotificationListResponse> {
    const query = new URLSearchParams()
    if (params.is_read !== undefined) query.append('is_read', String(params.is_read))
    if (params.page) query.append('page', String(params.page))
    const response = await api.get(`${this.baseUrl}/?${query}`)
    return response.data
  }

  static async getUnreadCount(): Promise<number> {
    const response = await api.get(`${this.baseUrl}/unread_count/`)
    return response.data.count ?? 0
  }

  static async markAsRead(id: number): Promise<{ detail: string }> {
    const response = await api.post(`${this.baseUrl}/${id}/mark_read/`)
    return response.data
  }

  static async markAllAsRead(): Promise<{ detail: string }> {
    const response = await api.post(`${this.baseUrl}/mark_all_read/`)
    return response.data
  }
}
// services/notificationService.ts
import api from '@/api'

export interface Notification {
  id: number
  recipient: number
  recipient_name: string
  title: string
  message: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  category: string
  is_read: boolean
  read_at: string | null
  attendance_record: number | null
  created_at: string
  time_ago: string
}

export interface NotificationResponse {
  count: number
  next: string | null
  previous: string | null
  results: Notification[]
}

export interface MarkAsReadPayload {
  notification_ids?: number[]
  mark_all?: boolean
}

export class NotificationService {
  private static readonly baseUrl = '/notifications'

  static async getAll(page = 1, pageSize = 50): Promise<NotificationResponse> {
    const response = await api.get(`${this.baseUrl}/?page=${page}&page_size=${pageSize}`)
    return response.data
  }

  static async getUnread(limit = 50): Promise<Notification[]> {
    const response = await api.get(`${this.baseUrl}/unread/?limit=${limit}`)
    return response.data
  }

  static async getById(id: number): Promise<Notification> {
    const response = await api.get(`${this.baseUrl}/${id}/`)
    return response.data
  }

  static async markAsRead(id: number): Promise<{ message: string; notification: Notification }> {
    const response = await api.post(`${this.baseUrl}/${id}/mark_read/`)
    return response.data
  }

  static async markAsUnread(id: number): Promise<{ message: string; notification: Notification }> {
    const response = await api.post(`${this.baseUrl}/${id}/mark_unread/`)
    return response.data
  }

  static async markMultipleAsRead(payload: MarkAsReadPayload): Promise<{ message: string }> {
    const response = await api.post(`${this.baseUrl}/mark_multiple_read/`, payload)
    return response.data
  }

  static async getUnreadCount(): Promise<number> {
    const response = await this.getUnread(1)
    return response.length
  }
}

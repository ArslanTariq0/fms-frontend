// services/userService.ts
import api from '@/api'
import type { User, PaginatedResponse } from '@/types/api'
import axios from 'axios'

export interface UserFilters {
  search?: string
  role?: string
  department?: number | null
  is_active?: boolean
  is_staff?: boolean
  ordering?: string
  page?: number
  page_size?: number
}

export class UserService {
  private static readonly baseUrl = '/api/users'
  private static readonly createUrl = '/api/users/'

  static async getAll(filters: UserFilters = {}): Promise<PaginatedResponse<User>> {
    const params = new URLSearchParams()

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })

    const response = await api.get(`${this.baseUrl}/?${params.toString()}`)
    return response.data
  }

  static async getById(id: number): Promise<User> {
    const response = await api.get(`${this.baseUrl}/${id}/`)
    return response.data
  }

static async create(data: Partial<User>): Promise<User> {
    const response = await api.post(`${this.baseUrl}/`, data)
    return response.data
  }

  static async update(id: number, data: Partial<User>): Promise<User> {
    const response = await api.put(`${this.baseUrl}/${id}/`, data)
    return response.data
  }
  static async resetPassword(id: number): Promise<void> {
    const response = await api.post(`${this.baseUrl}/${id}/reset-password/`)
    return response.data
  }

  static async toggleUserStatus(id: number, isActive: boolean): Promise<User> {
    const response = await api.patch(`${this.baseUrl}/${id}/`, { is_active: isActive })
    return response.data
  }

  static async bulkStatusUpdate(ids: number[], isActive: boolean): Promise<void> {
    await api.post(`${this.baseUrl}/bulk-status-update/`, { ids, is_active: isActive })
  }
  static async changePassword(payload: {
    current_password: string
    new_password: string
    confirm_password: string
  }): Promise<any> {
    const response = await api.post(`/change-password/`, payload)
    return response.data
  }
  static async forgotPassword(email: string) {
    return await api.post('/password-reset/', { email })
  }
static async resetPasswordconfirm(data: { token: string; new_password: string; confirm_new_password: string }) {
    return axios.post('https://api-ams.tylextech.com/password-reset-confirm/', data)
  }


}

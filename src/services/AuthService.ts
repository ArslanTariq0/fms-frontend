// services/authService.ts
import api from '@/api'
import type { User } from '@/types/api'
import type { ApiError } from '@/types/errors.ts'

export default {
  async getCurrentUser(): Promise<User> {
    try {
      // Fixed endpoint - removed leading slash to work with api base URL
      const response = await api.get<User>('/api/users/me/')
      const user = response.data

      // Store user data in localStorage
      localStorage.setItem('user', JSON.stringify(user))

      return user
    } catch (error: unknown) {
      console.error('Failed to fetch current user:', error)
      const err = error as ApiError
      throw new Error(err.message || 'Failed to fetch user')
    }
  },

  logout(): void {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    localStorage.removeItem('user')
    localStorage.removeItem('permissions')
    localStorage.removeItem('roles')
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('access')
  }
}

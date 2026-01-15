// stores/user.ts
import { defineStore } from 'pinia'
import { type PermissionName, type RoleName } from '@/types/permissions'
import authService from '@/services/AuthService'
import type { Role, User } from '@/types/api.ts'

interface UserState {
  user: User | null
  isLoading: boolean
  initialized: boolean
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    user: null,
    isLoading: false,
    initialized: false
  }),

  getters: {
    // Basic user info
    isAuthenticated(): boolean {
      return !!this.user && !!localStorage.getItem('access')
    },

    isReady(): boolean {
      return this.initialized && !this.isLoading
    },

    fullName(): string {
      if (!this.user) return ''
      return `${this.user.first_name || ''} ${this.user.last_name || ''}`.trim()
    },

    // Admin checks
    isSuperUser(): boolean {
      return this.user?.is_superuser || false
    },

    // Permissions
    userPermissions(): string[] {
      return this.user?.permissions || []
    },

    userRole(): Role[] {
      return this.user?.roles || []
    }
  },

  actions: {
    // Initialize user from API or localStorage
    async initializeAuth() {
      if (this.initialized) return

      this.isLoading = true

      try {
        const token = localStorage.getItem('access')

        if (!token) {
          this.user = null
          this.initialized = true
          this.isLoading = false
          return
        }

        // Try to fetch fresh user data from API
        try {
          const userData = await authService.getCurrentUser()
          this.user = userData
          localStorage.setItem('user', JSON.stringify(userData))
        } catch (apiError) {
          console.error('Failed to fetch current user from API:', apiError)

          // Fallback to localStorage if API call fails
          const cachedUserData = localStorage.getItem('user')
          if (cachedUserData) {
            this.user = JSON.parse(cachedUserData)
          } else {
            // If no cached data and API failed, logout
            this.logout()
          }
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error)
        this.user = null
      } finally {
        this.isLoading = false
        this.initialized = true
      }
    },

    // Logout
    logout() {
      // Clear localStorage
      localStorage.removeItem('access')
      localStorage.removeItem('user')
      localStorage.removeItem('permissions')
      

      // Clear state
      this.user = null
      this.initialized = false
    },

    // Reset store
    resetStore() {
      this.user = null
      this.isLoading = false
      this.initialized = false
    },

    // Permission checks
    hasPermission(permission: PermissionName): boolean {
      if (this.isSuperUser) return true
      return this.userPermissions.includes(permission)
    },

    hasAnyPermission(permissions: PermissionName[]): boolean {
      if (this.isSuperUser) return true
      return permissions.some(p => this.hasPermission(p))
    },

    hasRole(role: RoleName): boolean {
      if (this.isSuperUser) return true
      return this.userRole.some(r => r.name === role)
    }
  }
})

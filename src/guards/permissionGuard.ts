// guards/permissionGuard.ts
import type { RouteLocationNormalized, NavigationGuardNext } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { type PermissionName, type RoleName } from '@/types/permissions'

interface RoutePermissions {
  permissions?: PermissionName[]
  roles?: RoleName[]
  requireAll?: boolean
}

export function createPermissionGuard() {
  return async (
    to: RouteLocationNormalized,
    from: RouteLocationNormalized,
    next: NavigationGuardNext
  ) => {
    try {
      const userStore = useUserStore()
      const routePermissions = to.meta.permissions as RoutePermissions | undefined

      // If no permissions required or it's a public route, continue
      if (!to.meta.requiresAuth || !routePermissions || (!routePermissions.permissions && !routePermissions.roles)) {
        return next()
      }

      // Wait for user store to initialize if needed
      if (!userStore.initialized) {
        let attempts = 0
        const maxAttempts = 50 // 5 seconds with 100ms intervals

        while (!userStore.initialized && attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 100))
          attempts++
        }

        if (!userStore.initialized) {
          console.warn('Permission guard: User store initialization timeout')
          return next('/signin')
        }
      }

      // Check if user is authenticated
      if (!userStore.isAuthenticated || !userStore.user) {
        return next({
          path: '/signin',
          query: { redirect: to.fullPath }
        })
      }

      const user = userStore.user
      let hasAccess = false

      // Admins have access to everything within their scope
      if (user.is_superuser) {
        hasAccess = true
      } else {

        // Check permission-based access (only if role check didn't pass)
        if (!hasAccess && routePermissions.permissions) {
          if (routePermissions.requireAll) {
            hasAccess = routePermissions.permissions.every(permission =>
              user.permissions.includes(permission)
            )
          } else {
            hasAccess = routePermissions.permissions.some(permission =>
              user.permissions.includes(permission)
            )
          }
        }
      }

      if (hasAccess) {
        next()
      } else {
        console.warn(`Access denied for route ${to.path}. permissions: ${user.permissions.join(', ')}`)
        next({
          name: 'Unauthorized',
          query: { redirect: to.fullPath }
        })
      }
    } catch (error) {
      console.error('Permission guard error:', error)
      // In case of error, redirect to signin to be safe
      next('/signin')
    }
  }
}

// Helper function to check permissions programmatically
export function checkRoutePermissions(
  routePermissions: RoutePermissions,
  userPermissions: string[],
  userRoles: string[],  // Changed from userRole: string
  isAdmin: boolean = false
): boolean {
  if (isAdmin) return true

  if (!routePermissions.permissions && !routePermissions.roles) {
    return true
  }

  let hasAccess = false

  // Check role access - check if user has ANY of the required roles
  if (routePermissions.roles) {
    hasAccess = routePermissions.roles.some(requiredRole =>
      userRoles.includes(requiredRole)
    )
  }

  // Check permission access
  if (!hasAccess && routePermissions.permissions) {
    if (routePermissions.requireAll) {
      hasAccess = routePermissions.permissions.every(permission =>
        userPermissions.includes(permission)
      )
    } else {
      hasAccess = routePermissions.permissions.some(permission =>
        userPermissions.includes(permission)
      )
    }
  }

  return hasAccess
}

// directives/permission.ts
import type { App, DirectiveBinding } from 'vue'
import { useUserStore } from '@/stores/user'
import type { PermissionName, RoleName } from '@/types/permissions'

interface PermissionBinding {
  permission?: PermissionName | PermissionName[]
  role?: RoleName | RoleName[]
  requireAll?: boolean // For multiple permissions, require all instead of any
  hideElement?: boolean // Hide element instead of removing it
}

export const permissionDirective = {
  mounted(el: HTMLElement, binding: DirectiveBinding<PermissionBinding | PermissionName | PermissionName[]>) {
    updateElementVisibility(el, binding)
  },

  updated(el: HTMLElement, binding: DirectiveBinding<PermissionBinding | PermissionName | PermissionName[]>) {
    updateElementVisibility(el, binding)
  }
}

function updateElementVisibility(el: HTMLElement, binding: DirectiveBinding<PermissionBinding | PermissionName | PermissionName[]>) {
  try {
    const userStore = useUserStore()
    const user = userStore.user

    // If no user is loaded yet, hide the element temporarily
    if (!user || !userStore.initialized) {
      hideOrRemoveElement(el, true)
      return
    }

    let hasAccess = false
    const value = binding.value

    // If no value provided, show element (for authenticated users)
    if (!value) {
      hasAccess = true
    } else if (typeof value === 'string') {
      // Simple permission string
      hasAccess = user.permissions.includes(value)
    } else if (Array.isArray(value)) {
      // Array of permissions - check if user has any
      hasAccess = value.some(permission => user.permissions.includes(permission))
    } else if (typeof value === 'object' && value !== null) {
      // Complex object with permission and role checks
      const config = value as PermissionBinding
      hasAccess = checkComplexPermissions(user, config)
    }

    // Admins have access to everything unless explicitly restricted
    if (!hasAccess && (user.is_superuser)) {
      hasAccess = true
    }

    hideOrRemoveElement(el, !hasAccess, (value as PermissionBinding)?.hideElement)
  } catch (error) {
    console.error('Permission directive error:', error)
    // In case of error, hide element to be safe
    hideOrRemoveElement(el, true)
  }
}

function checkComplexPermissions(user: any, config: PermissionBinding): boolean {
  let permissionCheck = true
  let roleCheck = true

  // Check permissions
  if (config.permission) {
    if (typeof config.permission === 'string') {
      permissionCheck = user.permissions.includes(config.permission)
    } else if (Array.isArray(config.permission)) {
      if (config.requireAll) {
        permissionCheck = config.permission.every(p => user.permissions.includes(p))
      } else {
        permissionCheck = config.permission.some(p => user.permissions.includes(p))
      }
    }
  }

  // Check roles
  if (config.role) {
    if (typeof config.role === 'string') {
      roleCheck = user.user_role.includes(config.role)  // Changed to check array
    } else if (Array.isArray(config.role)) {
      roleCheck = config.role.some(role => user.user_role.includes(role))  // Changed logic
    }
  }

  // If both permission and role are specified, both must pass
  if (config.permission && config.role) {
    return permissionCheck && roleCheck
  }

  // If only one is specified, that one must pass
  if (config.permission) {
    return permissionCheck
  }

  if (config.role) {
    return roleCheck
  }

  // If no restrictions specified, allow access
  return true
}

function hideOrRemoveElement(el: HTMLElement, shouldHide: boolean, hideOnly = false) {
  if (shouldHide) {
    if (hideOnly) {
      el.style.display = 'none'
    } else {
      el.style.display = 'none'
      el.setAttribute('aria-hidden', 'true')
    }
  } else {
    el.style.display = ''
    el.removeAttribute('aria-hidden')
  }
}

// Plugin installation
export default {
  install(app: App) {
    app.directive('permission', permissionDirective)
  }
}

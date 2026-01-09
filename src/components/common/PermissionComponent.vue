<template>
  <div v-if="hasAccess">
    <slot />
  </div>
  <div v-else-if="showFallback">
    <slot v-if="$slots.fallback" name="fallback" />
    <div v-else-if="showDefaultFallback" class="permission-denied">
      <span class="text-gray-500 dark:text-gray-400 text-sm">
        {{ fallbackMessage }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { usePermissions } from '@/composables/usePermissions'
import { type PermissionName, type RoleName } from '@/types/permissions'

interface Props {
  // Permission-based access
  permission?: PermissionName | PermissionName[]

  // Role-based access
  role?: RoleName | RoleName[]

  // Require all permissions instead of any
  requireAll?: boolean

  // Custom permission check function
  customCheck?: () => boolean

  // Show content to admins regardless of other permissions
  allowAdmins?: boolean

  // Whether to show fallback content when access is denied
  showFallback?: boolean

  // Show default fallback message if no fallback slot provided
  showDefaultFallback?: boolean

  // Custom fallback message
  fallbackMessage?: string

  // Debug mode - logs permission checks to console
  debug?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  requireAll: false,
  allowAdmins: true,
  showFallback: true,
  showDefaultFallback: false,
  fallbackMessage: 'You do not have permission to view this content',
  debug: false
})

const {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  hasRole,
  hasAnyRole,
  isSuperUser,
  isReady,
  currentPermissions,
  currentRole
} = usePermissions()

const hasAccess = computed(() => {
  // Wait for permissions to be loaded
  if (!isReady.value) {
    if (props.debug) {
      console.log('[PermissionComponent] Waiting for permissions to load...')
    }
    return false
  }

  // Custom check takes precedence
  if (props.customCheck) {
    const customResult = props.customCheck()
    if (props.debug) {
      console.log('[PermissionComponent] Custom check result:', customResult)
    }
    return customResult
  }

  // Admins have access by default (unless explicitly disabled)
  if (props.allowAdmins && isSuperUser.value) {
    if (props.debug) {
      console.log('[PermissionComponent] Admin access granted')
    }
    return true
  }

  // Check for wildcard permission (system admin with *)
  if (currentPermissions.value.includes('*')) {
    if (props.debug) {
      console.log('[PermissionComponent] Wildcard permission granted')
    }
    return true
  }

  let permissionAccess = true
  let roleAccess = true

  // Check permissions
  if (props.permission) {
    if (Array.isArray(props.permission)) {
      permissionAccess = props.requireAll
        ? hasAllPermissions(props.permission).value
        : hasAnyPermission(props.permission).value

      if (props.debug) {
        console.log('[PermissionComponent] Permission check:', {
          required: props.permission,
          userPermissions: currentPermissions.value,
          requireAll: props.requireAll,
          result: permissionAccess
        })
      }
    } else {
      permissionAccess = hasPermission(props.permission).value

      if (props.debug) {
        console.log('[PermissionComponent] Single permission check:', {
          required: props.permission,
          userPermissions: currentPermissions.value,
          result: permissionAccess
        })
      }
    }
  }

  // Check roles
  if (props.role) {
    if (Array.isArray(props.role)) {
      roleAccess = hasAnyRole(props.role).value

      if (props.debug) {
        console.log('[PermissionComponent] Role check:', {
          required: props.role,
          userRole: currentRole.value,
          result: roleAccess
        })
      }
    } else {
      roleAccess = hasRole(props.role).value

      if (props.debug) {
        console.log('[PermissionComponent] Single role check:', {
          required: props.role,
          userRole: currentRole.value,
          result: roleAccess
        })
      }
    }
  }

  // Both permission and role checks must pass if both are specified
  if (props.permission && props.role) {
    const result = permissionAccess && roleAccess
    if (props.debug) {
      console.log('[PermissionComponent] Combined check result:', result)
    }
    return result
  }

  // If only one is specified, that one must pass
  if (props.permission) {
    return permissionAccess
  }

  if (props.role) {
    return roleAccess
  }

  // If no restrictions specified, allow access (authenticated users)
  if (props.debug) {
    console.log('[PermissionComponent] No restrictions, allowing access')
  }
  return true
})

// Watch for permission changes in debug mode
if (props.debug) {
  watch(hasAccess, (newValue, oldValue) => {
    if (newValue !== oldValue) {
      console.log(`[PermissionComponent] Access changed from ${oldValue} to ${newValue}`)
    }
  })
}
</script>

<style scoped>
.permission-denied {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 1rem;
  background-color: rgba(156, 163, 175, 0.1);
  border-radius: 0.375rem;
  min-height: 2.5rem;
}
</style>

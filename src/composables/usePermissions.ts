// composables/usePermissions.ts
import { computed, type ComputedRef } from 'vue'
import { useUserStore } from '@/stores/user'
import { PERMISSIONS, type PermissionName } from '@/types/permissions'

export function usePermissions() {
  const userStore = useUserStore()

  // Check if user has a specific permission
  const hasPermission = (permission: PermissionName): ComputedRef<boolean> => {
  return computed(() => {
    if (!userStore.initialized || !userStore.user) return false
    // Wildcard
    if (userStore.isSuperUser) return true
    // Normal check
    return userStore.user.permissions.some((p: any) => p === permission)
  })
}

const hasAnyPermission = (permissions: PermissionName[]): ComputedRef<boolean> => {
  return computed(() => {
    if (!userStore.initialized || !userStore.user) return false
    if (userStore.user.permissions.some((p: any) => p.codename === '*')) return true
    return permissions.some(permission =>
      userStore.user.permissions.some((p: any) => p.codename === permission)
    )
  })
}

const hasAllPermissions = (permissions: PermissionName[]): ComputedRef<boolean> => {
  return computed(() => {
    if (!userStore.initialized || !userStore.user) return false
    if (userStore.user.permissions.some((p: any) => p.codename === '*')) return true
    return permissions.every(permission =>
      userStore.user.permissions.some((p: any) => p.codename === permission)
    )
  })
}


  // Check if user is superUser
  const isSuperUser = computed(() => {
    if (!userStore.initialized || !userStore.user) return false
    return userStore.user.is_superuser
  })

  // Get current user permissions
  const currentPermissions = computed(() => {
    if (!userStore.initialized) return []
    return userStore.user?.permissions || []
  })

  // Check if store is ready
  const isReady = computed(() => {
    return userStore.initialized
  })

  // Check if user is authenticated
  const isAuthenticated = computed(() => {
    return userStore.isAuthenticated
  })
const canViewUsers = computed(() => hasPermission(PERMISSIONS.VIEW_USER).value)
const canAddUsers = computed(() => hasPermission(PERMISSIONS.ADD_USER).value)
const canEditUsers = computed(() => hasPermission(PERMISSIONS.CHANGE_USER).value)

const canManageUsers = computed(() =>
  hasAnyPermission([
    PERMISSIONS.ADD_USER,
    PERMISSIONS.VIEW_USER,
    PERMISSIONS.CHANGE_USER,
  ]).value
)
const canViewClients = computed(() => hasPermission(PERMISSIONS.VIEW_CLIENT).value)
const canAddClients = computed(() => hasPermission(PERMISSIONS.ADD_CLIENT).value)
const canEditClients = computed(() => hasPermission(PERMISSIONS.CHANGE_CLIENT).value)
const canManageClients = computed(() =>
  hasAnyPermission([
    PERMISSIONS.VIEW_CLIENT,
    PERMISSIONS.ADD_CLIENT,
    PERMISSIONS.CHANGE_CLIENT,
  ]).value
)

  // Team Permissions
  const canViewTeams = computed(() => hasPermission(PERMISSIONS.VIEW_TEAM).value)
  const canAddTeams = computed(() => hasPermission(PERMISSIONS.ADD_TEAM).value)
  const canEditTeams = computed(() => hasPermission(PERMISSIONS.CHANGE_TEAM).value)
  const canManageTeams = computed(() =>
    hasAnyPermission([
      PERMISSIONS.ADD_TEAM,
      PERMISSIONS.CHANGE_TEAM,
    ]).value
  )

const canViewProjects = computed(() =>hasPermission(PERMISSIONS.VIEW_PROJECT).value)
const canAddProjects = computed(() =>hasPermission(PERMISSIONS.ADD_PROJECT).value)
const canEditProjects = computed(() =>hasPermission(PERMISSIONS.CHANGE_PROJECT).value)
const canManageProjects = computed(() =>
  hasAnyPermission([
    PERMISSIONS.ADD_PROJECT,
    PERMISSIONS.CHANGE_PROJECT,
  ]).value
)

// Roles permissions
const canViewRoles = computed(() => hasPermission(PERMISSIONS.VIEW_ROLE).value)
const canAddRoles = computed(() => hasPermission(PERMISSIONS.ADD_ROLE).value)
const canEditRoles = computed(() => hasPermission(PERMISSIONS.CHANGE_ROLE).value)
const canManageRoles = computed(() =>
  hasAnyPermission([
    PERMISSIONS.ADD_ROLE,
    PERMISSIONS.CHANGE_ROLE,

  ]).value
)

  return {
    // Store status
    isReady,
    isAuthenticated,

    // Permission checks
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,


    // Admin checks
    isSuperUser,


    // Current user data
    currentPermissions,

    // Teams
    canViewTeams,
    canAddTeams,
    canEditTeams,
    canManageTeams,

    // Roles
    canViewRoles,
    canAddRoles,
    canEditRoles,
    canManageRoles,
    // Users
    canViewUsers,
    canAddUsers,
    canEditUsers,
    canManageUsers,
    // Clients
    canViewClients,
    canAddClients,
    canEditClients,
    canManageClients,
    // Projects
    canViewProjects,
    canAddProjects,
    canEditProjects,
    canManageProjects,
  }
}


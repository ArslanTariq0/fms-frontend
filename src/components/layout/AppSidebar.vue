<template>
  <aside
    :class="[
      'fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-99999 border-r border-gray-200',
      {
        'lg:w-[290px]': isExpanded || isMobileOpen || isHovered,
        'lg:w-[90px]': !isExpanded && !isHovered,

        'translate-x-0 w-[290px]': isMobileOpen,
        'max-lg:-translate-x-full': !isMobileOpen,

        'lg:translate-x-0': true,
      },
    ]"
    @mouseenter="!isExpanded && (isHovered = true)"
    @mouseleave="isHovered = false"
  >
    <div :class="['py-8 flex', !isExpanded && !isHovered ? 'lg:justify-center' : 'justify-start']">
      <router-link to="/">
        <img
          v-if="isExpanded || isHovered || isMobileOpen"
          class="dark:hidden"
          src="/images/logo/logo.svg"
          alt="Logo"
          width="150"
          height="40"
        />
        <img
          v-if="isExpanded || isHovered || isMobileOpen"
          class="hidden dark:block"
          src="/images/logo/logo-dark.svg"
          alt="Logo"
          width="150"
          height="40"
        />
        <img v-else src="/images/logo/logo-icon.svg" alt="Logo" width="32" height="32" />
      </router-link>
    </div>
    <div class="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
      <nav class="mb-6">
        <div class="flex flex-col gap-4">
          <div v-for="(menuGroup, groupIndex) in filteredMenuGroups" :key="groupIndex">
            <h2
              v-if="menuGroup.items.length > 0"
              :class="[
                'mb-4 text-xs uppercase flex leading-[20px] text-gray-400',
                !isExpanded && !isHovered ? 'lg:justify-center' : 'justify-start',
              ]"
            >
              <template v-if="isExpanded || isHovered || isMobileOpen">
                {{ menuGroup.title }}
              </template>
              <HorizontalDots v-else />
            </h2>
            <ul class="flex flex-col gap-4">
              <li v-for="(item, index) in menuGroup.items" :key="item.name">
                <button
                  v-if="item.subItems && hasAccessToSubItems(item)"
                  v-permission="item.permissions"
                  @click="toggleSubmenu(groupIndex, index)"
                  :class="[
                    'menu-item group w-full',
                    {
                      'menu-item-active': isSubmenuOpen(groupIndex, index),
                      'menu-item-inactive': !isSubmenuOpen(groupIndex, index),
                    },
                    !isExpanded && !isHovered ? 'lg:justify-center' : 'lg:justify-start',
                  ]"
                >
                  <span
                    :class="[
                      isSubmenuOpen(groupIndex, index)
                        ? 'menu-item-icon-active'
                        : 'menu-item-icon-inactive',
                    ]"
                  >
                    <component :is="item.icon" />
                  </span>
                  <span v-if="isExpanded || isHovered || isMobileOpen" class="menu-item-text">{{
                    item.name
                  }}</span>
                  <ChevronDownIcon
                    v-if="isExpanded || isHovered || isMobileOpen"
                    :class="[
                      'ml-auto w-5 h-5 transition-transform duration-200',
                      {
                        'rotate-180 text-brand-500': isSubmenuOpen(groupIndex, index),
                      },
                    ]"
                  />
                </button>
                <router-link
                  v-else-if="item.path"
                  v-permission="item.permissions"
                  :to="item.path"
                  :class="[
                    'menu-item group',
                    {
                      'menu-item-active': isActive(item.path),
                      'menu-item-inactive': !isActive(item.path),
                    },
                  ]"
                >
                  <span
                    :class="[
                      isActive(item.path) ? 'menu-item-icon-active' : 'menu-item-icon-inactive',
                    ]"
                  >
                    <component :is="item.icon" />
                  </span>
                  <span v-if="isExpanded || isHovered || isMobileOpen" class="menu-item-text">{{
                    item.name
                  }}</span>
                </router-link>
                <transition
                  @enter="startTransition"
                  @after-enter="endTransition"
                  @before-leave="startTransition"
                  @after-leave="endTransition"
                >
                  <div
                    v-show="
                      isSubmenuOpen(groupIndex, index) && (isExpanded || isHovered || isMobileOpen)
                    "
                  >
                    <ul class="mt-2 space-y-1 ml-9">
                      <li v-for="subItem in getFilteredSubItems(item)" :key="subItem.name">
                        <router-link
                          v-permission="subItem.permissions"
                          :to="subItem.path"
                          :class="[
                            'menu-dropdown-item',
                            {
                              'menu-dropdown-item-active': isActive(subItem.path),
                              'menu-dropdown-item-inactive': !isActive(subItem.path),
                            },
                          ]"
                        >
                          {{ subItem.name }}
                          <span class="flex items-center gap-1 ml-auto">
                            <span
                              v-if="subItem.new"
                              :class="[
                                'menu-dropdown-badge',
                                {
                                  'menu-dropdown-badge-active': isActive(subItem.path),
                                  'menu-dropdown-badge-inactive': !isActive(subItem.path),
                                },
                              ]"
                            >
                              new
                            </span>
                            <span
                              v-if="subItem.pro"
                              :class="[
                                'menu-dropdown-badge',
                                {
                                  'menu-dropdown-badge-active': isActive(subItem.path),
                                  'menu-dropdown-badge-inactive': !isActive(subItem.path),
                                },
                              ]"
                            >
                              pro
                            </span>
                          </span>
                        </router-link>
                      </li>
                    </ul>
                  </div>
                </transition>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePermissions } from '@/composables/usePermissions'
import { PERMISSIONS } from '@/types/permissions'

import {
  GridIcon,
  ChevronDownIcon,
  HorizontalDots,
  TeamsIcon,
  ProjectsIcon,
  RolesIcon,
  UsersIcon,
  InventoryIcon,
  ProductsIcon,
  SalesIcon,
  PurchaseIcon,
  ReturnsIcon,
  ExpenseIcon,
  ReportIcon,
} from '../../icons'
import { useSidebar } from '@/composables/useSidebar'

const route = useRoute()
const { isSuperUser, currentRole, currentPermissions } = usePermissions()

const { isExpanded, isMobileOpen, isHovered, openSubmenu } = useSidebar()

const menuGroups = [
  {
    title: 'Main Menu',
    items: [
      {
        icon: GridIcon,
        name: 'Dashboard',
        path: '/',
        // permissions: [PERMISSIONS.CAN_VIEW_DASHBOARD],
      },
      {
        name: 'Products',
        icon: ProductsIcon,
        path: '/products',
      },
      {
        name: 'Suppliers',
        icon: UsersIcon,
        path: '/suppliers',
      },
      {
        name: 'Inventory',
        icon: InventoryIcon,
        path: '/inventory',
      },
      {
        name: 'Customers',
        icon: TeamsIcon,
        path: '/customers',
      },
      {
        name: 'Sales',
        icon: SalesIcon,
        path: '/sales',
      },
      {
        name: 'Purchases',
        icon: PurchaseIcon,
        path: '/purchases',
      },
      {
        name: 'Expenses',
        icon: ExpenseIcon,
        subItems: [
          { name: 'All Expenses', path: '/expenses' },
          { name: 'Categories', path: '/expense-categories' },
        ],
      },
      // {
      //   name: 'Returns & Adjustments',
      //   icon: ReturnsIcon,   // see icon snippet below
      //   path: '/returns-adjustments',
      // },
    ],
  },
  {
    title: 'Reports',
    items: [
      {
        name: 'Reports',
        icon: ReportIcon,
        subItems: [
          { name: 'Overview', path: '/reports' },
          { name: 'Profit & Loss', path: '/reports/profit-loss' },
          { name: 'Accounts Receivable', path: '/reports/receivables' },
          { name: 'Accounts Payable', path: '/reports/payables' },
          { name: 'Sales Report', path: '/reports/sales' },
          { name: 'Purchase Report', path: '/reports/purchases' },
          { name: 'Customer Ledger', path: '/reports/customer-ledger' },
          { name: 'Supplier Ledger', path: '/reports/supplier-ledger' },
          { name: 'Stock Status', path: '/reports/stock-status' },
          { name: 'Stock Valuation', path: '/reports/stock-valuation' },
          { name: 'Stock Movement', path: '/reports/stock-movement' },
          { name: 'Expiry Report', path: '/reports/expiry' },
          { name: 'Dead Stock', path: '/reports/dead-stock' },
          { name: 'Product Performance', path: '/reports/product-performance' },
          { name: 'Expense Report', path: '/reports/expenses' },
        ],
      },
    ],
  },
]

// Filter menu groups and items based on permissions
const filteredMenuGroups = computed(() => {
  return menuGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => hasAccessToItem(item)),
    }))
    .filter((group) => group.items.length > 0)
})

const isActive = (path) => route.path === path

const toggleSubmenu = (groupIndex, itemIndex) => {
  const key = `${groupIndex}-${itemIndex}`
  openSubmenu.value = openSubmenu.value === key ? null : key
}

const isAnySubmenuRouteActive = computed(() => {
  return filteredMenuGroups.value.some((group) =>
    group.items.some(
      (item) => item.subItems && item.subItems.some((subItem) => isActive(subItem.path)),
    ),
  )
})

const isSubmenuOpen = (groupIndex, itemIndex) => {
  const key = `${groupIndex}-${itemIndex}`
  return (
    openSubmenu.value === key ||
    (isAnySubmenuRouteActive.value &&
      filteredMenuGroups.value[groupIndex].items[itemIndex].subItems?.some((subItem) =>
        isActive(subItem.path),
      ))
  )
}

const startTransition = (el) => {
  el.style.height = 'auto'
  const height = el.scrollHeight
  el.style.height = '0px'
  el.offsetHeight // force reflow
  el.style.height = height + 'px'
}

const endTransition = (el) => {
  el.style.height = ''
}

// Permission checking functions
const hasAccessToItem = (item) => {
  // If no permissions specified, item is available to all authenticated users
  if (!item.permissions) return true

  return checkItemPermissions(item.permissions)
}

const hasAccessToSubItems = (item) => {
  if (!item.subItems) return false

  return item.subItems.some((subItem) => hasAccessToItem(subItem))
}

const getFilteredSubItems = (item) => {
  if (!item.subItems) return []

  return item.subItems.filter((subItem) => hasAccessToItem(subItem))
}

const checkItemPermissions = (permissions) => {
  // Admins have access to everything
  if (isSuperUser.value) return true

  // Handle array of permission strings
  if (Array.isArray(permissions)) {
    return permissions.some((permission) => currentPermissions.value.includes(permission))
  }

  // Handle object with permission and role checks
  if (typeof permissions === 'object' && permissions !== null) {
    let hasAccess = false

    // Check permissions
    if (permissions.permission) {
      if (Array.isArray(permissions.permission)) {
        hasAccess = permissions.requireAll
          ? permissions.permission.every((p) => currentPermissions.value.includes(p))
          : permissions.permission.some((p) => currentPermissions.value.includes(p))
      } else {
        hasAccess = currentPermissions.value.includes(permissions.permission)
      }
    }

    // Check roles - now handles multiple user roles
    if (permissions.role) {
      const roleCheck = Array.isArray(permissions.role)
        ? permissions.role.some((r) => currentRole.value.includes(r))
        : currentRole.value.includes(permissions.role)

      // If both permission and role are specified, both must pass
      if (permissions.permission) {
        hasAccess = hasAccess && roleCheck
      } else {
        hasAccess = roleCheck
      }
    }

    return hasAccess
  }

  // Handle single permission string
  if (typeof permissions === 'string') {
    return currentPermissions.value.includes(permissions)
  }

  return false
}

// Debug helper to show current user permissions (remove in production)
const debugPermissions = computed(() => {
  if (process.env.NODE_ENV === 'development') {
    return {
      permissions: currentPermissions.value,
      isAdmin: isSuperUser.value,
    }
  }
  return null
})

// Log permission info in development mode
if (process.env.NODE_ENV === 'development') {
  console.log('User Permissions Debug:', debugPermissions.value)
}
</script>

<style scoped>
/* Styles removed - unused classes that were causing Tailwind errors */
</style>

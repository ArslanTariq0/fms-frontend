// router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user.ts'
// import { PERMISSIONS } from '@/types/permissions'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { left: 0, top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'Ecommerce',
      component: () => import('../views/Dashboard.vue'),
      meta: {
        title: 'Dashboard',
        requiresAuth: true,
      },
    },
    // {
    //   path: '/notifications',
    //   name: 'Notifications',
    //   component: () => import('../views/NotificationsPage.vue'),
    //   meta: {
    //     title: 'Notifications',
    //     requiresAuth: true,
    //   },
    // },
    {
      path: '/forgot-password',
      name: 'ForgotPassword',
      component: () => import('@/views/auth/forgotPassword.vue'),
      meta: {
        title: 'Forgot Password',
        guestOnly: true,
      },
    },

    {
      path: '/unauthorized',
      name: 'Unauthorized',
      component: () => import('@/views/errors/Unauthorized.vue'),
      meta: {
        title: 'Unauthorized',
        requiresAuth: true,
      },
    },
    {
      path: '/signin',
      name: 'Signin',
      component: () => import('../views/auth/Signin.vue'),
      meta: {
        title: 'Signin',
        requiresAuth: false,
      },
    },
    {
      path: '/reset-password/:uid/:token',
      name: 'ResetPassword',
      component: () => import('@/views/auth/resetPassword.vue'),
      meta: {
        title: 'Reset Password',
        requiresAuth: false,
      },
    },
    {
      path: '/change-password',
      name: 'ChangePassword',
      component: () => import('@/views/change-pasword/changePassword.vue'),
      meta: {
        title: 'Change Password',
        requiresAuth: true,
      },
    },

    {
      path: '/products',
      name: 'Product',
      component: () => import('@/views/product-catalog/List.vue'),
      meta: {
        title: 'Products Catalogs',
        requiresAuth: true,
      },
    },
    {
      path: '/products/:id',
      name: 'ProductDetail',
      component: () => import('@/views/product-catalog/Detail.vue'),
      meta: {
        title: 'Product Detail',
        requiresAuth: true,
      },
      props: true,
    },
    {
      path: '/suppliers',
      name: 'Suppliers',
      component: () => import('@/views/supplier-managemet/List.vue'),
      meta: {
        title: 'Supplier Management',
        requiresAuth: true,
      },
    },
    {
      path: '/suppliers/:id',
      name: 'SupplierDetail',
      component: () => import('@/views/supplier-managemet/Detail.vue'),
      meta: {
        title: 'Supplier Detail',
        requiresAuth: true,
      },
      props: true,
    },

    {
      path: '/customers',
      name: 'Customers',
      component: () => import('@/views/customer-managment/List.vue'),
      meta: {
        title: 'Customer Management',
        requiresAuth: true,
      },
    },
    {
      path: '/customers/:id',
      name: 'CustomerDetail',
      component: () => import('@/views/customer-managment/Detail.vue'),
      meta: {
        title: 'Customer Detail',
        requiresAuth: true,
      },
      props: true,
    },
    {
      path: '/inventory',
      name: 'Inventory',
      component: () => import('@/views/inventory-ledger/List.vue'),
      meta: {
        title: 'Inventory Ledger',
        requiresAuth: true,
      },
    },
    {
      path: '/inventory/:id',
      name: 'InventoryDetail',
      component: () => import('@/views/inventory-ledger/Detail.vue'),
      meta: {
        title: 'Inventory Ledger Detail',
        requiresAuth: true,
      },
      props: true,
    },
    {
      path: '/purchases',
      name: 'Purchase',
      component: () => import('@/views/purchase-managment/List.vue'),
      meta: {
        title: 'Purchase',
        requiresAuth: true,
      },
    },
    {
      path: '/purchases/:id',
      name: 'PurchaseDetail',
      component: () => import('@/views/purchase-managment/Detail.vue'),
      meta: {
        title: 'Purchase Detail',
        requiresAuth: true,
      },
      props: true,
    },

    {
      path: '/sales',
      name: 'Sales',
      component: () => import('@/views/sales-order-managment/List.vue'),
      meta: { title: 'Sales Orders Management', requiresAuth: true },
    },
    {
      path: '/sales/:id',
      name: 'SaleDetail',
      component: () => import('@/views/sales-order-managment/Detail.vue'),
      meta: { title: 'Sale Detail', requiresAuth: true },
      props: true,
    },

    {
      path: '/payments',
      name: 'Payments',
      component: () => import('@/views/payment-collection/List.vue'),
      meta: {
        title: 'Payments',
        requiresAuth: true,
      },
    },
    {
      path: '/expenses',
      name: 'Expenses',
      component: () => import('@/views/expense-management/List.vue'),
      meta: { title: 'Expenses', requiresAuth: true },
    },
    {
      path: '/expenses/:id',
      name: 'ExpenseDetail',
      component: () => import('@/views/expense-management/Detail.vue'),
      meta: { title: 'Expense Detail', requiresAuth: true },
      props: true,
    },
    {
      path: '/expense-categories',
      name: 'ExpenseCategories',
      component: () => import('@/views/expense-management/Categories.vue'),
      meta: { title: 'Expense Categories', requiresAuth: true },
    },
    // {
    //   path: '/returns-adjustments',
    //   name: 'ReturnsAdjustments',
    //   component: () => import('@/views/returns-adjustments/List.vue'),
    //   meta: {
    //     title: 'Returns & Adjustments',
    //     requiresAuth: true,
    //   },
    // },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/views/errors/notFound.vue'),
      meta: {
        title: 'Page Not Found',
        requiresAuth: false,
      },
    },
  ],
})

// Navigation guard with proper auth initialization
router.beforeEach(async (to, from, next) => {
  try {
    document.title = `FMS - ${to.meta.title}`

    const userStore = useUserStore()

    // For non-authenticated routes
    if (!to.meta.requiresAuth) {
      // Redirect authenticated users away from auth pages
      if ((to.path === '/signin' || to.meta.guestOnly) && userStore.isAuthenticated) {
        return next('/')
      }
      return next()
    }

    // Initialize auth if not done yet (this fetches current user from API)
    if (!userStore.initialized) {
      await userStore.initializeAuth()
    }

    // Wait for loading to complete
    while (userStore.isLoading) {
      await new Promise((resolve) => setTimeout(resolve, 50))
    }

    // Check authentication
    if (!userStore.isAuthenticated) {
      return next({
        path: '/signin',
        query: { redirect: to.fullPath },
      })
    }

    // Check route-specific permissions
    const permissions = to.meta.permissions as any
    if (permissions) {
      const hasAccess = checkPermissions(userStore, permissions)
      if (!hasAccess) {
        return next({
          name: 'Unauthorized',
          query: { redirect: to.fullPath },
        })
      }
    }

    next()
  } catch (error) {
    console.error('Navigation guard error:', error)
    // On error, redirect to signin to be safe
    next('/signin')
  }
})

export default router

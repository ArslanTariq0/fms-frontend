<template>
  <div class="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 overflow-hidden">
    <!-- Header -->
    <div class="p-6 border-b border-gray-200 dark:border-gray-800">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Recent Sales</h3>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Latest customer transactions</p>
        </div>
        <router-link
          to="/sales"
          class="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors"
        >
          View All →
        </router-link>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="p-6">
      <div v-for="i in 5" :key="i" class="flex items-center gap-4 mb-4 last:mb-0 animate-pulse">
        <div class="w-10 h-10 bg-gray-200 rounded-lg dark:bg-gray-800"></div>
        <div class="flex-1">
          <div class="h-4 bg-gray-200 rounded w-32 mb-2 dark:bg-gray-800"></div>
          <div class="h-3 bg-gray-200 rounded w-24 dark:bg-gray-800"></div>
        </div>
        <div class="h-4 bg-gray-200 rounded w-20 dark:bg-gray-800"></div>
      </div>
    </div>

    <!-- Sales List -->
    <div v-else class="divide-y divide-gray-200 dark:divide-gray-800">
      <div
        v-for="sale in data"
        :key="sale.id"
        class="p-6 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
        @click="viewSaleDetail(sale.id)"
      >
        <div class="flex items-center gap-4">
          <!-- Icon -->
          <div
            class="flex items-center justify-center w-10 h-10 rounded-lg"
            :class="getStatusIconClass(sale.status)"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>

          <!-- Details -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <p class="font-medium text-gray-900 dark:text-white truncate">{{ sale.customer }}</p>
              <span :class="getStatusBadgeClass(sale.status)">
                {{ getStatusText(sale.status) }}
              </span>
            </div>
            <div class="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
              <span class="flex items-center gap-1">
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                  />
                </svg>
                {{ sale.id }}
              </span>
              <span class="flex items-center gap-1">
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
                {{ sale.items }} items
              </span>
              <span class="flex items-center gap-1">
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                {{ formatDate(sale.date) }}
              </span>
            </div>
          </div>

          <!-- Amount -->
          <div class="text-right">
            <p class="font-semibold text-gray-900 dark:text-white">
              Rs. {{ formatNumber(sale.amount) }}
            </p>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="data.length === 0" class="p-12 text-center">
        <svg
          class="w-16 h-16 mx-auto mb-4 text-gray-400 dark:text-gray-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <p class="text-gray-500 dark:text-gray-400">No recent sales</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface SaleData {
  id: string
  customer: string
  amount: number
  status: 'paid' | 'pending' | 'partial'
  date: string
  items: number
}

interface Props {
  data: SaleData[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const getStatusBadgeClass = (status: string): string => {
  const classes = {
    paid: 'px-2 py-0.5 text-xs font-medium rounded-full bg-success-50 text-success-700 dark:bg-success-950 dark:text-success-400',
    pending: 'px-2 py-0.5 text-xs font-medium rounded-full bg-warning-50 text-warning-700 dark:bg-warning-950 dark:text-warning-400',
    partial: 'px-2 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400'
  }
  return classes[status as keyof typeof classes] || classes.pending
}

const getStatusIconClass = (status: string): string => {
  const classes = {
    paid: 'bg-success-50 text-success-600 dark:bg-success-950 dark:text-success-400',
    pending: 'bg-warning-50 text-warning-600 dark:bg-warning-950 dark:text-warning-400',
    partial: 'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400'
  }
  return classes[status as keyof typeof classes] || classes.pending
}

const getStatusText = (status: string): string => {
  const texts = {
    paid: 'Paid',
    pending: 'Pending',
    partial: 'Partial'
  }
  return texts[status as keyof typeof texts] || 'Pending'
}

const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-PK').format(num)
}

const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) {
    return 'Today'
  } else if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }
}

const viewSaleDetail = (id: string) => {
  // Navigate to sale detail page
  console.log('View sale:', id)
}
</script>

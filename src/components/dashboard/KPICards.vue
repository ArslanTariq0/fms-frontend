<template>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
    <!-- Today's Sales Card -->
    <div
      class="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 transition-all hover:shadow-lg"
    >
      <div v-if="loading" class="animate-pulse">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-gray-200 rounded-xl dark:bg-gray-800"></div>
        </div>
        <div class="h-4 bg-gray-200 rounded w-24 mb-3 dark:bg-gray-800"></div>
        <div class="h-8 bg-gray-200 rounded w-32 mb-2 dark:bg-gray-800"></div>
        <div class="h-4 bg-gray-200 rounded w-28 dark:bg-gray-800"></div>
      </div>

      <div v-else>
        <div class="flex items-center justify-between mb-4">
          <div
            class="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600"
          >
            <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <span
            v-if="data.todaysSales.change !== 0"
            :class="[
              'flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
              data.todaysSales.change > 0
                ? 'bg-success-50 text-success-700 dark:bg-success-950 dark:text-success-400'
                : 'bg-error-50 text-error-700 dark:bg-error-950 dark:text-error-400'
            ]"
          >
            <svg
              v-if="data.todaysSales.change > 0"
              class="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
            <svg v-else class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
            {{ Math.abs(data.todaysSales.change).toFixed(1) }}%
          </span>
        </div>

        <div>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Today's Sales</p>
          <h3 class="text-2xl font-bold text-gray-900 dark:text-white mb-1">
            Rs. {{ formatNumber(data.todaysSales.value) }}
          </h3>
          <p class="text-xs text-gray-500 dark:text-gray-400">
            vs Rs. {{ formatNumber(data.todaysSales.previousValue) }} yesterday
          </p>
        </div>
      </div>
    </div>

    <!-- Low Stock Items Card -->
    <div
      class="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 transition-all hover:shadow-lg"
    >
      <div v-if="loading" class="animate-pulse">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-gray-200 rounded-xl dark:bg-gray-800"></div>
        </div>
        <div class="h-4 bg-gray-200 rounded w-24 mb-3 dark:bg-gray-800"></div>
        <div class="h-8 bg-gray-200 rounded w-20 mb-2 dark:bg-gray-800"></div>
        <div class="h-4 bg-gray-200 rounded w-32 dark:bg-gray-800"></div>
      </div>

      <div v-else>
        <div class="flex items-center justify-between mb-4">
          <div
            :class="[
              'flex items-center justify-center w-12 h-12 rounded-xl',
              data.lowStockItems.count > 0
                ? 'bg-gradient-to-br from-warning-500 to-warning-600'
                : 'bg-gradient-to-br from-success-500 to-success-600'
            ]"
          >
            <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
          </div>
          <span
            v-if="data.lowStockItems.count > 0"
            class="flex items-center justify-center w-8 h-8 text-xs font-bold text-white rounded-full bg-error-500 animate-pulse"
          >
            {{ data.lowStockItems.count }}
          </span>
        </div>

        <div>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Low Stock Items</p>
          <h3
            :class="[
              'text-2xl font-bold mb-1',
              data.lowStockItems.count > 0
                ? 'text-warning-600 dark:text-warning-400'
                : 'text-success-600 dark:text-success-400'
            ]"
          >
            {{ data.lowStockItems.count }}
          </h3>
          <p class="text-xs text-gray-500 dark:text-gray-400">
            {{ data.lowStockItems.count > 0 ? 'Requires immediate attention' : 'All stock levels healthy' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Total Inventory Value Card -->
    <div
      class="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 transition-all hover:shadow-lg"
    >
      <div v-if="loading" class="animate-pulse">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-gray-200 rounded-xl dark:bg-gray-800"></div>
        </div>
        <div class="h-4 bg-gray-200 rounded w-24 mb-3 dark:bg-gray-800"></div>
        <div class="h-8 bg-gray-200 rounded w-32 mb-2 dark:bg-gray-800"></div>
        <div class="h-4 bg-gray-200 rounded w-28 dark:bg-gray-800"></div>
      </div>

      <div v-else>
        <div class="flex items-center justify-between mb-4">
          <div
            class="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600"
          >
            <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
              />
            </svg>
          </div>
        </div>

        <div>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Inventory Value</p>
          <h3 class="text-2xl font-bold text-gray-900 dark:text-white mb-1">
            Rs. {{ formatNumber(data.inventoryValue.value) }}
          </h3>
          <p class="text-xs text-gray-500 dark:text-gray-400">At purchase cost</p>
        </div>
      </div>
    </div>

    <!-- Pending Payments Card -->
    <div
      class="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 transition-all hover:shadow-lg"
    >
      <div v-if="loading" class="animate-pulse">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-gray-200 rounded-xl dark:bg-gray-800"></div>
        </div>
        <div class="h-4 bg-gray-200 rounded w-24 mb-3 dark:bg-gray-800"></div>
        <div class="h-8 bg-gray-200 rounded w-32 mb-2 dark:bg-gray-800"></div>
        <div class="h-4 bg-gray-200 rounded w-28 dark:bg-gray-800"></div>
      </div>

      <div v-else>
        <div class="flex items-center justify-between mb-4">
          <div
            class="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600"
          >
            <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
          </div>
          <span
            v-if="data.pendingPayments.invoiceCount > 0"
            class="flex items-center justify-center w-8 h-8 text-xs font-bold text-white rounded-full bg-orange-500"
          >
            {{ data.pendingPayments.invoiceCount }}
          </span>
        </div>

        <div>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">Pending Payments</p>
          <h3 class="text-2xl font-bold text-gray-900 dark:text-white mb-1">
            Rs. {{ formatNumber(data.pendingPayments.amount) }}
          </h3>
          <p class="text-xs text-gray-500 dark:text-gray-400">
            {{ data.pendingPayments.invoiceCount }} invoice{{ data.pendingPayments.invoiceCount !== 1 ? 's' : '' }}
            pending
          </p>
        </div>
      </div>

    </div>

    <!-- ── Net Profit Section ─────────────────────────── -->
    <div class="col-span-full">
      <h2 class="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
        Net Profit Breakdown
      </h2>
    </div>

    <!-- Overall Net Profit -->
    <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <div class="flex items-center justify-between mb-4">
        <div class="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
          <svg class="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <span class="text-xs font-medium text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
      All Time
    </span>
      </div>
      <p class="text-sm text-gray-500 dark:text-gray-400">Overall Net Profit</p>
      <p class="text-2xl font-bold mt-1"
         :class="data.netProfitOverall.value >= 0 ? 'text-gray-900 dark:text-white' : 'text-red-600'">
        Rs. {{ data.netProfitOverall.value.toLocaleString() }}
      </p>
      <div class="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 space-y-1 text-xs">
        <div class="flex justify-between text-gray-400">
          <span>Revenue</span>
          <span>Rs. {{ data.netProfitOverall.revenue.toLocaleString() }}</span>
        </div>
        <div class="flex justify-between text-gray-400">
          <span>− COGS</span>
          <span>Rs. {{ data.netProfitOverall.cogs.toLocaleString() }}</span>
        </div>
        <div class="flex justify-between text-orange-500 dark:text-orange-400">
          <span>− Expenses</span>
          <span>Rs. {{ data.netProfitOverall.expenses.toLocaleString() }}</span>
        </div>
      </div>
    </div>

    <!-- Current Year Net Profit -->
    <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <div class="flex items-center justify-between mb-4">
        <div class="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <svg class="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <span
          :class="data.netProfitCurrentYear.change >= 0
        ? 'text-green-600 bg-green-50 dark:bg-green-900/20'
        : 'text-red-600 bg-red-50 dark:bg-red-900/20'"
          class="text-xs font-medium px-2 py-1 rounded-full"
        >
      {{ data.netProfitCurrentYear.change >= 0 ? '▲' : '▼' }}
      {{ Math.abs(data.netProfitCurrentYear.change).toFixed(1) }}% vs last year
    </span>
      </div>
      <p class="text-sm text-gray-500 dark:text-gray-400">
        Net Profit {{ data.netProfitCurrentYear.year }}
      </p>
      <p class="text-2xl font-bold mt-1"
         :class="data.netProfitCurrentYear.value >= 0 ? 'text-gray-900 dark:text-white' : 'text-red-600'">
        Rs. {{ data.netProfitCurrentYear.value.toLocaleString() }}
      </p>
      <p class="text-xs text-gray-400 mt-1">
        vs Rs. {{ data.netProfitCurrentYear.previousValue.toLocaleString() }} same period last year
      </p>
    </div>

    <!-- Last Month Net Profit -->
    <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <div class="flex items-center justify-between mb-4">
        <div class="p-2 bg-violet-50 dark:bg-violet-900/20 rounded-lg">
          <svg class="w-6 h-6 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        </div>
        <span class="text-xs font-medium text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
      {{ data.netProfitLastMonth.month }}
    </span>
      </div>
      <p class="text-sm text-gray-500 dark:text-gray-400">Last Month Net Profit</p>
      <p class="text-2xl font-bold mt-1"
         :class="data.netProfitLastMonth.value >= 0 ? 'text-gray-900 dark:text-white' : 'text-red-600'">
        Rs. {{ data.netProfitLastMonth.value.toLocaleString() }}
      </p>
      <p class="text-xs mt-1"
         :class="data.netProfitLastMonth.value >= 0 ? 'text-emerald-500' : 'text-red-400'">
        {{ data.netProfitLastMonth.value >= 0 ? 'Profitable month' : 'Loss month' }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
interface KPIData {
  todaysSales: {
    value: number
    change: number
    previousValue: number
  }
  lowStockItems: {
    count: number
  }
  inventoryValue: {
    value: number
  }
  pendingPayments: {
    amount: number
    invoiceCount: number
  }
  netProfitOverall: {
    value: number
    revenue: number
    cogs: number
    expenses: number
  }
  netProfitCurrentYear: {
    value: number
    year: number
    change: number
    previousValue: number
  }
  netProfitLastMonth: {
    value: number
    month: string
  }
}

interface Props {
  data: KPIData
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-PK').format(num)
}
</script>

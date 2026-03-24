<template>
  <div class="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 overflow-hidden">

    <!-- Header -->
    <div class="p-6 border-b border-gray-200 dark:border-gray-800">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Expense Summary</h3>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Spending overview and recent expenses</p>
        </div>
        <router-link
          to="/expenses"
          class="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors"
        >
          View All →
        </router-link>
      </div>
    </div>

    <!-- Loading skeleton -->
    <div v-if="loading" class="p-6 space-y-5 animate-pulse">
      <!-- Stat cards skeleton -->
      <div class="grid grid-cols-3 gap-3">
        <div v-for="i in 3" :key="i" class="h-16 bg-gray-100 dark:bg-gray-800 rounded-xl" />
      </div>
      <!-- Category bars skeleton -->
      <div class="space-y-3">
        <div class="h-3 bg-gray-100 dark:bg-gray-800 rounded w-32" />
        <div v-for="i in 3" :key="i" class="flex items-center gap-3">
          <div class="h-3 bg-gray-100 dark:bg-gray-800 rounded w-20" />
          <div class="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full" />
          <div class="h-3 bg-gray-100 dark:bg-gray-800 rounded w-16" />
        </div>
      </div>
      <!-- Expense rows skeleton -->
      <div class="space-y-3">
        <div v-for="i in 3" :key="i" class="flex items-center gap-4">
          <div class="w-9 h-9 bg-gray-100 dark:bg-gray-800 rounded-lg" />
          <div class="flex-1 space-y-1.5">
            <div class="h-3.5 bg-gray-100 dark:bg-gray-800 rounded w-36" />
            <div class="h-3 bg-gray-100 dark:bg-gray-800 rounded w-24" />
          </div>
          <div class="h-3.5 bg-gray-100 dark:bg-gray-800 rounded w-16" />
        </div>
      </div>
    </div>

    <template v-else-if="data">

      <!-- ── Totals strip ─────────────────────────────────────────────────── -->
      <div class="p-5 border-b border-gray-200 dark:border-gray-800">
        <div class="grid grid-cols-3 gap-3">
          <div class="bg-rose-50 dark:bg-rose-900/20 rounded-xl p-3 text-center">
            <p class="text-xs text-rose-600 dark:text-rose-400 font-medium mb-1">Today</p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              Rs. {{ formatNumber(data.today_total) }}
            </p>
          </div>
          <div class="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-3 text-center">
            <p class="text-xs text-orange-600 dark:text-orange-400 font-medium mb-1">This Month</p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              Rs. {{ formatNumber(data.month_total) }}
            </p>
          </div>
          <div class="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-3 text-center">
            <p class="text-xs text-indigo-600 dark:text-indigo-400 font-medium mb-1">This Year</p>
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              Rs. {{ formatNumber(data.year_total) }}
            </p>
          </div>
        </div>
      </div>

      <!-- ── Top categories ─────────────────────────────────────────────── -->
      <div
        v-if="data.top_categories_this_month?.length"
        class="p-5 border-b border-gray-200 dark:border-gray-800"
      >
        <p class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">
          Top Categories — This Month
        </p>
        <div class="space-y-2.5">
          <div
            v-for="cat in data.top_categories_this_month"
            :key="cat.category_id"
            class="flex items-center gap-3"
          >
            <span class="text-xs text-gray-600 dark:text-gray-400 w-20 shrink-0 truncate">
              {{ cat.category_name }}
            </span>
            <!-- Progress bar -->
            <div class="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
              <div
                class="h-full rounded-full bg-indigo-500 dark:bg-indigo-400 transition-all duration-500"
                :style="{ width: `${categoryBarWidth(cat.total)}%` }"
              />
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="text-xs font-medium text-gray-700 dark:text-gray-300">
                Rs. {{ formatNumber(cat.total) }}
              </span>
              <span class="text-xs text-gray-400 dark:text-gray-500">×{{ cat.count }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Recent expenses ─────────────────────────────────────────────── -->
      <div class="divide-y divide-gray-200 dark:divide-gray-800">
        <div
          v-for="exp in data.recent_expenses"
          :key="exp.id"
          class="px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
          @click="$router.push(`/expenses/${exp.id}`)"
        >
          <div class="flex items-center gap-3">
            <!-- Payment method icon -->
            <div :class="['flex items-center justify-center w-9 h-9 rounded-lg shrink-0', PAYMENT_BG[exp.payment_method] ?? 'bg-gray-100 dark:bg-gray-800']">
              <svg class="w-4 h-4" :class="PAYMENT_ICON_COLOR[exp.payment_method] ?? 'text-gray-500'" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 7H15M9 11H15M9 15H12M5 3H19C19.5523 3 20 3.44772 20 4V21L17.5 19.5L15 21L12 19.5L9 21L6.5 19.5L4 21V4C4 3.44772 4.44772 3 5 3Z" />
              </svg>
            </div>

            <!-- Details -->
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 dark:text-white truncate">{{ exp.title }}</p>
              <div class="flex items-center gap-2 mt-0.5">
                <span class="text-xs text-gray-500 dark:text-gray-400">{{ exp.category }}</span>
                <span class="text-gray-300 dark:text-gray-600">·</span>
                <span class="text-xs text-gray-500 dark:text-gray-400">{{ formatDate(exp.expense_date) }}</span>
              </div>
            </div>

            <!-- Amount -->
            <p class="text-sm font-semibold text-gray-900 dark:text-white shrink-0">
              Rs. {{ formatNumber(exp.amount) }}
            </p>
          </div>
        </div>

        <!-- Empty state -->
        <div v-if="!data.recent_expenses?.length" class="p-12 text-center">
          <svg class="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M9 7H15M9 11H15M9 15H12M5 3H19C19.5523 3 20 3.44772 20 4V21L17.5 19.5L15 21L12 19.5L9 21L6.5 19.5L4 21V4C4 3.44772 4.44772 3 5 3Z" />
          </svg>
          <p class="text-gray-500 dark:text-gray-400">No recent expenses</p>
        </div>
      </div>

    </template>
  </div>
</template>

<script setup lang="ts">
interface TopCategory {
  category_id: number
  category_name: string
  total: number
  count: number
}

interface RecentExpense {
  id: number
  title: string
  category: string
  amount: number
  expense_date: string
  payment_method: string
}

interface ExpenseData {
  today_total: number
  month_total: number
  year_total: number
  top_categories_this_month: TopCategory[]
  recent_expenses: RecentExpense[]
}

const props = withDefaults(
  defineProps<{ data: ExpenseData | null; loading?: boolean }>(),
  { loading: false },
)

const PAYMENT_BG: Record<string, string> = {
  CASH: 'bg-green-50 dark:bg-green-900/30',
  CHEQUE: 'bg-blue-50 dark:bg-blue-900/30',
  CARD: 'bg-purple-50 dark:bg-purple-900/30',
  ONLINE: 'bg-indigo-50 dark:bg-indigo-900/30',
  OTHER: 'bg-gray-100 dark:bg-gray-800',
}
const PAYMENT_ICON_COLOR: Record<string, string> = {
  CASH: 'text-green-600 dark:text-green-400',
  CHEQUE: 'text-blue-600 dark:text-blue-400',
  CARD: 'text-purple-600 dark:text-purple-400',
  ONLINE: 'text-indigo-600 dark:text-indigo-400',
  OTHER: 'text-gray-500',
}

const formatNumber = (n: number): string =>
  new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(n)

const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return 'Today'
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const categoryBarWidth = (total: number): number => {
  const cats = props.data?.top_categories_this_month ?? []
  if (!cats.length) return 0
  const max = Math.max(...cats.map((c) => c.total))
  return max > 0 ? Math.round((total / max) * 100) : 0
}
</script>

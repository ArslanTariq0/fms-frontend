<template>
  <div class="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
    <!-- Header -->
    <div class="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Monthly Comparison</h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Current vs Previous month by category</p>
      </div>
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full bg-brand-600"></div>
          <span class="text-sm text-gray-600 dark:text-gray-400">Current Month</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full bg-gray-400 dark:bg-gray-600"></div>
          <span class="text-sm text-gray-600 dark:text-gray-400">Previous Month</span>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center h-64">
      <div class="text-center">
        <div
          class="inline-block w-12 h-12 border-4 border-gray-200 border-t-brand-600 rounded-full animate-spin dark:border-gray-700"
        ></div>
        <p class="mt-4 text-sm text-gray-500 dark:text-gray-400">Loading comparison data...</p>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="data.current.length === 0"
      class="flex flex-col items-center justify-center py-16"
    >
      <svg
        class="w-14 h-14 text-gray-300 dark:text-gray-600 mb-3"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.5"
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
      <p class="text-sm text-gray-500 dark:text-gray-400">No sales data available yet</p>
    </div>

    <!-- Chart rows -->
    <div v-else class="space-y-8">
      <div v-for="(category, index) in data.current" :key="index" class="space-y-3">

        <!-- Row header: category name + growth/new badge -->
        <div class="flex items-center justify-between">
          <h4 class="font-medium text-gray-900 dark:text-white">{{ category.category }}</h4>

          <span
            v-if="hasPrevious(index)"
            :class="[
              'inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full',
              growthValue(category.value, index) > 0
                ? 'bg-success-50 text-success-700 dark:bg-success-950 dark:text-success-400'
                : growthValue(category.value, index) < 0
                  ? 'bg-error-50 text-error-700 dark:bg-error-950 dark:text-error-400'
                  : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
            ]"
          >
            <svg
              v-if="growthValue(category.value, index) > 0"
              class="w-3 h-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
            <svg
              v-else-if="growthValue(category.value, index) < 0"
              class="w-3 h-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
            {{ Math.abs(growthValue(category.value, index)) }}% vs last month
          </span>

          <span
            v-else
            class="px-2 py-0.5 text-xs font-semibold rounded-full bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
          >
            New category
          </span>
        </div>

        <!-- Current Month Bar -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-sm">
            <span class="text-gray-600 dark:text-gray-400">Current</span>
            <span class="font-semibold text-gray-900 dark:text-white">
              Rs. {{ formatNumber(category.value) }}
            </span>
          </div>
          <div class="relative w-full h-7 bg-gray-100 rounded-lg overflow-hidden dark:bg-gray-800">
            <div
              class="absolute top-0 left-0 h-full bg-gradient-to-r from-brand-600 to-brand-500 rounded-lg transition-all duration-700 flex items-center justify-end pr-3"
              :style="{ width: `${calculateBarWidth(category.value)}%` }"
            >
              <span v-if="calculateBarWidth(category.value) > 12" class="text-xs font-semibold text-white">
                {{ calculateBarWidth(category.value) }}%
              </span>
            </div>
          </div>
        </div>

        <!-- Previous Month Bar -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-sm">
            <span class="text-gray-600 dark:text-gray-400">Previous</span>
            <span class="font-semibold text-gray-900 dark:text-white">
              {{ hasPrevious(index) ? `Rs. ${formatNumber(getPreviousValue(index))}` : '—' }}
            </span>
          </div>
          <div class="relative w-full h-7 bg-gray-100 rounded-lg overflow-hidden dark:bg-gray-800">
            <!-- filled bar: only when previous exists and value > 0 -->
            <div
              v-if="hasPrevious(index) && getPreviousValue(index) > 0"
              class="absolute top-0 left-0 h-full bg-gray-400 dark:bg-gray-600 rounded-lg transition-all duration-700 flex items-center justify-end pr-3"
              :style="{ width: `${calculateBarWidth(getPreviousValue(index))}%` }"
            >
              <span v-if="calculateBarWidth(getPreviousValue(index)) > 12" class="text-xs font-semibold text-white">
                {{ calculateBarWidth(getPreviousValue(index)) }}%
              </span>
            </div>
            <!-- placeholder when nothing to show -->
            <div v-else class="absolute inset-0 flex items-center pl-3">
              <span class="text-xs text-gray-400 dark:text-gray-600 italic">No data</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Summary totals -->
    <div
      v-if="!loading && data.current.length > 0"
      class="grid grid-cols-2 gap-4 pt-6 mt-8 border-t border-gray-200 dark:border-gray-800"
    >
      <div class="text-center p-4 bg-brand-50 dark:bg-brand-950 rounded-xl">
        <p class="text-xs text-brand-600 dark:text-brand-400 mb-1">Current Month Total</p>
        <p class="text-xl font-bold text-brand-700 dark:text-brand-300">
          Rs. {{ formatNumber(currentTotal) }}
        </p>
      </div>
      <div class="text-center p-4 bg-gray-100 dark:bg-gray-800 rounded-xl">
        <p class="text-xs text-gray-600 dark:text-gray-400 mb-1">Previous Month Total</p>
        <p class="text-xl font-bold text-gray-700 dark:text-gray-300">
          {{ previousTotal > 0 ? `Rs. ${formatNumber(previousTotal)}` : '—' }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface CategoryData {
  category: string
  value: number
}

interface MonthlyData {
  current: CategoryData[]
  previous: CategoryData[]
}

interface Props {
  data: MonthlyData
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

// ─── safe accessors ────────────────────────────────────────────

/** Does a previous-month entry actually exist at this index? */
const hasPrevious = (index: number): boolean => {
  return Array.isArray(props.data.previous) && index < props.data.previous.length
}

/** Return the previous value at index, defaulting to 0 when missing. */
const getPreviousValue = (index: number): number => {
  return hasPrevious(index) ? props.data.previous[index].value : 0
}

/** Pre-calculated growth so the template stays clean. */
const growthValue = (currentVal: number, index: number): number => {
  return calculateGrowth(currentVal, getPreviousValue(index))
}

// ─── computed totals ───────────────────────────────────────────

const currentTotal = computed(() => {
  return props.data.current.reduce((sum, item) => sum + item.value, 0)
})

const previousTotal = computed(() => {
  if (!Array.isArray(props.data.previous)) return 0
  return props.data.previous.reduce((sum, item) => sum + item.value, 0)
})

// ─── bar sizing ────────────────────────────────────────────────

const maxValue = computed(() => {
  const allValues = [
    ...props.data.current.map(d => d.value),
    ...(Array.isArray(props.data.previous) ? props.data.previous.map(d => d.value) : [])
  ]
  // guarantee we never divide by zero
  return Math.max(...allValues, 1)
})

const calculateBarWidth = (value: number): number => {
  return Math.round((value / maxValue.value) * 100)
}

// ─── helpers ───────────────────────────────────────────────────

const calculateGrowth = (current: number, previous: number): number => {
  if (previous === 0) return current > 0 ? 100 : 0
  return Math.round(((current - previous) / previous) * 100)
}

const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-PK').format(num)
}
</script>

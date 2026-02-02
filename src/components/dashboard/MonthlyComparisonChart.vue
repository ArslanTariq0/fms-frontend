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
    <div v-if="loading" class="flex items-center justify-center h-80">
      <div class="text-center">
        <div
          class="inline-block w-12 h-12 border-4 border-gray-200 border-t-brand-600 rounded-full animate-spin dark:border-gray-700"
        ></div>
        <p class="mt-4 text-sm text-gray-500 dark:text-gray-400">Loading comparison data...</p>
      </div>
    </div>

    <!-- Chart -->
    <div v-else class="space-y-8">
      <div v-for="(category, index) in data.current" :key="index" class="space-y-3">
        <div class="flex items-center justify-between">
          <h4 class="font-medium text-gray-900 dark:text-white">{{ category.category }}</h4>
          <div class="flex items-center gap-4">
            <span class="text-sm text-gray-500 dark:text-gray-400">
              {{ calculateGrowth(category.value, data.previous[index].value) }}%
            </span>
          </div>
        </div>

        <!-- Current Month Bar -->
        <div class="space-y-2">
          <div class="flex items-center justify-between text-sm">
            <span class="text-gray-600 dark:text-gray-400">Current</span>
            <span class="font-semibold text-gray-900 dark:text-white">
              Rs. {{ formatNumber(category.value) }}
            </span>
          </div>
          <div class="relative w-full h-8 bg-gray-100 rounded-lg overflow-hidden dark:bg-gray-800">
            <div
              class="absolute top-0 left-0 h-full bg-gradient-to-r from-brand-600 to-brand-500 rounded-lg transition-all duration-700 flex items-center justify-end pr-3"
              :style="{ width: `${calculateBarWidth(category.value)}%` }"
            >
              <span v-if="calculateBarWidth(category.value) > 15" class="text-xs font-medium text-white">
                {{ calculateBarWidth(category.value) }}%
              </span>
            </div>
          </div>
        </div>

        <!-- Previous Month Bar -->
        <div class="space-y-2">
          <div class="flex items-center justify-between text-sm">
            <span class="text-gray-600 dark:text-gray-400">Previous</span>
            <span class="font-semibold text-gray-900 dark:text-white">
              Rs. {{ formatNumber(data.previous[index].value) }}
            </span>
          </div>
          <div class="relative w-full h-8 bg-gray-100 rounded-lg overflow-hidden dark:bg-gray-800">
            <div
              class="absolute top-0 left-0 h-full bg-gray-400 dark:bg-gray-600 rounded-lg transition-all duration-700 flex items-center justify-end pr-3"
              :style="{ width: `${calculateBarWidth(data.previous[index].value)}%` }"
            >
              <span v-if="calculateBarWidth(data.previous[index].value) > 15" class="text-xs font-medium text-white">
                {{ calculateBarWidth(data.previous[index].value) }}%
              </span>
            </div>
          </div>
        </div>

        <!-- Growth Indicator -->
        <div class="flex items-center gap-2">
          <span
            :class="[
              'inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full',
              calculateGrowth(category.value, data.previous[index].value) > 0
                ? 'bg-success-50 text-success-700 dark:bg-success-950 dark:text-success-400'
                : calculateGrowth(category.value, data.previous[index].value) < 0
                ? 'bg-error-50 text-error-700 dark:bg-error-950 dark:text-error-400'
                : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
            ]"
          >
            <svg
              v-if="calculateGrowth(category.value, data.previous[index].value) > 0"
              class="w-3 h-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
            <svg
              v-else-if="calculateGrowth(category.value, data.previous[index].value) < 0"
              class="w-3 h-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
            <span>{{ Math.abs(calculateGrowth(category.value, data.previous[index].value)) }}% vs last month</span>
          </span>
        </div>
      </div>
    </div>

    <!-- Summary -->
    <div
      v-if="!loading"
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
          Rs. {{ formatNumber(previousTotal) }}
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

const currentTotal = computed(() => {
  return props.data.current.reduce((sum, item) => sum + item.value, 0)
})

const previousTotal = computed(() => {
  return props.data.previous.reduce((sum, item) => sum + item.value, 0)
})

const maxValue = computed(() => {
  const allValues = [
    ...props.data.current.map(d => d.value),
    ...props.data.previous.map(d => d.value)
  ]
  return Math.max(...allValues)
})

const calculateBarWidth = (value: number): number => {
  if (maxValue.value === 0) return 0
  return Math.round((value / maxValue.value) * 100)
}

const calculateGrowth = (current: number, previous: number): number => {
  if (previous === 0) return 0
  return Math.round(((current - previous) / previous) * 100)
}

const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-PK').format(num)
}
</script>

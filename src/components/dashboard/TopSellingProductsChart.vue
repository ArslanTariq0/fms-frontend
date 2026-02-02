<template>
  <div class="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
    <!-- Header -->
    <div class="mb-6">
      <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Top Selling Products</h3>
      <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">By revenue - Current month</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="space-y-4">
      <div v-for="i in 5" :key="i" class="animate-pulse">
        <div class="flex items-center justify-between mb-2">
          <div class="h-4 bg-gray-200 rounded w-32 dark:bg-gray-800"></div>
          <div class="h-4 bg-gray-200 rounded w-20 dark:bg-gray-800"></div>
        </div>
        <div class="h-3 bg-gray-200 rounded-full dark:bg-gray-800"></div>
      </div>
    </div>

    <!-- Products List -->
    <div v-else class="space-y-5">
      <div
        v-for="(product, index) in data"
        :key="index"
        class="group hover:bg-gray-50 dark:hover:bg-gray-800/50 p-3 rounded-xl transition-all"
      >
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center gap-3">
            <span
              class="flex items-center justify-center w-8 h-8 text-sm font-bold text-white rounded-lg"
              :style="{ backgroundColor: getColorForIndex(index) }"
            >
              {{ index + 1 }}
            </span>
            <div>
              <p class="font-medium text-gray-900 dark:text-white text-sm">
                {{ product.name }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                {{ product.quantity }} units sold
              </p>
            </div>
          </div>
          <div class="text-right">
            <p class="font-semibold text-gray-900 dark:text-white">
              Rs. {{ formatNumber(product.revenue) }}
            </p>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              {{ calculatePercentage(product.revenue) }}%
            </p>
          </div>
        </div>

        <!-- Progress Bar -->
        <div class="relative w-full h-2 bg-gray-100 rounded-full overflow-hidden dark:bg-gray-800">
          <div
            class="absolute top-0 left-0 h-full rounded-full transition-all duration-500"
            :style="{
              width: `${calculatePercentage(product.revenue)}%`,
              backgroundColor: getColorForIndex(index)
            }"
          ></div>
        </div>
      </div>
    </div>

    <!-- Total Revenue -->
    <div
      v-if="!loading"
      class="flex items-center justify-between pt-6 mt-6 border-t border-gray-200 dark:border-gray-800"
    >
      <span class="text-sm font-medium text-gray-600 dark:text-gray-400">Total Revenue</span>
      <span class="text-lg font-bold text-gray-900 dark:text-white">
        Rs. {{ formatNumber(totalRevenue) }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface ProductData {
  name: string
  revenue: number
  quantity: number
}

interface Props {
  data: ProductData[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const colors = ['#16a34a', '#15803d', '#22c55e', '#4ade80', '#86efac']

const totalRevenue = computed(() => {
  return props.data.reduce((sum, product) => sum + product.revenue, 0)
})

const getColorForIndex = (index: number): string => {
  return colors[index % colors.length]
}

const calculatePercentage = (revenue: number): number => {
  if (totalRevenue.value === 0) return 0
  return Math.round((revenue / totalRevenue.value) * 100)
}

const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-PK').format(num)
}
</script>

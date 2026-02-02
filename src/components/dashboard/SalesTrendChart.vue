<template>
  <div class="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
    <!-- Header -->
    <div class="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Sales Trend</h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Last 30 days performance</p>
      </div>
      <div class="flex items-center gap-2">
        <select
          v-model="selectedPeriod"
          class="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300"
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center h-80">
      <div class="text-center">
        <div
          class="inline-block w-12 h-12 border-4 border-gray-200 border-t-brand-600 rounded-full animate-spin dark:border-gray-700"
        ></div>
        <p class="mt-4 text-sm text-gray-500 dark:text-gray-400">Loading chart data...</p>
      </div>
    </div>

    <!-- Chart -->
    <div v-else class="relative h-80">
      <canvas ref="chartCanvas"></canvas>
    </div>

    <!-- Stats Summary -->
    <div v-if="!loading" class="grid grid-cols-3 gap-4 pt-6 mt-6 border-t border-gray-200 dark:border-gray-800">
      <div class="text-center">
        <p class="text-xs text-gray-500 dark:text-gray-400 mb-1">Average</p>
        <p class="text-lg font-semibold text-gray-900 dark:text-white">
          Rs. {{ formatNumber(averageSales) }}
        </p>
      </div>
      <div class="text-center">
        <p class="text-xs text-gray-500 dark:text-gray-400 mb-1">Highest</p>
        <p class="text-lg font-semibold text-success-600 dark:text-success-400">
          Rs. {{ formatNumber(highestSales) }}
        </p>
      </div>
      <div class="text-center">
        <p class="text-xs text-gray-500 dark:text-gray-400 mb-1">Lowest</p>
        <p class="text-lg font-semibold text-error-600 dark:text-error-400">
          Rs. {{ formatNumber(lowestSales) }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'

interface SalesDataPoint {
  date: string
  sales: number
}

interface Props {
  data: SalesDataPoint[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const chartCanvas = ref<HTMLCanvasElement | null>(null)
const selectedPeriod = ref(30)
let chartInstance: any = null

// Computed values
const filteredData = computed(() => {
  if (!props.data || props.data.length === 0) return []
  return props.data.slice(-selectedPeriod.value)
})

const averageSales = computed(() => {
  if (filteredData.value.length === 0) return 0
  const sum = filteredData.value.reduce((acc, curr) => acc + curr.sales, 0)
  return Math.round(sum / filteredData.value.length)
})

const highestSales = computed(() => {
  if (filteredData.value.length === 0) return 0
  return Math.max(...filteredData.value.map(d => d.sales))
})

const lowestSales = computed(() => {
  if (filteredData.value.length === 0) return 0
  return Math.min(...filteredData.value.map(d => d.sales))
})

const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-PK').format(num)
}

const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// Simple canvas-based chart drawing
const drawChart = () => {
  if (!chartCanvas.value || filteredData.value.length === 0) return

  const canvas = chartCanvas.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // Set canvas size
  const rect = canvas.parentElement?.getBoundingClientRect()
  if (rect) {
    canvas.width = rect.width
    canvas.height = rect.height
  }

  const width = canvas.width
  const height = canvas.height
  const padding = 50
  const chartWidth = width - padding * 2
  const chartHeight = height - padding * 2

  // Clear canvas
  ctx.clearRect(0, 0, width, height)

  // Get data points
  const dataPoints = filteredData.value
  const maxValue = Math.max(...dataPoints.map(d => d.sales))
  const minValue = Math.min(...dataPoints.map(d => d.sales))
  const range = maxValue - minValue

  // Draw grid lines
  ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-gray-200').trim() || '#e5e7eb'
  ctx.lineWidth = 1
  for (let i = 0; i <= 5; i++) {
    const y = padding + (chartHeight / 5) * i
    ctx.beginPath()
    ctx.moveTo(padding, y)
    ctx.lineTo(width - padding, y)
    ctx.stroke()
  }

  // Draw line
  ctx.strokeStyle = '#16a34a'
  ctx.lineWidth = 3
  ctx.beginPath()

  dataPoints.forEach((point, index) => {
    const x = padding + (chartWidth / (dataPoints.length - 1)) * index
    const normalizedValue = (point.sales - minValue) / range
    const y = height - padding - (chartHeight * normalizedValue)

    if (index === 0) {
      ctx.moveTo(x, y)
    } else {
      ctx.lineTo(x, y)
    }
  })

  ctx.stroke()

  // Draw gradient fill
  ctx.lineTo(width - padding, height - padding)
  ctx.lineTo(padding, height - padding)
  ctx.closePath()

  const gradient = ctx.createLinearGradient(0, padding, 0, height - padding)
  gradient.addColorStop(0, 'rgba(22, 163, 74, 0.2)')
  gradient.addColorStop(1, 'rgba(22, 163, 74, 0.0)')
  ctx.fillStyle = gradient
  ctx.fill()

  // Draw data points
  ctx.fillStyle = '#16a34a'
  dataPoints.forEach((point, index) => {
    const x = padding + (chartWidth / (dataPoints.length - 1)) * index
    const normalizedValue = (point.sales - minValue) / range
    const y = height - padding - (chartHeight * normalizedValue)

    ctx.beginPath()
    ctx.arc(x, y, 4, 0, 2 * Math.PI)
    ctx.fill()
  })

  // Draw labels
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-gray-600').trim() || '#4b5563'
  ctx.font = '12px sans-serif'
  ctx.textAlign = 'center'

  // X-axis labels (show every few points to avoid crowding)
  const labelInterval = Math.ceil(dataPoints.length / 6)
  dataPoints.forEach((point, index) => {
    if (index % labelInterval === 0 || index === dataPoints.length - 1) {
      const x = padding + (chartWidth / (dataPoints.length - 1)) * index
      ctx.fillText(formatDate(point.date), x, height - padding + 20)
    }
  })

  // Y-axis labels
  ctx.textAlign = 'right'
  for (let i = 0; i <= 5; i++) {
    const value = minValue + (range / 5) * (5 - i)
    const y = padding + (chartHeight / 5) * i
    ctx.fillText(`${(value / 1000).toFixed(0)}k`, padding - 10, y + 4)
  }
}

// Watch for data changes
watch([() => props.data, selectedPeriod], async () => {
  await nextTick()
  drawChart()
})

// Lifecycle
onMounted(() => {
  drawChart()
  window.addEventListener('resize', drawChart)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', drawChart)
})
</script>

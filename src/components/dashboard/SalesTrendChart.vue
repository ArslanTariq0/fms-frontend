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

    <!-- Chart canvas -->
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

// ─── computed summaries ──────────────────────────────────────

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

// ─── helpers ─────────────────────────────────────────────────

const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-PK').format(num)
}

const formatDate = (dateString: string): string => {
  const date = new Date(dateString + 'T00:00:00')
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ─── drawing ─────────────────────────────────────────────────

const drawChart = () => {
  if (!chartCanvas.value) return

  const canvas = chartCanvas.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // size canvas to its container
  const rect = canvas.parentElement?.getBoundingClientRect()
  if (!rect) return
  canvas.width = rect.width
  canvas.height = rect.height

  const width = canvas.width
  const height = canvas.height
  const padding = { top: 30, right: 20, bottom: 40, left: 55 }
  const chartWidth  = width  - padding.left - padding.right
  const chartHeight = height - padding.top  - padding.bottom

  // clear
  ctx.clearRect(0, 0, width, height)

  const dataPoints = filteredData.value
  if (dataPoints.length === 0) return          // nothing to draw

  // ── axis range ──────────────────────────────────────────────
  const rawMax = Math.max(...dataPoints.map(d => d.sales))
  const rawMin = Math.min(...dataPoints.map(d => d.sales))

  // When all values are 0 (or identical) we give the Y-axis a
  // sensible ceiling so the chart draws a flat line at the bottom
  // instead of dividing by zero.
  const yMax = rawMax === 0 ? 1000 : rawMax * 1.1   // 10% headroom
  const yMin = 0                                     // always start at zero

  // spacing between data points on X axis.
  // If there is only 1 point we centre it; otherwise spread evenly.
  const xStep = dataPoints.length > 1 ? chartWidth / (dataPoints.length - 1) : 0

  // helper: map a sales value → canvas Y coordinate
  const toY = (value: number): number => {
    const ratio = (value - yMin) / (yMax - yMin)   // 0 … 1
    return height - padding.bottom - chartHeight * ratio
  }

  // helper: map a data-point index → canvas X coordinate
  const toX = (index: number): number => {
    return dataPoints.length === 1
      ? padding.left + chartWidth / 2   // centre a single point
      : padding.left + xStep * index
  }

  // ── grid lines ──────────────────────────────────────────────
  const gridCount = 5
  ctx.strokeStyle = '#e5e7eb'   // gray-200
  ctx.lineWidth = 1
  ctx.setLineDash([4, 4])

  for (let i = 0; i <= gridCount; i++) {
    const y = padding.top + (chartHeight / gridCount) * i
    ctx.beginPath()
    ctx.moveTo(padding.left, y)
    ctx.lineTo(width - padding.right, y)
    ctx.stroke()
  }
  ctx.setLineDash([])            // reset dash

  // ── Y-axis labels ───────────────────────────────────────────
  ctx.fillStyle = '#6b7280'      // gray-500
  ctx.font = '11px sans-serif'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'

  for (let i = 0; i <= gridCount; i++) {
    const value = yMin + ((yMax - yMin) / gridCount) * (gridCount - i)
    const y = padding.top + (chartHeight / gridCount) * i
    const label = value >= 1000 ? `${(value / 1000).toFixed(1)}k` : `${Math.round(value)}`
    ctx.fillText(label, padding.left - 8, y)
  }

  // ── gradient fill (area under the line) ─────────────────────
  ctx.beginPath()
  dataPoints.forEach((point, i) => {
    i === 0 ? ctx.moveTo(toX(i), toY(point.sales))
      : ctx.lineTo(toX(i), toY(point.sales))
  })
  // close the shape along the bottom
  ctx.lineTo(toX(dataPoints.length - 1), height - padding.bottom)
  ctx.lineTo(toX(0),                     height - padding.bottom)
  ctx.closePath()

  const grad = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom)
  grad.addColorStop(0, 'rgba(22, 163, 74, 0.18)')
  grad.addColorStop(1, 'rgba(22, 163, 74, 0.0)')
  ctx.fillStyle = grad
  ctx.fill()

  // ── main line ───────────────────────────────────────────────
  ctx.strokeStyle = '#16a34a'
  ctx.lineWidth = 2.5
  ctx.lineJoin = 'round'
  ctx.beginPath()
  dataPoints.forEach((point, i) => {
    i === 0 ? ctx.moveTo(toX(i), toY(point.sales))
      : ctx.lineTo(toX(i), toY(point.sales))
  })
  ctx.stroke()

  // ── data-point dots ─────────────────────────────────────────
  ctx.fillStyle = '#16a34a'
  dataPoints.forEach((point, i) => {
    ctx.beginPath()
    ctx.arc(toX(i), toY(point.sales), 3.5, 0, Math.PI * 2)
    ctx.fill()
  })

  // ── X-axis labels ───────────────────────────────────────────
  ctx.fillStyle = '#6b7280'
  ctx.font = '11px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'

  const labelInterval = Math.max(1, Math.ceil(dataPoints.length / 6))
  dataPoints.forEach((point, i) => {
    if (i % labelInterval === 0 || i === dataPoints.length - 1) {
      ctx.fillText(formatDate(point.date), toX(i), height - padding.bottom + 8)
    }
  })
}

// ─── reactivity & lifecycle ──────────────────────────────────

watch([() => props.data, selectedPeriod, () => props.loading], async () => {
  await nextTick()
  if (!props.loading) drawChart()
})

onMounted(() => {
  drawChart()
  window.addEventListener('resize', drawChart)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', drawChart)
})
</script>

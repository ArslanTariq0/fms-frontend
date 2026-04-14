<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Product Performance Report" />

    <div class="space-y-6">
      <!-- Filter Bar -->
      <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 no-print">
        <div class="flex flex-wrap gap-3 items-end">
          <div class="flex flex-col gap-1">
            <label class="filter-label">Start Date</label>
            <input type="date" v-model="filters.start_date" class="date-input" />
          </div>
          <div class="flex flex-col gap-1">
            <label class="filter-label">End Date</label>
            <input type="date" v-model="filters.end_date" class="date-input" />
          </div>
          <div class="flex flex-col gap-1">
            <label class="filter-label">Category</label>
            <select v-model="filters.category" class="select-input">
              <option value="">All</option>
              <option value="FERTILIZER">Fertilizer</option>
              <option value="MEDICINE">Medicine</option>
              <option value="SEEDS">Seeds</option>
            </select>
          </div>
          <div class="flex flex-col gap-1">
            <label class="filter-label">Sort By</label>
            <select v-model="filters.sort_by" class="select-input">
              <option value="revenue">Revenue</option>
              <option value="gross_profit">Gross Profit</option>
              <option value="quantity">Quantity</option>
            </select>
          </div>
          <button @click="load" class="btn-primary">Apply</button>
          <button @click="resetFilters" class="btn-secondary">Reset</button>
          <button @click="exportData" class="btn-secondary">Export CSV</button>
          <button @click="() => window.print()" class="btn-secondary">Print</button>
        </div>
      </div>

      <div v-if="loading" class="space-y-4">
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div v-for="i in 5" :key="i" class="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
        </div>
      </div>
      <div v-else-if="error" class="error-box">{{ error }}</div>

      <template v-else-if="report">
        <!-- Summary Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div class="stat-card">
            <p class="stat-label">Products Sold</p>
            <p class="stat-value">{{ report.summary.total_products }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Total Revenue</p>
            <p class="text-xl font-bold text-indigo-700 dark:text-indigo-400">{{ formatCurrency(report.summary.total_revenue) }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Total COGS</p>
            <p class="text-xl font-bold text-orange-600 dark:text-orange-400">{{ formatCurrency(report.summary.total_cogs) }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Gross Profit</p>
            <p class="text-xl font-bold text-green-600 dark:text-green-400">{{ formatCurrency(report.summary.total_gross_profit) }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Avg Margin %</p>
            <p class="text-xl font-bold" :class="marginColor(report.summary.avg_gross_margin_pct)">
              {{ report.summary.avg_gross_margin_pct.toFixed(2) }}%
            </p>
          </div>
        </div>

        <!-- Top 5 Bar Chart -->
        <div v-if="top5.length" class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 no-print">
          <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-4">Top 5 Products by Net Revenue</h3>
          <apexchart type="bar" height="280"
            :options="{
              chart: { background: 'transparent', toolbar: { show: false } },
              theme: { mode: isDark ? 'dark' : 'light' },
              xaxis: { categories: top5.map(p => p.product_name) },
              plotOptions: { bar: { horizontal: true, borderRadius: 4 } },
              colors: ['#6366f1'],
              yaxis: { labels: { style: { fontSize: '11px' } } },
              xaxis: { labels: { formatter: (v: number) => 'Rs.' + (v / 1000).toFixed(0) + 'k' }, categories: top5.map(p => p.product_name) },
            }"
            :series="[{ name: 'Net Revenue', data: top5.map(p => p.net_revenue) }]"
          />
        </div>

        <!-- Performance Table -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div class="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Product Rankings</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th class="th-l w-12">Rank</th>
                  <th class="th-l">Product</th>
                  <th class="th-l">SKU</th>
                  <th class="th-l">Category</th>
                  <th class="th-r cursor-pointer" @click="toggleSort('quantity_sold')">Qty Sold {{ sortIcon('quantity_sold') }}</th>
                  <th class="th-r">Returns</th>
                  <th class="th-r">Net Qty</th>
                  <th class="th-r cursor-pointer" @click="toggleSort('net_revenue')">Net Revenue {{ sortIcon('net_revenue') }}</th>
                  <th class="th-r">COGS</th>
                  <th class="th-r cursor-pointer" @click="toggleSort('gross_profit')">Gross Profit {{ sortIcon('gross_profit') }}</th>
                  <th class="th-r cursor-pointer" @click="toggleSort('gross_margin_pct')">Margin % {{ sortIcon('gross_margin_pct') }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <tr
                  v-for="(p, i) in sortedProducts"
                  :key="p.product_id"
                  class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td class="td-l">
                    <span class="inline-flex items-center justify-center w-7 h-7 text-xs font-bold text-white rounded-lg" :style="{ backgroundColor: rankColor(i) }">
                      {{ i + 1 }}
                    </span>
                  </td>
                  <td class="td-l font-medium">{{ p.product_name }}</td>
                  <td class="td-l text-gray-500 dark:text-gray-400 font-mono text-xs">{{ p.sku }}</td>
                  <td class="td-l"><CategoryBadge :cat="p.category" /></td>
                  <td class="td-r">{{ p.quantity_sold }}</td>
                  <td class="td-r text-amber-600">{{ p.returns_qty }}</td>
                  <td class="td-r font-medium">{{ p.net_quantity }}</td>
                  <td class="td-r font-semibold text-indigo-700 dark:text-indigo-400">{{ formatCurrency(p.net_revenue) }}</td>
                  <td class="td-r">{{ formatCurrency(p.cogs) }}</td>
                  <td class="td-r text-green-600 font-medium">{{ formatCurrency(p.gross_profit) }}</td>
                  <td class="td-r">
                    <span class="font-semibold" :class="marginColor(p.gross_margin_pct)">
                      {{ p.gross_margin_pct.toFixed(2) }}%
                    </span>
                  </td>
                </tr>
                <tr v-if="!sortedProducts.length">
                  <td colspan="11" class="py-16 text-center text-gray-400 dark:text-gray-500">No data found for the selected filters.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, defineComponent, h } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { fetchProductPerformance, type ProductPerfReport, type ProductPerfRow } from '@/services/ReportsService'
import { formatCurrency, firstOfMonth, today, exportCSV } from '@/utils/reports'

const catColors: Record<string, string> = {
  FERTILIZER: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  MEDICINE: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  SEEDS: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
}
const CategoryBadge = defineComponent({
  props: { cat: String },
  setup(props) { return () => h('span', { class: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${catColors[props.cat!] || 'bg-gray-100 text-gray-700'}` }, props.cat) },
})

const report = ref<ProductPerfReport | null>(null)
const loading = ref(false)
const error = ref('')
const isDark = document.documentElement.classList.contains('dark')
const sortField = ref<keyof ProductPerfRow>('net_revenue')
const sortDir = ref<'asc' | 'desc'>('desc')
const filters = ref({ start_date: firstOfMonth(), end_date: today(), category: '', sort_by: 'revenue' as 'revenue' | 'gross_profit' | 'quantity' })

const top5 = computed(() => [...(report.value?.products ?? [])].sort((a, b) => b.net_revenue - a.net_revenue).slice(0, 5))

const sortedProducts = computed(() => {
  const ps = [...(report.value?.products ?? [])]
  ps.sort((a, b) => {
    const va = a[sortField.value] as any
    const vb = b[sortField.value] as any
    const cmp = typeof va === 'string' ? va.localeCompare(vb) : (va - vb)
    return sortDir.value === 'asc' ? cmp : -cmp
  })
  return ps
})

const toggleSort = (field: keyof ProductPerfRow) => {
  if (sortField.value === field) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  else { sortField.value = field; sortDir.value = 'desc' }
}
const sortIcon = (field: keyof ProductPerfRow) => sortField.value === field ? (sortDir.value === 'asc' ? '↑' : '↓') : '↕'

const marginColor = (pct: number) => pct >= 30 ? 'text-green-600' : pct >= 15 ? 'text-yellow-600' : 'text-red-600'
const rankColors = ['#6366f1', '#8b5cf6', '#a855f7', '#ec4899', '#f97316']
const rankColor = (i: number) => rankColors[i] ?? '#6b7280'

const load = async () => {
  loading.value = true; error.value = ''
  try { report.value = await fetchProductPerformance({ ...filters.value }) }
  catch (e: any) { error.value = e?.response?.data?.detail || 'Failed to load report.' }
  finally { loading.value = false }
}

const resetFilters = () => { filters.value = { start_date: firstOfMonth(), end_date: today(), category: '', sort_by: 'revenue' }; load() }

const exportData = () => {
  exportCSV(
    ['Rank', 'Product', 'SKU', 'Category', 'Qty Sold', 'Returns', 'Net Qty', 'Net Revenue', 'COGS', 'Gross Profit', 'Margin %'],
    sortedProducts.value.map((p, i) => [i + 1, p.product_name, p.sku, p.category, p.quantity_sold, p.returns_qty, p.net_quantity, p.net_revenue, p.cogs, p.gross_profit, p.gross_margin_pct]),
    'product-performance.csv',
  )
}

onMounted(load)
</script>

<style scoped>
@reference "../../assets/main.css";
.filter-label { @apply text-xs font-medium text-gray-600 dark:text-gray-400; }
.date-input { @apply px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500; }
.select-input { @apply px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500; }
.btn-primary { @apply px-4 py-2 text-sm font-medium bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors; }
.btn-secondary { @apply px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors; }
.stat-card { @apply bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 flex flex-col gap-1; }
.stat-label { @apply text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400; }
.stat-value { @apply text-xl font-bold text-gray-900 dark:text-white; }
.th-l { @apply px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider; }
.th-r { @apply px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider; }
.td-l { @apply px-4 py-3 text-left text-sm text-gray-900 dark:text-gray-200; }
.td-r { @apply px-4 py-3 text-right text-sm text-gray-900 dark:text-gray-200; }
.error-box { @apply bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-red-700 dark:text-red-400; }
@media print { .no-print { display: none !important; } }
</style>

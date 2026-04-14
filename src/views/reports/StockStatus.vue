<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Stock Status Report" />

    <div class="space-y-6">
      <!-- Filter Bar -->
      <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 no-print">
        <div class="flex flex-wrap gap-3 items-end">
          <div class="flex flex-col gap-1">
            <label class="filter-label">Category</label>
            <select v-model="filters.category" class="select-input">
              <option value="">All Categories</option>
              <option value="FERTILIZER">Fertilizer</option>
              <option value="MEDICINE">Medicine</option>
              <option value="SEEDS">Seeds</option>
            </select>
          </div>
          <div class="flex flex-col gap-1">
            <label class="filter-label">Low Stock Threshold</label>
            <input type="number" v-model.number="filters.low_stock_threshold" min="1" class="date-input w-28" />
          </div>
          <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 mb-0.5">
            <input type="checkbox" v-model="filters.low_stock_only" class="w-4 h-4 rounded" />
            Show low stock only
          </label>
          <button @click="load" class="btn-primary">Apply</button>
          <button @click="resetFilters" class="btn-secondary">Reset</button>
          <button @click="exportData" class="btn-secondary">Export CSV</button>
          <button @click="() => window.print()" class="btn-secondary">Print</button>
        </div>
      </div>

      <div v-if="loading" class="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div v-for="i in 5" :key="i" class="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
      </div>
      <div v-else-if="error" class="error-box">{{ error }}</div>

      <template v-else-if="report">
        <!-- Summary Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div class="stat-card">
            <p class="stat-label">Total Products</p>
            <p class="stat-value">{{ report.summary.total_products }}</p>
          </div>
          <div class="rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 p-5 flex flex-col gap-1">
            <p class="stat-label">Normal Stock</p>
            <p class="text-xl font-bold text-green-700 dark:text-green-400">{{ report.summary.normal_count }}</p>
          </div>
          <div class="rounded-xl border border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20 p-5 flex flex-col gap-1">
            <p class="stat-label">Low Stock</p>
            <p class="text-xl font-bold text-yellow-700 dark:text-yellow-400">{{ report.summary.low_stock_count }}</p>
          </div>
          <div class="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-5 flex flex-col gap-1">
            <p class="stat-label">Out of Stock</p>
            <p class="text-xl font-bold text-red-700 dark:text-red-400">{{ report.summary.out_of_stock }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Total Inventory Value</p>
            <p class="text-xl font-bold text-indigo-700 dark:text-indigo-400">{{ formatCurrency(report.summary.total_inventory_value) }}</p>
          </div>
        </div>

        <!-- Table -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div class="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white">
              Products ({{ sortedProducts.length }})
            </h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th class="th-l cursor-pointer" @click="toggleSort('product_name')">Product {{ sortIcon('product_name') }}</th>
                  <th class="th-l">SKU</th>
                  <th class="th-l">Category</th>
                  <th class="th-l">Unit</th>
                  <th class="th-r cursor-pointer" @click="toggleSort('quantity')">Qty {{ sortIcon('quantity') }}</th>
                  <th class="th-r cursor-pointer" @click="toggleSort('inventory_value')">Inventory Value {{ sortIcon('inventory_value') }}</th>
                  <th class="th-l">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <tr
                  v-for="p in sortedProducts"
                  :key="p.product_id"
                  class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td class="td-l font-medium">{{ p.product_name }}</td>
                  <td class="td-l text-gray-500 dark:text-gray-400 font-mono text-xs">{{ p.sku }}</td>
                  <td class="td-l"><CategoryBadge :cat="p.category" /></td>
                  <td class="td-l text-gray-500 dark:text-gray-400">{{ p.unit_of_measure }}</td>
                  <td class="td-r">
                    <span class="font-semibold" :class="qtyColor(p)">{{ p.quantity }}</span>
                  </td>
                  <td class="td-r">{{ formatCurrency(p.inventory_value) }}</td>
                  <td class="td-l"><StockBadge :status="p.status" /></td>
                </tr>
                <tr v-if="!sortedProducts.length">
                  <td colspan="7" class="py-16 text-center text-gray-400 dark:text-gray-500">No data found for the selected filters.</td>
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
import { fetchStockStatus, type StockStatusReport, type StockProduct } from '@/services/ReportsService'
import { formatCurrency, exportCSV } from '@/utils/reports'

const stockColors: Record<string, string> = {
  NORMAL: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  LOW: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  OUT_OF_STOCK: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}
const StockBadge = defineComponent({
  props: { status: String },
  setup(props) { return () => h('span', { class: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${stockColors[props.status!] || 'bg-gray-100 text-gray-700'}` }, props.status?.replace(/_/g, ' ')) },
})
const catColors: Record<string, string> = {
  FERTILIZER: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  MEDICINE: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  SEEDS: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
}
const CategoryBadge = defineComponent({
  props: { cat: String },
  setup(props) { return () => h('span', { class: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${catColors[props.cat!] || 'bg-gray-100 text-gray-700'}` }, props.cat) },
})

const report = ref<StockStatusReport | null>(null)
const loading = ref(false)
const error = ref('')
const sortField = ref<keyof StockProduct>('status')
const sortDir = ref<'asc' | 'desc'>('asc')
const filters = ref({ category: '', low_stock_only: false, low_stock_threshold: 10 })

const statusOrder: Record<string, number> = { OUT_OF_STOCK: 0, LOW: 1, NORMAL: 2 }

const sortedProducts = computed(() => {
  const ps = [...(report.value?.products ?? [])]
  ps.sort((a, b) => {
    if (sortField.value === 'status') {
      return (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9)
    }
    const va = a[sortField.value] as any
    const vb = b[sortField.value] as any
    const cmp = typeof va === 'string' ? va.localeCompare(vb) : (va - vb)
    return sortDir.value === 'asc' ? cmp : -cmp
  })
  return ps
})

const toggleSort = (field: keyof StockProduct) => {
  if (sortField.value === field) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  else { sortField.value = field; sortDir.value = 'asc' }
}
const sortIcon = (field: keyof StockProduct) => sortField.value === field ? (sortDir.value === 'asc' ? '↑' : '↓') : '↕'

const qtyColor = (p: StockProduct) => {
  if (p.quantity === 0) return 'text-red-600'
  if (p.quantity < (report.value?.summary.low_stock_threshold ?? 10)) return 'text-yellow-600'
  return 'text-green-600'
}

const load = async () => {
  loading.value = true; error.value = ''
  try { report.value = await fetchStockStatus({ ...filters.value }) }
  catch (e: any) { error.value = e?.response?.data?.detail || 'Failed to load report.' }
  finally { loading.value = false }
}

const resetFilters = () => { filters.value = { category: '', low_stock_only: false, low_stock_threshold: 10 }; load() }

const exportData = () => {
  exportCSV(
    ['Product', 'SKU', 'Category', 'Unit', 'Qty', 'Inventory Value', 'Status'],
    (report.value?.products ?? []).map(p => [p.product_name, p.sku, p.category, p.unit_of_measure, p.quantity, p.inventory_value, p.status]),
    'stock-status.csv',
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

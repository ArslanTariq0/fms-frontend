<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Dead Stock Report" />

    <div class="space-y-6">
      <!-- Filter Bar -->
      <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 no-print">
        <div class="flex flex-wrap gap-3 items-end">
          <div class="flex flex-col gap-1">
            <label class="filter-label">Days Without Movement</label>
            <div class="flex gap-1">
              <button
                v-for="d in [30, 60, 90, 180, 365]"
                :key="d"
                @click="filters.days = d; load()"
                class="px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors"
                :class="filters.days === d
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50'"
              >
                {{ d }}d
              </button>
            </div>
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
          <button @click="load" class="btn-primary">Apply</button>
          <button @click="resetFilters" class="btn-secondary">Reset</button>
          <button @click="exportData" class="btn-secondary">Export CSV</button>
          <button @click="() => window.print()" class="btn-secondary">Print</button>
        </div>
      </div>

      <div v-if="loading" class="space-y-4">
        <div class="h-16 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
        <div class="grid grid-cols-3 gap-4">
          <div v-for="i in 3" :key="i" class="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
        </div>
      </div>
      <div v-else-if="error" class="error-box">{{ error }}</div>

      <template v-else-if="report">
        <!-- Alert Banner -->
        <div v-if="report.summary.dead_stock_products > 0" class="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex items-start gap-3">
          <span class="text-2xl flex-shrink-0">⚠</span>
          <p class="text-amber-800 dark:text-amber-300 font-medium text-sm">
            <span class="font-bold">{{ formatCurrency(report.summary.total_value_at_risk) }}</span> worth of inventory
            has not moved in {{ report.days_threshold }}+ days.
          </p>
        </div>

        <!-- Summary Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-5 flex flex-col gap-1">
            <p class="stat-label">Dead Stock Products</p>
            <p class="text-xl font-bold text-red-700 dark:text-red-400">{{ report.summary.dead_stock_products }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Total Qty Idle</p>
            <p class="stat-value">{{ report.summary.total_quantity.toLocaleString() }}</p>
          </div>
          <div class="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-5 flex flex-col gap-1">
            <p class="stat-label">Value at Risk</p>
            <p class="text-xl font-bold text-red-700 dark:text-red-400">{{ formatCurrency(report.summary.total_value_at_risk) }}</p>
          </div>
        </div>

        <!-- Dead Stock Table -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div class="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white">
              Products with No Movement in {{ report.days_threshold }}+ Days
            </h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th class="th-l">Product</th>
                  <th class="th-l">SKU</th>
                  <th class="th-l">Category</th>
                  <th class="th-l">Unit</th>
                  <th class="th-r">Qty on Hand</th>
                  <th class="th-r">Inventory Value</th>
                  <th class="th-l">Last Movement</th>
                  <th class="th-r cursor-pointer" @click="toggleSort">Days Idle {{ sortDir === 'desc' ? '↓' : '↑' }}</th>
                  <th class="th-l">Action</th>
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
                  <td class="td-r">{{ p.quantity_on_hand.toLocaleString() }}</td>
                  <td class="td-r font-medium">{{ formatCurrency(p.inventory_value) }}</td>
                  <td class="td-l text-gray-500 dark:text-gray-400">{{ p.last_movement_date ? formatDate(p.last_movement_date) : 'Never' }}</td>
                  <td class="td-r">
                    <span class="font-semibold" :class="idleDaysColor(p.days_without_movement)">
                      {{ p.days_without_movement }}d
                    </span>
                  </td>
                  <td class="td-l">
                    <span class="text-xs text-gray-500 dark:text-gray-400 italic">
                      Consider promoting or returning to supplier
                    </span>
                  </td>
                </tr>
                <tr v-if="!sortedProducts.length">
                  <td colspan="9" class="py-16 text-center text-gray-400 dark:text-gray-500">
                    No dead stock found. Great job keeping inventory moving!
                  </td>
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
import { fetchDeadStock, type DeadStockReport, type DeadStockRow } from '@/services/ReportsService'
import { formatCurrency, formatDate, exportCSV } from '@/utils/reports'

const catColors: Record<string, string> = {
  FERTILIZER: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  MEDICINE: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  SEEDS: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
}
const CategoryBadge = defineComponent({
  props: { cat: String },
  setup(props) { return () => h('span', { class: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${catColors[props.cat!] || 'bg-gray-100 text-gray-700'}` }, props.cat) },
})

const report = ref<DeadStockReport | null>(null)
const loading = ref(false)
const error = ref('')
const sortDir = ref<'asc' | 'desc'>('desc')
const filters = ref({ days: 90, category: '' })

const sortedProducts = computed(() => {
  const ps = [...(report.value?.products ?? [])]
  ps.sort((a, b) => sortDir.value === 'desc' ? b.days_without_movement - a.days_without_movement : a.days_without_movement - b.days_without_movement)
  return ps
})

const toggleSort = () => { sortDir.value = sortDir.value === 'desc' ? 'asc' : 'desc' }

const idleDaysColor = (days: number) => {
  if (days >= 180) return 'text-red-600'
  if (days >= 90) return 'text-yellow-600'
  return 'text-gray-600'
}

const load = async () => {
  loading.value = true; error.value = ''
  try { report.value = await fetchDeadStock({ ...filters.value }) }
  catch (e: any) { error.value = e?.response?.data?.detail || 'Failed to load report.' }
  finally { loading.value = false }
}

const resetFilters = () => { filters.value = { days: 90, category: '' }; load() }

const exportData = () => {
  exportCSV(
    ['Product', 'SKU', 'Category', 'Unit', 'Qty on Hand', 'Inventory Value', 'Last Movement', 'Days Idle'],
    sortedProducts.value.map(p => [p.product_name, p.sku, p.category, p.unit_of_measure, p.quantity_on_hand, p.inventory_value, p.last_movement_date ?? 'Never', p.days_without_movement]),
    'dead-stock.csv',
  )
}

onMounted(load)
</script>

<style scoped>
@reference "../../assets/main.css";
.filter-label { @apply text-xs font-medium text-gray-600 dark:text-gray-400; }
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

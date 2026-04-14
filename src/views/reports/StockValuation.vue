<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Stock Valuation Report" />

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
          <button @click="load" class="btn-primary">Apply</button>
          <button @click="resetFilters" class="btn-secondary">Reset</button>
          <button @click="exportData" class="btn-secondary">Export CSV</button>
          <button @click="() => window.print()" class="btn-secondary">Print</button>
        </div>
      </div>

      <!-- FIFO Note -->
      <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-3 text-sm text-blue-700 dark:text-blue-400 no-print">
        Values calculated using <strong>FIFO (First-In, First-Out)</strong> cost method.
      </div>

      <div v-if="loading" class="grid grid-cols-3 gap-4">
        <div v-for="i in 3" :key="i" class="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
      </div>
      <div v-else-if="error" class="error-box">{{ error }}</div>

      <template v-else-if="report">
        <!-- Summary Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="stat-card">
            <p class="stat-label">Total Products</p>
            <p class="stat-value">{{ report.summary.total_products }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Total Quantity</p>
            <p class="stat-value">{{ report.summary.total_quantity.toLocaleString() }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Total Inventory Value</p>
            <p class="text-xl font-bold text-indigo-700 dark:text-indigo-400">{{ formatCurrency(report.summary.total_value) }}</p>
          </div>
        </div>

        <!-- Products Table -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div class="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Products</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th class="th-l">Product</th>
                  <th class="th-l">SKU</th>
                  <th class="th-l">Category</th>
                  <th class="th-l">Unit</th>
                  <th class="th-r">Total Qty</th>
                  <th class="th-r">Avg Cost</th>
                  <th class="th-r">Total Value</th>
                  <th class="th-l w-8"></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <template v-for="p in report.products" :key="p.product_id">
                  <tr class="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer" @click="toggleRow(p.product_id)">
                    <td class="td-l font-medium">{{ p.product_name }}</td>
                    <td class="td-l text-gray-500 dark:text-gray-400 font-mono text-xs">{{ p.sku }}</td>
                    <td class="td-l"><CategoryBadge :cat="p.category" /></td>
                    <td class="td-l text-gray-500">{{ p.unit_of_measure }}</td>
                    <td class="td-r font-medium">{{ p.total_quantity.toLocaleString() }}</td>
                    <td class="td-r">{{ formatCurrency(p.avg_unit_cost) }}</td>
                    <td class="td-r font-semibold text-indigo-700 dark:text-indigo-400">{{ formatCurrency(p.total_value) }}</td>
                    <td class="td-l text-gray-400 text-xs">{{ expandedRows.has(p.product_id) ? '▲' : '▼' }}</td>
                  </tr>
                  <tr v-if="expandedRows.has(p.product_id)">
                    <td colspan="8" class="bg-gray-50 dark:bg-gray-900/40 px-6 py-3">
                      <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">FIFO Batches</p>
                      <table class="w-full text-xs">
                        <thead>
                          <tr class="text-gray-500 dark:text-gray-400">
                            <th class="text-left py-1">Date</th>
                            <th class="text-left py-1">Entry Type</th>
                            <th class="text-left py-1">Supplier</th>
                            <th class="text-left py-1">Inventory</th>
                            <th class="text-right py-1">Remaining Qty</th>
                            <th class="text-right py-1">Unit Price</th>
                            <th class="text-right py-1">Batch Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="b in p.batches" :key="b.ledger_id" class="border-t border-gray-200 dark:border-gray-700">
                            <td class="py-1">{{ formatDate(b.date) }}</td>
                            <td class="py-1">
                              <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
                                {{ b.entry_type }}
                              </span>
                            </td>
                            <td class="py-1">{{ b.supplier ?? '—' }}</td>
                            <td class="py-1">{{ b.inventory ?? '—' }}</td>
                            <td class="py-1 text-right">{{ b.remaining_quantity }}</td>
                            <td class="py-1 text-right">{{ formatCurrency(b.unit_price) }}</td>
                            <td class="py-1 text-right font-medium">{{ formatCurrency(b.batch_value) }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </template>
                <tr v-if="!report.products.length">
                  <td colspan="8" class="py-16 text-center text-gray-400 dark:text-gray-500">No data found.</td>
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
import { ref, onMounted, defineComponent, h } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { fetchStockValuation, type StockValuationReport } from '@/services/ReportsService'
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

const report = ref<StockValuationReport | null>(null)
const loading = ref(false)
const error = ref('')
const expandedRows = ref<Set<number>>(new Set())
const filters = ref({ category: '' })

const load = async () => {
  loading.value = true; error.value = ''
  try { report.value = await fetchStockValuation({ ...filters.value }) }
  catch (e: any) { error.value = e?.response?.data?.detail || 'Failed to load report.' }
  finally { loading.value = false }
}

const resetFilters = () => { filters.value = { category: '' }; load() }
const toggleRow = (id: number) => { if (expandedRows.value.has(id)) expandedRows.value.delete(id); else expandedRows.value.add(id) }

const exportData = () => {
  exportCSV(
    ['Product', 'SKU', 'Category', 'Unit', 'Total Qty', 'Avg Cost', 'Total Value'],
    (report.value?.products ?? []).map(p => [p.product_name, p.sku, p.category, p.unit_of_measure, p.total_quantity, p.avg_unit_cost, p.total_value]),
    'stock-valuation.csv',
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

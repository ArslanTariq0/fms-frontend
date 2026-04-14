<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Stock Movement Report" />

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
            <label class="filter-label">Entry Type</label>
            <select v-model="filters.entry_type" class="select-input">
              <option value="">All Types</option>
              <option value="PURCHASE">Purchase</option>
              <option value="SALE">Sale</option>
              <option value="PURCHASE_RETURN">Purchase Return</option>
              <option value="SALE_RETURN">Sale Return</option>
              <option value="ADJ_INCREASE">Adj Increase</option>
              <option value="ADJ_DECREASE">Adj Decrease</option>
            </select>
          </div>
          <button @click="applyFilters" class="btn-primary">Apply</button>
          <button @click="resetFilters" class="btn-secondary">Reset</button>
          <button @click="exportData" class="btn-secondary">Export CSV</button>
          <button @click="() => window.print()" class="btn-secondary">Print</button>
        </div>
      </div>

      <div v-if="loading" class="space-y-4">
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div v-for="i in 5" :key="i" class="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
        </div>
        <div class="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
      </div>
      <div v-else-if="error" class="error-box">{{ error }}</div>

      <template v-else-if="report">
        <!-- Summary Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div class="stat-card">
            <p class="stat-label">Total Entries</p>
            <p class="stat-value">{{ report.summary.total_entries }}</p>
          </div>
          <div class="rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 p-5 flex flex-col gap-1">
            <p class="stat-label">Total In ↑</p>
            <p class="text-xl font-bold text-green-700 dark:text-green-400">{{ report.summary.total_in.toLocaleString() }}</p>
          </div>
          <div class="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-5 flex flex-col gap-1">
            <p class="stat-label">Total Out ↓</p>
            <p class="text-xl font-bold text-red-700 dark:text-red-400">{{ report.summary.total_out.toLocaleString() }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Net Movement</p>
            <p class="text-xl font-bold" :class="report.summary.net_movement >= 0 ? 'text-green-600' : 'text-red-600'">
              {{ report.summary.net_movement > 0 ? '+' : '' }}{{ report.summary.net_movement.toLocaleString() }}
            </p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Total Value</p>
            <p class="text-xl font-bold text-indigo-700 dark:text-indigo-400">{{ formatCurrency(report.summary.total_value) }}</p>
          </div>
        </div>

        <!-- By Entry Type mini table -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">By Entry Type</h3>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div
              v-for="et in report.summary.by_entry_type"
              :key="et.entry_type"
              class="bg-gray-50 dark:bg-gray-900/40 rounded-lg p-3 text-center"
            >
              <p class="text-xs font-medium text-gray-500 dark:text-gray-400">{{ et.entry_type.replace(/_/g, ' ') }}</p>
              <p class="text-sm font-bold text-gray-900 dark:text-white mt-1">{{ et.count }}</p>
              <p class="text-xs text-gray-500 dark:text-gray-400">{{ et.total_qty > 0 ? '+' : '' }}{{ et.total_qty }}</p>
            </div>
          </div>
        </div>

        <!-- Movement Table -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div class="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Movements</h3>
            <span class="text-xs text-gray-500 dark:text-gray-400">
              Showing {{ pageStart }}–{{ pageEnd }} of {{ report.pagination.total }}
            </span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th class="th-l">Date</th>
                  <th class="th-l">Type</th>
                  <th class="th-l">Product</th>
                  <th class="th-l">Category</th>
                  <th class="th-l">Inventory</th>
                  <th class="th-r">Qty</th>
                  <th class="th-r">Unit Price</th>
                  <th class="th-r">Total Value</th>
                  <th class="th-l">Reference</th>
                  <th class="th-r">Remaining</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <tr
                  v-for="m in report.movements"
                  :key="m.id"
                  class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td class="td-l">{{ formatDate(m.date) }}</td>
                  <td class="td-l"><EntryTypeBadge :type="m.entry_type" /></td>
                  <td class="td-l font-medium">{{ m.product_name }}</td>
                  <td class="td-l"><CategoryBadge :cat="m.category" /></td>
                  <td class="td-l text-gray-500 dark:text-gray-400">{{ m.inventory }}</td>
                  <td class="td-r font-semibold" :class="m.quantity > 0 ? 'text-green-600' : 'text-red-600'">
                    {{ m.quantity > 0 ? '+' : '' }}{{ m.quantity }}
                  </td>
                  <td class="td-r">{{ formatCurrency(m.unit_price) }}</td>
                  <td class="td-r">{{ formatCurrency(m.total_price) }}</td>
                  <td class="td-l text-gray-500 dark:text-gray-400 text-xs">{{ m.reference }}</td>
                  <td class="td-r text-gray-500 dark:text-gray-400">{{ m.remaining_quantity }}</td>
                </tr>
                <tr v-if="!report.movements.length">
                  <td colspan="10" class="py-16 text-center text-gray-400 dark:text-gray-500">No data found for the selected filters.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <!-- Pagination -->
          <div class="p-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between no-print">
            <div class="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span>Rows:</span>
              <select v-model.number="filters.page_size" @change="applyFilters" class="select-input !py-1 !text-xs">
                <option :value="25">25</option><option :value="50">50</option><option :value="100">100</option>
              </select>
            </div>
            <div class="flex items-center gap-2">
              <button :disabled="filters.page <= 1" @click="changePage(filters.page - 1)" class="page-btn">← Prev</button>
              <span class="text-sm text-gray-700 dark:text-gray-300">{{ filters.page }} / {{ report.pagination.total_pages }}</span>
              <button :disabled="filters.page >= report.pagination.total_pages" @click="changePage(filters.page + 1)" class="page-btn">Next →</button>
            </div>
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
import { fetchStockMovement, type StockMovementReport } from '@/services/ReportsService'
import { formatCurrency, formatDate, firstOfMonth, today, exportCSV } from '@/utils/reports'

const entryTypeColors: Record<string, string> = {
  PURCHASE: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  SALE: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  PURCHASE_RETURN: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  SALE_RETURN: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  ADJ_INCREASE: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
  ADJ_DECREASE: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}
const EntryTypeBadge = defineComponent({
  props: { type: String },
  setup(props) { return () => h('span', { class: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${entryTypeColors[props.type!] || 'bg-gray-100 text-gray-700'}` }, props.type?.replace(/_/g, ' ')) },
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

const report = ref<StockMovementReport | null>(null)
const loading = ref(false)
const error = ref('')
const filters = ref({ start_date: firstOfMonth(), end_date: today(), entry_type: '', page: 1, page_size: 50 })

const pageStart = computed(() => !report.value ? 0 : (filters.value.page - 1) * filters.value.page_size + 1)
const pageEnd = computed(() => !report.value ? 0 : Math.min(filters.value.page * filters.value.page_size, report.value.pagination.total))

const load = async () => {
  loading.value = true; error.value = ''
  try { report.value = await fetchStockMovement({ ...filters.value }) }
  catch (e: any) { error.value = e?.response?.data?.detail || 'Failed to load report.' }
  finally { loading.value = false }
}

const applyFilters = () => { filters.value.page = 1; load() }
const resetFilters = () => { filters.value = { start_date: firstOfMonth(), end_date: today(), entry_type: '', page: 1, page_size: 50 }; load() }
const changePage = (p: number) => { filters.value.page = p; load() }

const exportData = () => {
  exportCSV(
    ['Date', 'Type', 'Product', 'Category', 'Inventory', 'Qty', 'Unit Price', 'Total Value', 'Reference', 'Remaining'],
    (report.value?.movements ?? []).map(m => [m.date, m.entry_type, m.product_name, m.category, m.inventory, m.quantity, m.unit_price, m.total_price, m.reference, m.remaining_quantity]),
    'stock-movement.csv',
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
.page-btn { @apply px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors; }
.error-box { @apply bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-red-700 dark:text-red-400; }
@media print { .no-print { display: none !important; } }
</style>

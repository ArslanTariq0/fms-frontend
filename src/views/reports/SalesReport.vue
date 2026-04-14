<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Sales Report" />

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
            <label class="filter-label">Customer</label>
            <select v-model="filters.customer_id" class="select-input">
              <option value="">All Customers</option>
              <option v-for="c in customers" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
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
            <label class="filter-label">Payment Status</label>
            <select v-model="filters.payment_status" class="select-input">
              <option value="">All</option>
              <option value="FULL">Full</option>
              <option value="PARTIAL">Partial</option>
              <option value="PENDING">Pending</option>
            </select>
          </div>
          <button @click="applyFilters" class="btn-primary">Apply</button>
          <button @click="resetFilters" class="btn-secondary">Reset</button>
          <button @click="exportData" class="btn-secondary">Export CSV</button>
          <button @click="() => window.print()" class="btn-secondary">Print</button>
        </div>
      </div>

      <!-- Loading Skeleton -->
      <div v-if="loading" class="space-y-4">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div v-for="i in 4" :key="i" class="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
        </div>
        <div class="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
      </div>

      <div v-else-if="error" class="error-box">{{ error }}</div>

      <template v-else-if="report">
        <!-- Summary Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div class="stat-card">
            <p class="stat-label">Total Sales</p>
            <p class="stat-value">{{ report.summary.total_sales }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Net Revenue</p>
            <p class="stat-value text-indigo-700 dark:text-indigo-400">{{ formatCurrency(report.summary.net_revenue) }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Outstanding</p>
            <p class="stat-value" :class="report.summary.outstanding > 0 ? 'text-red-600' : 'text-green-600'">
              {{ formatCurrency(report.summary.outstanding) }}
            </p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Avg Sale Value</p>
            <p class="stat-value">{{ formatCurrency(report.summary.total_sales ? report.summary.net_revenue / report.summary.total_sales : 0) }}</p>
          </div>
        </div>

        <!-- Charts row -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 no-print">
          <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">By Payment Status</h3>
            <apexchart type="donut" height="220"
              :options="{ labels: report.summary.by_payment_status.map(s => s.status), colors: ['#22c55e','#f59e0b','#ef4444'], legend: { position: 'bottom' }, theme: { mode: isDark ? 'dark' : 'light' }, chart: { background: 'transparent' } }"
              :series="report.summary.by_payment_status.map(s => s.amount)"
            />
          </div>
          <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">By Payment Method</h3>
            <apexchart type="donut" height="220"
              :options="{ labels: report.summary.by_payment_method.map(m => m.method), colors: ['#6366f1','#0ea5e9','#a855f7','#f97316'], legend: { position: 'bottom' }, theme: { mode: isDark ? 'dark' : 'light' }, chart: { background: 'transparent' } }"
              :series="report.summary.by_payment_method.map(m => m.amount)"
            />
          </div>
        </div>

        <!-- Sales Table -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div class="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Sales</h3>
            <span class="text-xs text-gray-500 dark:text-gray-400">
              Showing {{ pageStart }}–{{ pageEnd }} of {{ report.pagination.total }}
            </span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th class="th-l">Sale #</th>
                  <th class="th-l">Date</th>
                  <th class="th-l">Customer</th>
                  <th class="th-l">Status</th>
                  <th class="th-r">Subtotal</th>
                  <th class="th-r">Discount</th>
                  <th class="th-r">Invoice Total</th>
                  <th class="th-r">Returns</th>
                  <th class="th-r">Net Total</th>
                  <th class="th-r">Paid</th>
                  <th class="th-r">Balance Due</th>
                  <th class="th-l w-8"></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <template v-for="sale in report.sales" :key="sale.id">
                  <tr class="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer" @click="toggleRow(sale.id)">
                    <td class="td-l font-medium">#{{ sale.id }}</td>
                    <td class="td-l">{{ formatDate(sale.sale_date) }}</td>
                    <td class="td-l">{{ sale.customer?.name ?? '—' }}</td>
                    <td class="td-l"><StatusBadge :status="sale.payment_status" /></td>
                    <td class="td-r">{{ formatCurrency(sale.subtotal) }}</td>
                    <td class="td-r text-amber-600">{{ formatCurrency(sale.discount) }}</td>
                    <td class="td-r">{{ formatCurrency(sale.total) }}</td>
                    <td class="td-r">
                      <ReturnsTag v-if="sale.approved_returns > 0" :amount="sale.approved_returns" />
                      <span v-else class="text-gray-400">—</span>
                    </td>
                    <td class="td-r font-medium">{{ formatCurrency(sale.net_total) }}</td>
                    <td class="td-r text-green-600">{{ formatCurrency(sale.amount_paid) }}</td>
                    <td class="td-r" :class="sale.balance_due > 0 ? 'text-red-600 font-medium' : 'text-gray-500'">
                      {{ formatCurrency(sale.balance_due) }}
                    </td>
                    <td class="td-l text-gray-400 text-xs">{{ expandedRows.has(sale.id) ? '▲' : '▼' }}</td>
                  </tr>
                  <tr v-if="expandedRows.has(sale.id)">
                    <td colspan="12" class="bg-gray-50 dark:bg-gray-900/40 px-6 py-3">
                      <table class="w-full text-xs">
                        <thead>
                          <tr class="text-gray-500 dark:text-gray-400">
                            <th class="text-left py-1">Product</th>
                            <th class="text-left py-1">Category</th>
                            <th class="text-right py-1">Qty</th>
                            <th class="text-right py-1">Unit Price</th>
                            <th class="text-right py-1">Line Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="item in sale.items" :key="item.product_id" class="border-t border-gray-200 dark:border-gray-700">
                            <td class="py-1 text-gray-900 dark:text-gray-200">{{ item.product_name }}</td>
                            <td class="py-1"><CategoryBadge :cat="item.category" /></td>
                            <td class="py-1 text-right">{{ item.quantity }}</td>
                            <td class="py-1 text-right">{{ formatCurrency(item.unit_price) }}</td>
                            <td class="py-1 text-right font-medium">{{ formatCurrency(item.line_total) }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </template>
                <tr v-if="!report.sales.length">
                  <td colspan="12" class="py-16 text-center text-gray-400 dark:text-gray-500">No data found for the selected filters.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div class="p-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between no-print">
            <div class="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span>Rows:</span>
              <select v-model.number="filters.page_size" @change="applyFilters" class="select-input !py-1 !text-xs">
                <option :value="25">25</option>
                <option :value="50">50</option>
                <option :value="100">100</option>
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
import { fetchSalesReport, type SalesReport } from '@/services/ReportsService'
import { CustomerService } from '@/services/CustomerService'
import { formatCurrency, formatDate, firstOfMonth, today, exportCSV } from '@/utils/reports'
import type { Customer } from '@/types/api'

// ── Inline badge components ───────────────────────────────────────────────────
const ReturnsTag = defineComponent({
  props: { amount: Number },
  setup(props) {
    return () => h('span', {
      class: 'inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
      title: 'Approved credit notes / returns deducted from invoice total',
    }, `−${formatCurrency(props.amount!)}`)
  },
})

const statusColors: Record<string, string> = {
  FULL: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  PARTIAL: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  PENDING: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}
const StatusBadge = defineComponent({
  props: { status: String },
  setup(props) {
    return () => h('span', { class: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[props.status!] || 'bg-gray-100 text-gray-700'}` }, props.status)
  },
})
const catColors: Record<string, string> = {
  FERTILIZER: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  MEDICINE: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  SEEDS: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
}
const CategoryBadge = defineComponent({
  props: { cat: String },
  setup(props) {
    return () => h('span', { class: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${catColors[props.cat!] || 'bg-gray-100 text-gray-700'}` }, props.cat)
  },
})

// ── State ─────────────────────────────────────────────────────────────────────
const report = ref<SalesReport | null>(null)
const loading = ref(false)
const error = ref('')
const customers = ref<Customer[]>([])
const expandedRows = ref<Set<number>>(new Set())
const isDark = document.documentElement.classList.contains('dark')

const filters = ref({
  start_date: firstOfMonth(), end_date: today(),
  customer_id: '' as number | '',
  category: '', payment_status: '',
  page: 1, page_size: 50,
})

const pageStart = computed(() => {
  if (!report.value) return 0
  return (filters.value.page - 1) * filters.value.page_size + 1
})
const pageEnd = computed(() => {
  if (!report.value) return 0
  return Math.min(filters.value.page * filters.value.page_size, report.value.pagination.total)
})

const load = async () => {
  loading.value = true; error.value = ''
  try {
    report.value = await fetchSalesReport({ ...filters.value })
  } catch (e: any) {
    error.value = e?.response?.data?.detail || 'Failed to load report.'
  } finally { loading.value = false }
}

const applyFilters = () => { filters.value.page = 1; load() }
const resetFilters = () => {
  filters.value = { start_date: firstOfMonth(), end_date: today(), customer_id: '', category: '', payment_status: '', page: 1, page_size: 50 }
  load()
}
const changePage = (p: number) => { filters.value.page = p; load() }
const toggleRow = (id: number) => {
  if (expandedRows.value.has(id)) expandedRows.value.delete(id)
  else expandedRows.value.add(id)
}

const exportData = () => {
  const rows = report.value?.sales ?? []
  exportCSV(
    ['Sale #', 'Date', 'Customer', 'Status', 'Subtotal', 'Discount', 'Invoice Total', 'Returns', 'Net Total', 'Paid', 'Balance Due'],
    rows.map(r => [r.id, r.sale_date, r.customer?.name, r.payment_status, r.subtotal, r.discount, r.total, r.approved_returns, r.net_total, r.amount_paid, r.balance_due]),
    'sales-report.csv',
  )
}

onMounted(async () => {
  const res = await CustomerService.getAll({ page_size: 500 })
  customers.value = res.results ?? []
  load()
})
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

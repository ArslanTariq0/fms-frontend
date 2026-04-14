<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Expense Report" />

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
            <select v-model="filters.category_id" class="select-input">
              <option value="">All Categories</option>
              <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div class="flex flex-col gap-1">
            <label class="filter-label">Payment Method</label>
            <select v-model="filters.payment_method" class="select-input">
              <option value="">All</option>
              <option value="CASH">Cash</option>
              <option value="CHEQUE">Cheque</option>
              <option value="CARD">Card</option>
              <option value="ONLINE">Online</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <button @click="applyFilters" class="btn-primary">Apply</button>
          <button @click="resetFilters" class="btn-secondary">Reset</button>
          <button @click="exportData" class="btn-secondary">Export CSV</button>
          <button @click="() => window.print()" class="btn-secondary">Print</button>
        </div>
      </div>

      <div v-if="loading" class="space-y-4">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div v-for="i in 4" :key="i" class="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
        </div>
      </div>
      <div v-else-if="error" class="error-box">{{ error }}</div>

      <template v-else-if="report">
        <!-- Summary Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div class="stat-card">
            <p class="stat-label">Total Expenses</p>
            <p class="text-xl font-bold text-red-600 dark:text-red-400">{{ formatCurrency(report.summary.total_amount) }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label"># Transactions</p>
            <p class="stat-value">{{ report.summary.total_count }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Largest Category</p>
            <p class="text-lg font-bold text-gray-900 dark:text-white truncate">{{ largestCategory?.category_name ?? '—' }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">{{ largestCategory ? formatCurrency(largestCategory.total) : '' }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Avg per Transaction</p>
            <p class="stat-value">{{ formatCurrency(report.summary.total_count ? report.summary.total_amount / report.summary.total_count : 0) }}</p>
          </div>
        </div>

        <!-- Charts row -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 no-print">
          <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">By Category</h3>
            <apexchart v-if="report.summary.by_category.length" type="donut" height="250"
              :options="{ labels: report.summary.by_category.map(c => c.category_name), legend: { position: 'bottom' }, chart: { background: 'transparent' }, theme: { mode: isDark ? 'dark' : 'light' } }"
              :series="report.summary.by_category.map(c => c.total)"
            />
            <p v-else class="text-center text-gray-400 py-8">No data</p>
          </div>
          <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-3">Monthly Trend</h3>
            <apexchart v-if="report.summary.monthly_trend.length" type="bar" height="250"
              :options="{
                chart: { background: 'transparent', toolbar: { show: false } },
                theme: { mode: isDark ? 'dark' : 'light' },
                xaxis: { categories: report.summary.monthly_trend.map(m => m.month.split(' ')[0]) },
                colors: ['#ef4444'],
                plotOptions: { bar: { borderRadius: 4 } },
                yaxis: { labels: { formatter: (v: number) => 'Rs.' + (v / 1000).toFixed(0) + 'k' } },
              }"
              :series="[{ name: 'Expenses', data: report.summary.monthly_trend.map(m => m.total) }]"
            />
            <p v-else class="text-center text-gray-400 py-8">No data</p>
          </div>
        </div>

        <!-- Expenses Table -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div class="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Expense Records</h3>
            <span class="text-xs text-gray-500 dark:text-gray-400">
              Showing {{ pageStart }}–{{ pageEnd }} of {{ report.pagination.total }}
            </span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th class="th-l">Date</th>
                  <th class="th-l">Category</th>
                  <th class="th-l">Title</th>
                  <th class="th-r">Amount</th>
                  <th class="th-l">Payment Method</th>
                  <th class="th-l">Reference #</th>
                  <th class="th-l">Notes</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <tr
                  v-for="e in report.expenses"
                  :key="e.id"
                  class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td class="td-l">{{ formatDate(e.expense_date) }}</td>
                  <td class="td-l">
                    <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300">
                      {{ e.category_name }}
                    </span>
                  </td>
                  <td class="td-l font-medium">{{ e.title }}</td>
                  <td class="td-r font-semibold text-red-600">{{ formatCurrency(e.amount) }}</td>
                  <td class="td-l"><PaymentMethodBadge :method="e.payment_method" /></td>
                  <td class="td-l text-gray-500 dark:text-gray-400 text-xs">{{ e.reference_number || '—' }}</td>
                  <td class="td-l text-gray-500 dark:text-gray-400 text-xs max-w-xs truncate">{{ e.notes || '—' }}</td>
                </tr>
                <tr v-if="!report.expenses.length">
                  <td colspan="7" class="py-16 text-center text-gray-400 dark:text-gray-500">No data found for the selected filters.</td>
                </tr>
              </tbody>
            </table>
          </div>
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
import { fetchExpenseReport, type ExpenseReportData } from '@/services/ReportsService'
import { ExpenseCategoryService } from '@/services/ExpenseService'
import { formatCurrency, formatDate, firstOfMonth, today, exportCSV } from '@/utils/reports'
import type { ExpenseCategory } from '@/types/api'

const paymentColors: Record<string, string> = {
  CASH: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  CHEQUE: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  CARD: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  ONLINE: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  OTHER: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
}
const PaymentMethodBadge = defineComponent({
  props: { method: String },
  setup(props) { return () => h('span', { class: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${paymentColors[props.method!] || 'bg-gray-100 text-gray-700'}` }, props.method) },
})

const report = ref<ExpenseReportData | null>(null)
const loading = ref(false)
const error = ref('')
const categories = ref<ExpenseCategory[]>([])
const isDark = document.documentElement.classList.contains('dark')

const filters = ref({
  start_date: firstOfMonth(), end_date: today(),
  category_id: '' as number | '',
  payment_method: '',
  page: 1, page_size: 50,
})

const largestCategory = computed(() => {
  if (!report.value?.summary.by_category.length) return null
  return [...report.value.summary.by_category].sort((a, b) => b.total - a.total)[0]
})

const pageStart = computed(() => !report.value ? 0 : (filters.value.page - 1) * filters.value.page_size + 1)
const pageEnd = computed(() => !report.value ? 0 : Math.min(filters.value.page * filters.value.page_size, report.value.pagination.total))

const load = async () => {
  loading.value = true; error.value = ''
  try { report.value = await fetchExpenseReport({ ...filters.value }) }
  catch (e: any) { error.value = e?.response?.data?.detail || 'Failed to load report.' }
  finally { loading.value = false }
}

const applyFilters = () => { filters.value.page = 1; load() }
const resetFilters = () => {
  filters.value = { start_date: firstOfMonth(), end_date: today(), category_id: '', payment_method: '', page: 1, page_size: 50 }
  load()
}
const changePage = (p: number) => { filters.value.page = p; load() }

const exportData = () => {
  exportCSV(
    ['Date', 'Category', 'Title', 'Amount', 'Payment Method', 'Reference #', 'Notes'],
    (report.value?.expenses ?? []).map(e => [e.expense_date, e.category_name, e.title, e.amount, e.payment_method, e.reference_number, e.notes]),
    'expense-report.csv',
  )
}

onMounted(async () => {
  const res = await ExpenseCategoryService.getAll({ page_size: 500 })
  categories.value = res.results ?? []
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

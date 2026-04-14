<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Accounts Receivable" />

    <div class="space-y-6">
      <!-- Filter Bar -->
      <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 no-print">
        <div class="flex flex-wrap gap-3 items-end">
          <div class="flex flex-col gap-1">
            <label class="filter-label">As of Date</label>
            <input type="date" v-model="filters.as_of_date" class="date-input" />
          </div>
          <div class="flex flex-col gap-1">
            <label class="filter-label">Customer</label>
            <select v-model="filters.customer_id" class="select-input">
              <option value="">All Customers</option>
              <option v-for="c in customers" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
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
        <!-- Aging Summary Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div class="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 p-4">
            <p class="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Total Outstanding</p>
            <p class="text-lg font-bold text-blue-700 dark:text-blue-400 mt-1">{{ formatCurrency(report.summary.total_outstanding) }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{{ report.summary.customer_count }} customers</p>
          </div>
          <div class="rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 p-4">
            <p class="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Current (0–30)</p>
            <p class="text-lg font-bold text-green-700 dark:text-green-400 mt-1">{{ formatCurrency(report.summary.current) }}</p>
          </div>
          <div class="rounded-xl border border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20 p-4">
            <p class="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">31–60 Days</p>
            <p class="text-lg font-bold text-yellow-700 dark:text-yellow-400 mt-1">{{ formatCurrency(report.summary.days_31_60) }}</p>
          </div>
          <div class="rounded-xl border border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20 p-4">
            <p class="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">61–90 Days</p>
            <p class="text-lg font-bold text-orange-700 dark:text-orange-400 mt-1">{{ formatCurrency(report.summary.days_61_90) }}</p>
          </div>
          <div class="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4">
            <p class="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Over 90 Days</p>
            <p class="text-lg font-bold text-red-700 dark:text-red-400 mt-1">{{ formatCurrency(report.summary.over_90) }}</p>
          </div>
        </div>

        <!-- Stacked Bar Chart -->
        <div v-if="report.customers.length" class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 no-print">
          <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-4">Aging by Customer</h3>
          <apexchart type="bar" height="300"
            :options="chartOptions"
            :series="chartSeries"
          />
        </div>

        <!-- Customer Aging Table -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div class="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Customer Aging</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th class="th-l">Customer</th>
                  <th class="th-r">Total Outstanding</th>
                  <th class="th-r">Current (0-30)</th>
                  <th class="th-r">31-60 Days</th>
                  <th class="th-r">61-90 Days</th>
                  <th class="th-r">90+ Days</th>
                  <th class="th-r"># Invoices</th>
                  <th class="th-l w-8"></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <template v-for="c in report.customers" :key="c.customer.id">
                  <tr class="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer" @click="toggleRow(c.customer.id)">
                    <td class="td-l font-medium">{{ c.customer.name }}</td>
                    <td class="td-r font-semibold text-blue-700 dark:text-blue-400">{{ formatCurrency(c.total_outstanding) }}</td>
                    <td class="td-r text-green-600">{{ formatCurrency(c.current) }}</td>
                    <td class="td-r text-yellow-600">{{ formatCurrency(c.days_31_60) }}</td>
                    <td class="td-r text-orange-600">{{ formatCurrency(c.days_61_90) }}</td>
                    <td class="td-r text-red-600">{{ formatCurrency(c.over_90) }}</td>
                    <td class="td-r">{{ c.invoices.length }}</td>
                    <td class="td-l text-gray-400 text-xs">{{ expandedRows.has(c.customer.id) ? '▲' : '▼' }}</td>
                  </tr>
                  <tr v-if="expandedRows.has(c.customer.id)">
                    <td colspan="8" class="bg-gray-50 dark:bg-gray-900/40 px-6 py-3">
                      <table class="w-full text-xs">
                        <thead>
                          <tr class="text-gray-500 dark:text-gray-400">
                            <th class="text-left py-1">Sale #</th>
                            <th class="text-left py-1">Sale Date</th>
                            <th class="text-right py-1">Invoice Total</th>
                            <th class="text-right py-1" title="Approved credit notes deducted from invoice">Returns</th>
                            <th class="text-right py-1">Net Invoice</th>
                            <th class="text-right py-1">Paid</th>
                            <th class="text-right py-1">Balance</th>
                            <th class="text-right py-1">Age (days)</th>
                            <th class="text-left py-1">Bucket</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="inv in c.invoices" :key="inv.sale_id" class="border-t border-gray-200 dark:border-gray-700">
                            <td class="py-1 font-medium">#{{ inv.sale_id }}</td>
                            <td class="py-1">{{ formatDate(inv.sale_date) }}</td>
                            <td class="py-1 text-right">{{ formatCurrency(inv.total) }}</td>
                            <td class="py-1 text-right">
                              <span v-if="inv.approved_returns > 0" class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" title="Approved credit notes">
                                −{{ formatCurrency(inv.approved_returns) }}
                              </span>
                              <span v-else class="text-gray-400">—</span>
                            </td>
                            <td class="py-1 text-right font-medium">{{ formatCurrency(inv.net_invoice) }}</td>
                            <td class="py-1 text-right text-green-600">{{ formatCurrency(inv.paid) }}</td>
                            <td class="py-1 text-right text-red-600 font-medium">{{ formatCurrency(inv.balance) }}</td>
                            <td class="py-1 text-right">{{ inv.age_days }}</td>
                            <td class="py-1"><BucketBadge :bucket="inv.bucket" /></td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </template>
                <tr v-if="!report.customers.length">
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
import { ref, computed, onMounted, defineComponent, h } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { fetchReceivables, type ARReport } from '@/services/ReportsService'
import { CustomerService } from '@/services/CustomerService'
import { formatCurrency, formatDate, today, exportCSV } from '@/utils/reports'
import type { Customer } from '@/types/api'

const bucketColors: Record<string, string> = {
  current: 'bg-green-100 text-green-700', days_31_60: 'bg-yellow-100 text-yellow-700',
  days_61_90: 'bg-orange-100 text-orange-700', over_90: 'bg-red-100 text-red-700',
}
const BucketBadge = defineComponent({
  props: { bucket: String },
  setup(props) { return () => h('span', { class: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${bucketColors[props.bucket!] || 'bg-gray-100 text-gray-700'}` }, props.bucket?.replace(/_/g, ' ')) },
})

const report = ref<ARReport | null>(null)
const loading = ref(false)
const error = ref('')
const customers = ref<Customer[]>([])
const expandedRows = ref<Set<number>>(new Set())
const isDark = document.documentElement.classList.contains('dark')

const filters = ref({ as_of_date: today(), customer_id: '' as number | '' })

const load = async () => {
  loading.value = true; error.value = ''
  try { report.value = await fetchReceivables({ ...filters.value }) }
  catch (e: any) { error.value = e?.response?.data?.detail || 'Failed to load report.' }
  finally { loading.value = false }
}

const resetFilters = () => { filters.value = { as_of_date: today(), customer_id: '' }; load() }
const toggleRow = (id: number) => { if (expandedRows.value.has(id)) expandedRows.value.delete(id); else expandedRows.value.add(id) }

const chartOptions = computed(() => ({
  chart: { type: 'bar', stacked: true, background: 'transparent', toolbar: { show: false } },
  theme: { mode: isDark ? 'dark' : 'light' },
  xaxis: { categories: report.value?.customers.map(c => c.customer.name) ?? [] },
  colors: ['#22c55e', '#f59e0b', '#f97316', '#ef4444'],
  plotOptions: { bar: { horizontal: false, borderRadius: 4 } },
  legend: { position: 'top' },
  yaxis: { labels: { formatter: (v: number) => 'Rs.' + (v / 1000).toFixed(0) + 'k' } },
}))

const chartSeries = computed(() => {
  const cs = report.value?.customers ?? []
  return [
    { name: 'Current', data: cs.map(c => c.current) },
    { name: '31-60 Days', data: cs.map(c => c.days_31_60) },
    { name: '61-90 Days', data: cs.map(c => c.days_61_90) },
    { name: '90+ Days', data: cs.map(c => c.over_90) },
  ]
})

const exportData = () => {
  const rows: any[][] = []
  for (const c of report.value?.customers ?? []) {
    for (const inv of c.invoices) {
      rows.push([c.customer.name, inv.sale_id, inv.sale_date, inv.total, inv.approved_returns, inv.net_invoice, inv.paid, inv.balance, inv.age_days, inv.bucket])
    }
  }
  exportCSV(
    ['Customer', 'Sale #', 'Sale Date', 'Invoice Total', 'Returns', 'Net Invoice', 'Paid', 'Balance', 'Age (days)', 'Bucket'],
    rows,
    'receivables.csv',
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
.th-l { @apply px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider; }
.th-r { @apply px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider; }
.td-l { @apply px-4 py-3 text-left text-sm text-gray-900 dark:text-gray-200; }
.td-r { @apply px-4 py-3 text-right text-sm text-gray-900 dark:text-gray-200; }
.error-box { @apply bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-red-700 dark:text-red-400; }
@media print { .no-print { display: none !important; } }
</style>

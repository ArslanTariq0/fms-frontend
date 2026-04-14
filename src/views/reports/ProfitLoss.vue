<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Profit & Loss Report" />

    <div class="space-y-6 print:space-y-4">

      <!-- Filter Bar -->
      <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 no-print">
        <div class="flex flex-wrap gap-3 items-end">
          <div class="flex flex-col gap-1">
            <label class="text-xs font-medium text-gray-600 dark:text-gray-400">Start Date</label>
            <input type="date" v-model="filters.start_date" class="date-input" />
          </div>
          <div class="flex flex-col gap-1">
            <label class="text-xs font-medium text-gray-600 dark:text-gray-400">End Date</label>
            <input type="date" v-model="filters.end_date" class="date-input" />
          </div>
          <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input type="checkbox" v-model="filters.breakdown" class="w-4 h-4 rounded" />
            Monthly Breakdown
          </label>
          <button @click="applyFilters" class="btn-primary">Apply Filters</button>
          <button @click="resetFilters" class="btn-secondary">Reset</button>
          <button @click="exportData" class="btn-secondary">Export CSV</button>
          <button @click="() => window.print()" class="btn-secondary">Print</button>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div v-for="i in 7" :key="i" class="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
      </div>

      <!-- Error -->
      <div v-else-if="error" class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-red-700 dark:text-red-400">
        {{ error }}
      </div>

      <template v-else-if="report">
        <!-- Period Header (print) -->
        <div class="hidden print:block text-center mb-4">
          <h1 class="text-2xl font-bold">Profit & Loss Report</h1>
          <p class="text-gray-500">{{ formatDate(report.period.start) }} – {{ formatDate(report.period.end) }}</p>
        </div>

        <!-- Summary Cards Row 1 -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <SummaryCard label="Gross Revenue" :value="formatCurrency(report.summary.gross_revenue)" color="blue" />
          <SummaryCard label="Sales Returns" :value="formatCurrency(report.summary.sales_returns)" color="amber" />
          <SummaryCard label="Net Revenue" :value="formatCurrency(report.summary.net_revenue)" color="indigo" />
          <SummaryCard label="COGS" :value="formatCurrency(report.summary.cogs)" color="orange" />
        </div>

        <!-- Summary Cards Row 2 -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <SummaryCard
            label="Gross Profit"
            :value="formatCurrency(report.summary.gross_profit)"
            :sub="formatPct(report.summary.gross_margin_pct) + ' margin'"
            color="green"
          />
          <SummaryCard label="Operating Expenses" :value="formatCurrency(report.summary.operating_expenses)" color="red" />
          <SummaryCard label="Net Purchases" :value="formatCurrency(report.summary.net_purchases)" :sub="'Returns: ' + formatCurrency(report.summary.purchase_returns)" color="purple" />
          <div
            class="rounded-xl border p-5 flex flex-col gap-1"
            :class="report.summary.net_profit >= 0
              ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
              : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'"
          >
            <p class="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Net Profit</p>
            <p
              class="text-xl font-bold"
              :class="report.summary.net_profit >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'"
            >
              {{ formatCurrency(report.summary.net_profit) }}
            </p>
            <p class="text-xs text-gray-500 dark:text-gray-400">{{ formatPct(report.summary.net_margin_pct) }} net margin</p>
          </div>
        </div>

        <!-- Expense Breakdown -->
        <div v-if="report.summary.expense_breakdown?.length" class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-4">Expense Breakdown</h3>
          <div class="space-y-2">
            <div
              v-for="item in report.summary.expense_breakdown"
              :key="item.category"
              class="flex items-center gap-3"
            >
              <span class="text-sm text-gray-700 dark:text-gray-300 w-32 flex-shrink-0">{{ item.category }}</span>
              <div class="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                <div
                  class="h-full bg-indigo-500 rounded-full transition-all"
                  :style="{ width: expenseBarWidth(item.amount) }"
                />
              </div>
              <span class="text-sm font-medium text-gray-900 dark:text-white w-28 text-right flex-shrink-0">
                {{ formatCurrency(item.amount) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Purchase Context -->
        <details class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <summary class="px-5 py-3 text-sm font-semibold text-gray-900 dark:text-white cursor-pointer select-none flex items-center gap-2">
            <span>Purchase Context</span>
            <span class="text-xs font-normal text-gray-500 dark:text-gray-400">(gross purchases, returns, and net cost)</span>
          </summary>
          <div class="px-5 pb-5 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-gray-100 dark:border-gray-700 pt-4">
            <SummaryCard label="Gross Purchases" :value="formatCurrency(report.summary.total_purchases)" color="purple" />
            <SummaryCard label="Purchase Returns" :value="formatCurrency(report.summary.purchase_returns)" color="amber" />
            <SummaryCard
              label="Net Purchases"
              :value="formatCurrency(report.summary.net_purchases)"
              :sub="'After deducting approved debit notes'"
              color="indigo"
            />
          </div>
        </details>

        <!-- Chart -->
        <div
          v-if="report.monthly_breakdown?.length"
          class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 no-print"
        >
          <h3 class="text-sm font-semibold text-gray-900 dark:text-white mb-4">Monthly Overview</h3>
          <apexchart
            type="bar"
            height="300"
            :options="chartOptions"
            :series="chartSeries"
          />
        </div>

        <!-- Monthly Breakdown Table -->
        <div v-if="report.monthly_breakdown?.length" class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div class="p-5 border-b border-gray-200 dark:border-gray-700">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Monthly Breakdown</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th class="th-l">Month</th>
                  <th class="th-r">Gross Revenue</th>
                  <th class="th-r">Returns</th>
                  <th class="th-r">Net Revenue</th>
                  <th class="th-r">COGS</th>
                  <th class="th-r">Gross Profit</th>
                  <th class="th-r">GM%</th>
                  <th class="th-r">Expenses</th>
                  <th class="th-r">Net Profit</th>
                  <th class="th-r">NM%</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <tr
                  v-for="row in report.monthly_breakdown"
                  :key="row.month"
                  class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td class="td-l font-medium">{{ row.month }}</td>
                  <td class="td-r">{{ formatCurrency(row.gross_revenue) }}</td>
                  <td class="td-r text-amber-600">{{ formatCurrency(row.sales_returns) }}</td>
                  <td class="td-r">{{ formatCurrency(row.net_revenue) }}</td>
                  <td class="td-r">{{ formatCurrency(row.cogs) }}</td>
                  <td class="td-r">{{ formatCurrency(row.gross_profit) }}</td>
                  <td class="td-r">{{ formatPct(row.gross_margin_pct) }}</td>
                  <td class="td-r text-red-600">{{ formatCurrency(row.operating_expenses) }}</td>
                  <td
                    class="td-r font-semibold"
                    :class="row.net_profit >= 0 ? 'text-green-600' : 'text-red-600'"
                  >
                    {{ formatCurrency(row.net_profit) }}
                  </td>
                  <td class="td-r">{{ formatPct(row.net_margin_pct) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-else-if="!loading" class="text-center py-16 text-gray-400 dark:text-gray-500">
          No data found for the selected filters.
        </div>
      </template>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, defineComponent, h } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { fetchProfitLoss, type PLReport } from '@/services/ReportsService'
import { formatCurrency, formatPct, formatDate, firstOfMonth, today, exportCSV } from '@/utils/reports'

// ── Inline SummaryCard ────────────────────────────────────────────────────────
const colorMap: Record<string, string> = {
  blue: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400',
  green: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400',
  amber: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400',
  red: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400',
  indigo: 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400',
  orange: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-400',
  purple: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-400',
}

const SummaryCard = defineComponent({
  props: { label: String, value: String, sub: String, color: { type: String, default: 'blue' } },
  setup(props) {
    return () => h('div', { class: `rounded-xl border p-5 flex flex-col gap-1 ${colorMap[props.color!] || colorMap.blue}` }, [
      h('p', { class: 'text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400' }, props.label),
      h('p', { class: 'text-xl font-bold' }, props.value),
      props.sub ? h('p', { class: 'text-xs text-gray-500 dark:text-gray-400' }, props.sub) : null,
    ])
  },
})

// ── State ─────────────────────────────────────────────────────────────────────
const report = ref<PLReport | null>(null)
const loading = ref(false)
const error = ref('')
const filters = ref({ start_date: firstOfMonth(), end_date: today(), breakdown: true })

const load = async () => {
  loading.value = true
  error.value = ''
  try {
    report.value = await fetchProfitLoss({
      start_date: filters.value.start_date,
      end_date: filters.value.end_date,
      breakdown: filters.value.breakdown,
    })
  } catch (e: any) {
    error.value = e?.response?.data?.detail || 'Failed to load report.'
  } finally {
    loading.value = false
  }
}

const applyFilters = () => load()
const resetFilters = () => {
  filters.value = { start_date: firstOfMonth(), end_date: today(), breakdown: true }
  load()
}

// ── Expense bar widths ────────────────────────────────────────────────────────
const expenseBarWidth = (amount: number) => {
  if (!report.value) return '0%'
  const max = Math.max(...(report.value.summary.expense_breakdown?.map(e => e.amount) ?? [1]))
  return Math.round((amount / max) * 100) + '%'
}

// ── Chart ─────────────────────────────────────────────────────────────────────
const chartOptions = computed(() => ({
  chart: { type: 'bar', background: 'transparent', toolbar: { show: false } },
  theme: { mode: document.documentElement.classList.contains('dark') ? 'dark' : 'light' },
  xaxis: { categories: report.value?.monthly_breakdown?.map(r => r.month.split(' ')[0]) ?? [] },
  plotOptions: { bar: { columnWidth: '65%', borderRadius: 4 } },
  legend: { position: 'top' },
  colors: ['#6366f1', '#f59e0b', '#ef4444', '#22c55e'],
  stroke: { width: [0, 0, 0, 3], curve: 'smooth' },
  yaxis: { labels: { formatter: (v: number) => 'Rs.' + (v / 1000).toFixed(0) + 'k' } },
}))

const chartSeries = computed(() => {
  const rows = report.value?.monthly_breakdown ?? []
  return [
    { name: 'Net Revenue', type: 'bar', data: rows.map(r => r.net_revenue) },
    { name: 'COGS', type: 'bar', data: rows.map(r => r.cogs) },
    { name: 'Expenses', type: 'bar', data: rows.map(r => r.operating_expenses) },
    { name: 'Net Profit', type: 'line', data: rows.map(r => r.net_profit) },
  ]
})

// ── CSV Export ────────────────────────────────────────────────────────────────
const exportData = () => {
  const rows = report.value?.monthly_breakdown ?? []
  exportCSV(
    ['Month', 'Gross Revenue', 'Returns', 'Net Revenue', 'COGS', 'Gross Profit', 'GM%', 'Expenses', 'Net Profit', 'NM%'],
    rows.map(r => [r.month, r.gross_revenue, r.sales_returns, r.net_revenue, r.cogs, r.gross_profit, r.gross_margin_pct, r.operating_expenses, r.net_profit, r.net_margin_pct]),
    'profit-loss.csv',
  )
}

onMounted(load)
</script>

<style scoped>
@reference "../../assets/main.css";
.date-input {
  @apply px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500;
}
.btn-primary {
  @apply px-4 py-2 text-sm font-medium bg-brand-600 text-white rounded-lg hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors;
}
.btn-secondary {
  @apply px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none transition-colors;
}
.th-l { @apply px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider; }
.th-r { @apply px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider; }
.td-l { @apply px-4 py-3 text-left text-sm text-gray-900 dark:text-gray-200; }
.td-r { @apply px-4 py-3 text-right text-sm text-gray-900 dark:text-gray-200; }

@media print {
  .no-print { display: none !important; }
}
</style>

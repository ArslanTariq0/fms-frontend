<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Supplier Ledger" />

    <div class="space-y-6">
      <!-- Filter Bar -->
      <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 no-print">
        <div class="flex flex-wrap gap-3 items-end">
          <div class="flex flex-col gap-1 min-w-56">
            <label class="filter-label">Supplier <span class="text-red-500">*</span></label>
            <select v-model="filters.supplier_id" class="select-input">
              <option value="">— Select a Supplier —</option>
              <option v-for="s in suppliers" :key="s.id" :value="s.id">{{ s.name }}</option>
            </select>
          </div>
          <div class="flex flex-col gap-1">
            <label class="filter-label">Start Date</label>
            <input type="date" v-model="filters.start_date" class="date-input" />
          </div>
          <div class="flex flex-col gap-1">
            <label class="filter-label">End Date</label>
            <input type="date" v-model="filters.end_date" class="date-input" />
          </div>
          <button @click="load" :disabled="!filters.supplier_id" class="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">Apply</button>
          <button @click="resetFilters" class="btn-secondary">Reset</button>
          <button @click="exportData" :disabled="!report" class="btn-secondary disabled:opacity-50">Export CSV</button>
          <button @click="() => window.print()" class="btn-secondary">Print</button>
        </div>
      </div>

      <!-- Placeholder -->
      <div v-if="!filters.supplier_id && !loading" class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-16 text-center">
        <div class="text-4xl mb-4">🏭</div>
        <p class="text-gray-500 dark:text-gray-400 text-sm">Select a supplier above to view their ledger.</p>
      </div>

      <div v-else-if="loading" class="space-y-4">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div v-for="i in 4" :key="i" class="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
        </div>
        <div class="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
      </div>
      <div v-else-if="error" class="error-box">{{ error }}</div>

      <template v-else-if="report">
        <!-- Supplier Header -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">{{ report.supplier.name }}</h2>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Period: {{ formatDate(report.period.start) }} – {{ formatDate(report.period.end) }}
            · {{ report.summary.transaction_count }} transactions
          </p>
        </div>

        <!-- Summary Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div class="stat-card">
            <p class="stat-label">Total Purchased</p>
            <p class="stat-value">{{ formatCurrency(report.summary.total_purchased) }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Total Returns</p>
            <p class="text-xl font-bold text-amber-600 dark:text-amber-400">{{ formatCurrency(report.summary.total_returned) }}</p>
          </div>
          <div class="stat-card">
            <p class="stat-label">Total Paid</p>
            <p class="text-xl font-bold text-green-600 dark:text-green-400">{{ formatCurrency(report.summary.total_paid) }}</p>
          </div>
          <div
            class="rounded-xl border p-5 flex flex-col gap-1"
            :class="report.summary.net_payable > 0
              ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20'
              : 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20'"
          >
            <p class="stat-label">Net Payable</p>
            <p
              class="text-xl font-bold"
              :class="report.summary.net_payable > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'"
            >
              {{ formatCurrency(report.summary.net_payable) }}
            </p>
          </div>
        </div>

        <!-- Ledger Table -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div class="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Transaction History</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th class="th-l">Date</th>
                  <th class="th-l">Type</th>
                  <th class="th-l">Reference</th>
                  <th class="th-r">Invoice Total</th>
                  <th class="th-r" title="Approved debit notes">Returns</th>
                  <th class="th-r">Net Invoice</th>
                  <th class="th-r">Paid</th>
                  <th class="th-r">Balance</th>
                  <th class="th-l">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <tr
                  v-for="tx in report.transactions"
                  :key="tx.reference"
                  class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td class="td-l">{{ formatDate(tx.date) }}</td>
                  <td class="td-l"><TxTypeBadge :type="tx.type" /></td>
                  <td class="td-l text-gray-700 dark:text-gray-300">{{ tx.reference }}</td>
                  <td class="td-r" :class="tx.total < 0 ? 'text-amber-600' : ''">{{ formatCurrency(tx.total) }}</td>
                  <td class="td-r">
                    <span v-if="tx.approved_returns > 0" class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" title="Approved debit notes">
                      −{{ formatCurrency(tx.approved_returns) }}
                    </span>
                    <span v-else class="text-gray-400">—</span>
                  </td>
                  <td class="td-r font-medium">{{ formatCurrency(tx.net_invoice) }}</td>
                  <td class="td-r text-green-600">{{ formatCurrency(tx.paid) }}</td>
                  <td class="td-r" :class="tx.balance > 0 ? 'text-red-600 font-medium' : 'text-gray-500'">{{ formatCurrency(tx.balance) }}</td>
                  <td class="td-l"><StatusBadge :status="tx.status" /></td>
                </tr>
                <tr v-if="!report.transactions.length">
                  <td colspan="9" class="py-16 text-center text-gray-400 dark:text-gray-500">No transactions found.</td>
                </tr>
              </tbody>
              <tfoot class="border-t-2 border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <td colspan="3" class="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">Totals</td>
                  <td class="td-r font-bold text-gray-900 dark:text-white">{{ formatCurrency(report.summary.total_purchased) }}</td>
                  <td></td>
                  <td class="td-r font-bold text-gray-900 dark:text-white">{{ formatCurrency(report.summary.total_purchased - report.summary.total_returned) }}</td>
                  <td class="td-r font-bold text-green-600">{{ formatCurrency(report.summary.total_paid) }}</td>
                  <td class="td-r font-bold" :class="report.summary.net_payable > 0 ? 'text-red-600' : 'text-gray-500'">{{ formatCurrency(report.summary.net_payable) }}</td>
                  <td></td>
                </tr>
              </tfoot>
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
import { fetchSupplierLedger, type SupplierLedgerReport } from '@/services/ReportsService'
import { SupplierService } from '@/services/SupplierManagmentService'
import { formatCurrency, formatDate, exportCSV } from '@/utils/reports'

const txColors: Record<string, string> = {
  PURCHASE: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  PURCHASE_RETURN: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
}
const TxTypeBadge = defineComponent({
  props: { type: String },
  setup(props) { return () => h('span', { class: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${txColors[props.type!] || 'bg-gray-100 text-gray-700'}` }, props.type?.replace(/_/g, ' ')) },
})
const statusColors: Record<string, string> = {
  FULL: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  PARTIAL: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  PENDING: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  APPROVED: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  REJECTED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}
const StatusBadge = defineComponent({
  props: { status: String },
  setup(props) { return () => h('span', { class: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[props.status!] || 'bg-gray-100 text-gray-700'}` }, props.status) },
})

const report = ref<SupplierLedgerReport | null>(null)
const loading = ref(false)
const error = ref('')
const suppliers = ref<any[]>([])
const filters = ref({ supplier_id: '' as number | '', start_date: '', end_date: '' })

const load = async () => {
  if (!filters.value.supplier_id) return
  loading.value = true; error.value = ''
  try { report.value = await fetchSupplierLedger({ supplier_id: filters.value.supplier_id as number, start_date: filters.value.start_date || undefined, end_date: filters.value.end_date || undefined }) }
  catch (e: any) { error.value = e?.response?.data?.detail || 'Failed to load ledger.' }
  finally { loading.value = false }
}

const resetFilters = () => { filters.value = { supplier_id: '', start_date: '', end_date: '' }; report.value = null }

const exportData = () => {
  if (!report.value) return
  exportCSV(
    ['Date', 'Type', 'Reference', 'Invoice Total', 'Returns', 'Net Invoice', 'Paid', 'Balance', 'Status'],
    report.value.transactions.map(t => [t.date, t.type, t.reference, t.total, t.approved_returns, t.net_invoice, t.paid, t.balance, t.status]),
    `ledger-${report.value.supplier.name.replace(/\s+/g, '-')}.csv`,
  )
}

onMounted(async () => {
  const res = await SupplierService.getAll({ page_size: 500 })
  suppliers.value = res.results ?? []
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
.error-box { @apply bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-red-700 dark:text-red-400; }
@media print { .no-print { display: none !important; } }
</style>

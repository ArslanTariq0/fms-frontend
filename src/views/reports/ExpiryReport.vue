<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Expiry Report" />

    <div class="space-y-6">
      <!-- Filter Bar -->
      <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 no-print">
        <div class="flex flex-wrap gap-3 items-end">
          <div class="flex flex-col gap-1">
            <label class="filter-label">Days Ahead</label>
            <div class="flex gap-1">
              <button
                v-for="d in [7, 14, 30, 60, 90]"
                :key="d"
                @click="filters.days_ahead = d; load()"
                class="px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors"
                :class="filters.days_ahead === d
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
          <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 mb-0.5">
            <input type="checkbox" v-model="filters.include_expired" class="w-4 h-4 rounded" />
            Include Expired
          </label>
          <button @click="load" class="btn-primary">Apply</button>
          <button @click="resetFilters" class="btn-secondary">Reset</button>
          <button @click="exportData" class="btn-secondary">Export CSV</button>
          <button @click="() => window.print()" class="btn-secondary">Print</button>
        </div>
      </div>

      <div v-if="loading" class="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
      <div v-else-if="error" class="error-box">{{ error }}</div>

      <template v-else-if="report">
        <!-- Alert Banner -->
        <div v-if="report.summary.expiring_soon_count > 0" class="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex items-start gap-3">
          <span class="text-xl">⚠</span>
          <div>
            <p class="font-semibold text-amber-800 dark:text-amber-300">
              {{ report.summary.expiring_soon_count }} items expiring within {{ report.days_ahead }} days
            </p>
            <p v-if="report.summary.critical_count > 0" class="text-sm text-red-700 dark:text-red-400 mt-0.5">
              {{ report.summary.critical_count }} CRITICAL — expire within 7 days
            </p>
          </div>
        </div>

        <!-- Section 1: Expiring Soon -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div class="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
            <span class="text-amber-500">⏰</span>
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white">
              Expiring Within {{ report.days_ahead }} Days ({{ report.expiring_soon.length }})
            </h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th class="th-l">Product</th>
                  <th class="th-l">SKU</th>
                  <th class="th-l">Category</th>
                  <th class="th-l">Supplier</th>
                  <th class="th-r">Qty</th>
                  <th class="th-r">Unit Price</th>
                  <th class="th-l">Expiry Date</th>
                  <th class="th-r">Days Left</th>
                  <th class="th-l">Urgency</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <tr
                  v-for="item in report.expiring_soon"
                  :key="item.purchase_item_id"
                  class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td class="td-l font-medium">{{ item.product_name }}</td>
                  <td class="td-l text-gray-500 dark:text-gray-400 font-mono text-xs">{{ item.sku }}</td>
                  <td class="td-l"><CategoryBadge :cat="item.category" /></td>
                  <td class="td-l text-gray-500 dark:text-gray-400">{{ item.supplier }}</td>
                  <td class="td-r">{{ item.quantity_purchased }}</td>
                  <td class="td-r">{{ formatCurrency(item.unit_price) }}</td>
                  <td class="td-l">{{ formatDate(item.expiry_date) }}</td>
                  <td class="td-r font-semibold" :class="item.days_to_expiry <= 7 ? 'text-red-600' : item.days_to_expiry <= 14 ? 'text-orange-600' : 'text-yellow-600'">
                    {{ item.days_to_expiry }}d
                  </td>
                  <td class="td-l"><UrgencyBadge :urgency="item.urgency" /></td>
                </tr>
                <tr v-if="!report.expiring_soon.length">
                  <td colspan="9" class="py-10 text-center text-gray-400 dark:text-gray-500">No items expiring within {{ report.days_ahead }} days.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Section 2: Already Expired (collapsible) -->
        <div v-if="report.expiring_soon.length || report.expired.length" class="bg-white dark:bg-gray-800 rounded-xl border border-red-200 dark:border-red-800 overflow-hidden">
          <button
            @click="showExpired = !showExpired"
            class="w-full p-4 flex items-center justify-between text-left bg-red-50 dark:bg-red-900/20"
          >
            <div class="flex items-center gap-3">
              <span class="text-red-500">✕</span>
              <h3 class="text-sm font-semibold text-red-700 dark:text-red-400">
                Already Expired ({{ report.expired.length }})
              </h3>
            </div>
            <span class="text-red-500 text-xs">{{ showExpired ? '▲ collapse' : '▼ expand' }}</span>
          </button>
          <div v-if="showExpired" class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th class="th-l">Product</th>
                  <th class="th-l">SKU</th>
                  <th class="th-l">Category</th>
                  <th class="th-l">Supplier</th>
                  <th class="th-r">Qty</th>
                  <th class="th-r">Unit Price</th>
                  <th class="th-l">Expiry Date</th>
                  <th class="th-r">Days Ago</th>
                  <th class="th-l">Urgency</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <tr
                  v-for="item in report.expired"
                  :key="item.purchase_item_id"
                  class="hover:bg-red-50/50 dark:hover:bg-red-900/10 transition-colors"
                >
                  <td class="td-l font-medium">{{ item.product_name }}</td>
                  <td class="td-l text-gray-500 dark:text-gray-400 font-mono text-xs">{{ item.sku }}</td>
                  <td class="td-l"><CategoryBadge :cat="item.category" /></td>
                  <td class="td-l text-gray-500 dark:text-gray-400">{{ item.supplier }}</td>
                  <td class="td-r">{{ item.quantity_purchased }}</td>
                  <td class="td-r">{{ formatCurrency(item.unit_price) }}</td>
                  <td class="td-l text-red-600">{{ formatDate(item.expiry_date) }}</td>
                  <td class="td-r text-red-600 font-semibold">{{ Math.abs(item.days_to_expiry) }}d ago</td>
                  <td class="td-l"><UrgencyBadge :urgency="item.urgency" /></td>
                </tr>
                <tr v-if="!report.expired.length">
                  <td colspan="9" class="py-10 text-center text-gray-400 dark:text-gray-500">No expired items.</td>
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
import { fetchExpiryReport, type ExpiryReport, type ExpiryItem } from '@/services/ReportsService'
import { formatCurrency, formatDate, exportCSV } from '@/utils/reports'

const urgencyColors: Record<string, string> = {
  CRITICAL: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  WARNING: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  EXPIRED: 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
}
const UrgencyBadge = defineComponent({
  props: { urgency: String },
  setup(props) { return () => h('span', { class: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${urgencyColors[props.urgency!] || 'bg-gray-100 text-gray-700'}` }, props.urgency) },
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

const report = ref<ExpiryReport | null>(null)
const loading = ref(false)
const error = ref('')
const showExpired = ref(false)
const filters = ref({ days_ahead: 30, include_expired: true, category: '' })

const load = async () => {
  loading.value = true; error.value = ''
  try { report.value = await fetchExpiryReport({ ...filters.value }) }
  catch (e: any) { error.value = e?.response?.data?.detail || 'Failed to load report.' }
  finally { loading.value = false }
}

const resetFilters = () => { filters.value = { days_ahead: 30, include_expired: true, category: '' }; load() }

const exportData = () => {
  const all: ExpiryItem[] = [...(report.value?.expiring_soon ?? []), ...(report.value?.expired ?? [])]
  exportCSV(
    ['Product', 'SKU', 'Category', 'Supplier', 'Qty', 'Unit Price', 'Expiry Date', 'Days To Expiry', 'Urgency'],
    all.map(i => [i.product_name, i.sku, i.category, i.supplier, i.quantity_purchased, i.unit_price, i.expiry_date, i.days_to_expiry, i.urgency]),
    'expiry-report.csv',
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
.th-l { @apply px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider; }
.th-r { @apply px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider; }
.td-l { @apply px-4 py-3 text-left text-sm text-gray-900 dark:text-gray-200; }
.td-r { @apply px-4 py-3 text-right text-sm text-gray-900 dark:text-gray-200; }
.error-box { @apply bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-red-700 dark:text-red-400; }
@media print { .no-print { display: none !important; } }
</style>

<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Returns & Stock Adjustments" />

    <div class="space-y-5 sm:space-y-6">
      <!-- Tabs -->
      <div class="border-b border-gray-200 dark:border-gray-700">
        <nav class="flex gap-1">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            @click="activeTab = tab.key"
            :class="[
              'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px',
              activeTab === tab.key
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300'
            ]"
          >
            <span>{{ tab.label }}</span>
            <span
              v-if="tab.count !== undefined"
              :class="[
                'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold rounded-full',
                activeTab === tab.key
                  ? 'bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-300'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
              ]"
            >{{ tab.count }}</span>
          </button>
        </nav>
      </div>

      <!-- ── PURCHASE RETURNS tab ── -->
      <div v-if="activeTab === 'purchase_returns'" class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Purchase Returns (Debit Notes)</h2>
          <div class="text-sm text-gray-500 dark:text-gray-400">
            Returns are created from the Purchase Detail page
          </div>
        </div>

        <!-- Loading -->
        <div v-if="prLoading" class="flex items-center justify-center py-16">
          <svg class="animate-spin h-6 w-6 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
        </div>

        <!-- Empty -->
        <div v-else-if="purchaseReturns.length === 0" class="text-center py-16 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl">
          <div class="w-16 h-16 bg-orange-50 dark:bg-orange-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          </div>
          <p class="font-semibold text-gray-700 dark:text-gray-300">No purchase returns found</p>
          <p class="text-sm text-gray-500 mt-1">Go to a Purchase detail page to create one</p>
          <router-link to="/purchases" class="mt-3 inline-flex items-center gap-1.5 text-sm text-brand-600 dark:text-brand-400 hover:underline">
            View Purchases →
          </router-link>
        </div>

        <!-- Table -->
        <div v-else class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Debit Note</th>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Purchase</th>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Supplier</th>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Date</th>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Reason</th>
              <th class="px-5 py-3.5 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
              <th class="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Total</th>
              <th class="px-5 py-3.5"></th>
            </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-700/50">
            <tr
              v-for="ret in purchaseReturns"
              :key="ret.id"
              class="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <td class="px-5 py-3.5 font-semibold text-gray-900 dark:text-white">
                {{ ret.debit_note_number || `DN-${ret.id}` }}
              </td>
              <td class="px-5 py-3.5 text-gray-600 dark:text-gray-400">
                #{{ ret.original_purchase }}
              </td>
              <td class="px-5 py-3.5 text-gray-700 dark:text-gray-300">{{ ret.supplier_name }}</td>
              <td class="px-5 py-3.5 text-gray-600 dark:text-gray-400">{{ formatDate(ret.return_date) }}</td>
              <td class="px-5 py-3.5 text-gray-600 dark:text-gray-400">{{ formatReason(ret.reason) }}</td>
              <td class="px-5 py-3.5 text-center">
                  <span :class="['text-xs font-semibold px-2 py-0.5 rounded-full', getStatusClass(ret.status || 'APPROVED')]">
                    {{ ret.status || 'APPROVED' }}
                  </span>
              </td>
              <td class="px-5 py-3.5 text-right font-bold text-gray-900 dark:text-white">
                Rs {{ formatCurrency(ret.total || '0') }}
              </td>
              <td class="px-5 py-3.5 text-right">
                <router-link :to="`/purchases/${ret.original_purchase}`" class="text-xs text-brand-600 dark:text-brand-400 hover:underline">
                  View Purchase
                </router-link>
              </td>
            </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ── SALE RETURNS tab ── -->
      <div v-if="activeTab === 'sale_returns'" class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Sale Returns (Credit Notes)</h2>
          <div class="text-sm text-gray-500 dark:text-gray-400">
            Returns are created from the Sale Detail page
          </div>
        </div>

        <div v-if="srLoading" class="flex items-center justify-center py-16">
          <svg class="animate-spin h-6 w-6 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
        </div>

        <div v-else-if="saleReturns.length === 0" class="text-center py-16 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl">
          <div class="w-16 h-16 bg-purple-50 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p class="font-semibold text-gray-700 dark:text-gray-300">No sale returns found</p>
          <p class="text-sm text-gray-500 mt-1">Go to a Sale detail page to create one</p>
          <router-link to="/sales" class="mt-3 inline-flex items-center gap-1.5 text-sm text-brand-600 dark:text-brand-400 hover:underline">
            View Sales →
          </router-link>
        </div>

        <div v-else class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Credit Note</th>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Sale</th>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Customer</th>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Date</th>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Reason</th>
              <th class="px-5 py-3.5 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
              <th class="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Total</th>
              <th class="px-5 py-3.5"></th>
            </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-700/50">
            <tr
              v-for="ret in saleReturns"
              :key="ret.id"
              class="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <td class="px-5 py-3.5 font-semibold text-gray-900 dark:text-white">
                {{ ret.credit_note_number || `CN-${ret.id}` }}
              </td>
              <td class="px-5 py-3.5 text-gray-600 dark:text-gray-400">#{{ ret.original_sale }}</td>
              <td class="px-5 py-3.5 text-gray-700 dark:text-gray-300">{{ ret.customer_name }}</td>
              <td class="px-5 py-3.5 text-gray-600 dark:text-gray-400">{{ formatDate(ret.return_date) }}</td>
              <td class="px-5 py-3.5 text-gray-600 dark:text-gray-400">{{ formatSaleReason(ret.reason) }}</td>
              <td class="px-5 py-3.5 text-center">
                  <span :class="['text-xs font-semibold px-2 py-0.5 rounded-full', getStatusClass(ret.status || 'APPROVED')]">
                    {{ ret.status || 'APPROVED' }}
                  </span>
              </td>
              <td class="px-5 py-3.5 text-right font-bold text-gray-900 dark:text-white">
                Rs {{ formatCurrency(ret.total || '0') }}
              </td>
              <td class="px-5 py-3.5 text-right">
                <router-link :to="`/sales/${ret.original_sale}`" class="text-xs text-brand-600 dark:text-brand-400 hover:underline">
                  View Sale
                </router-link>
              </td>
            </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ── STOCK ADJUSTMENTS tab ── -->
      <div v-if="activeTab === 'stock_adjustments'" class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Stock Adjustments</h2>
          <button
            @click="showAdjModal = true"
            class="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-yellow-600 hover:bg-yellow-700 rounded-lg transition-colors"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            New Adjustment
          </button>
        </div>

        <!-- Inventory selector for modal -->
        <div v-if="showAdjModal" class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-xl p-4">
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Inventory for Adjustment</label>
          <div class="flex gap-3">
            <input
              v-model.number="adjInventoryId"
              type="number"
              placeholder="Enter Inventory ID..."
              class="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-yellow-500"
            />
            <button
              v-if="adjInventoryId"
              @click="openAdjModal = true"
              class="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Continue
            </button>
            <button @click="showAdjModal = false; adjInventoryId = null" class="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              Cancel
            </button>
          </div>
        </div>

        <div v-if="adjLoading" class="flex items-center justify-center py-16">
          <svg class="animate-spin h-6 w-6 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
        </div>

        <div v-else-if="adjustments.length === 0" class="text-center py-16 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl">
          <div class="w-16 h-16 bg-yellow-50 dark:bg-yellow-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </div>
          <p class="font-semibold text-gray-700 dark:text-gray-300">No adjustments found</p>
          <p class="text-sm text-gray-500 mt-1">Click "New Adjustment" to correct inventory quantities</p>
        </div>

        <div v-else class="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Ref #</th>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Inventory</th>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Date</th>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Reason</th>
              <th class="px-5 py-3.5 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Type</th>
              <th class="px-5 py-3.5 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Items</th>
              <th class="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Notes</th>
            </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-700/50">
            <tr
              v-for="adj in adjustments"
              :key="adj.id"
              class="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <td class="px-5 py-3.5 font-semibold text-gray-900 dark:text-white">
                {{ adj.reference_number || `ADJ-${adj.id}` }}
              </td>
              <td class="px-5 py-3.5 text-gray-700 dark:text-gray-300">{{ adj.inventory_name || `#${adj.inventory}` }}</td>
              <td class="px-5 py-3.5 text-gray-600 dark:text-gray-400">{{ formatDate(adj.adjustment_date) }}</td>
              <td class="px-5 py-3.5 text-gray-600 dark:text-gray-400">{{ formatAdjReason(adj.reason) }}</td>
              <td class="px-5 py-3.5 text-center">
                  <span :class="[
                    'text-xs font-bold px-2 py-0.5 rounded-full',
                    adj.adjustment_type === 'INCREASE'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-400'
                      : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-400'
                  ]">
                    {{ adj.adjustment_type === 'INCREASE' ? '▲ INCREASE' : '▼ DECREASE' }}
                  </span>
              </td>
              <td class="px-5 py-3.5 text-center">
                  <span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 text-xs font-medium text-gray-600 dark:text-gray-400">
                    {{ adj.items?.length || 0 }}
                  </span>
              </td>
              <td class="px-5 py-3.5 text-gray-500 dark:text-gray-400 text-xs max-w-[200px] truncate">
                {{ adj.notes || '—' }}
              </td>
            </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Stock Adjustment Modal -->
    <StockAdjustmentModal
      v-if="openAdjModal && adjInventoryId"
      :inventory-id="adjInventoryId"
      @close="openAdjModal = false; showAdjModal = false; adjInventoryId = null"
      @saved="onAdjSaved"
    />
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import StockAdjustmentModal from '@/components/modals/StockAdjustmentModal.vue'
import {
  PurchaseReturnService,
  SaleReturnService,
  StockAdjustmentService,
} from '@/services/InventoryAdjustmentService.ts'
import type { PurchaseReturn, SaleReturn, StockAdjustment } from '@/services/InventoryAdjustmentService.ts'

const activeTab = ref<'purchase_returns' | 'sale_returns' | 'stock_adjustments'>('purchase_returns')

const prLoading = ref(true)
const srLoading = ref(true)
const adjLoading = ref(true)

const purchaseReturns = ref<PurchaseReturn[]>([])
const saleReturns = ref<SaleReturn[]>([])
const adjustments = ref<StockAdjustment[]>([])

const showAdjModal = ref(false)
const openAdjModal = ref(false)
const adjInventoryId = ref<number | null>(null)

const tabs = computed(() => [
  { key: 'purchase_returns', label: 'Purchase Returns', count: purchaseReturns.value.length },
  { key: 'sale_returns', label: 'Sale Returns', count: saleReturns.value.length },
  { key: 'stock_adjustments', label: 'Stock Adjustments', count: adjustments.value.length },
])

const loadPurchaseReturns = async () => {
  prLoading.value = true
  try {
    const res = await PurchaseReturnService.getAll({ page_size: 100 })
    purchaseReturns.value = res.results || (res as any)
  } catch {
    purchaseReturns.value = []
  } finally {
    prLoading.value = false
  }
}

const loadSaleReturns = async () => {
  srLoading.value = true
  try {
    const res = await SaleReturnService.getAll({ page_size: 100 })
    saleReturns.value = res.results || (res as any)
  } catch {
    saleReturns.value = []
  } finally {
    srLoading.value = false
  }
}

const loadAdjustments = async () => {
  adjLoading.value = true
  try {
    const res = await StockAdjustmentService.getAll({ page_size: 100 })
    adjustments.value = res.results || (res as any)
  } catch {
    adjustments.value = []
  } finally {
    adjLoading.value = false
  }
}

const onAdjSaved = () => {
  openAdjModal.value = false
  showAdjModal.value = false
  adjInventoryId.value = null
  loadAdjustments()
}

const formatDate = (d: string) =>
  d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '-'

const formatCurrency = (v: string | number) =>
  parseFloat(String(v)).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    APPROVED: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-400',
    PENDING: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-400',
    REJECTED: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-400',
  }
  return map[status] || map.PENDING
}

const formatReason = (r: string) => {
  const map: Record<string, string> = {
    DEFECTIVE: 'Defective', WRONG_ITEM: 'Wrong Item', EXCESS_STOCK: 'Excess Stock',
    QUALITY_ISSUE: 'Quality Issue', PRICE_DISPUTE: 'Price Dispute', OTHER: 'Other',
  }
  return map[r] || r
}

const formatSaleReason = (r: string) => {
  const map: Record<string, string> = {
    DEFECTIVE: 'Defective', WRONG_ITEM: 'Wrong Item', NOT_NEEDED: 'Not Needed',
    QUALITY_ISSUE: 'Quality Issue', OTHER: 'Other',
  }
  return map[r] || r
}

const formatAdjReason = (r: string) => {
  const map: Record<string, string> = {
    PURCHASE_CORRECTION: 'Purchase Correction', DAMAGE: 'Damage', THEFT: 'Theft',
    EXPIRY: 'Expiry', COUNT: 'Count Correction', OTHER: 'Other',
  }
  return map[r] || r
}

onMounted(() => {
  loadPurchaseReturns()
  loadSaleReturns()
  loadAdjustments()
})
</script>

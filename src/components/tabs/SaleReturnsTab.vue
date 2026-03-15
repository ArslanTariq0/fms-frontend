<template>
  <div class="space-y-4">
    <!-- Header Actions -->
    <div class="flex items-center justify-between">
      <div>
        <h3 class="text-base font-semibold text-gray-900 dark:text-white">Sale Returns (Credit Notes)</h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">All goods returned by customer for this sale</p>
      </div>
      <button
        @click="showCreateModal = true"
        class="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Accept Return
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center py-10">
      <svg class="animate-spin h-6 w-6 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
      </svg>
    </div>

    <!-- Empty State -->
    <div v-else-if="returns.length === 0" class="text-center py-12 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
      <div class="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
        <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <p class="text-sm font-medium text-gray-700 dark:text-gray-300">No returns yet</p>
      <p class="text-xs text-gray-500 mt-1">Click "Accept Return" to create a credit note</p>
    </div>

    <!-- Returns List -->
    <div v-else class="space-y-3">
      <div
        v-for="ret in returns"
        :key="ret.id"
        class="border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:border-purple-300 dark:hover:border-purple-600 transition-colors"
      >
        <!-- Header row -->
        <div class="flex items-start justify-between mb-3">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 bg-purple-100 dark:bg-purple-900/40 rounded-lg flex items-center justify-center">
              <svg class="w-4 h-4 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="font-semibold text-gray-900 dark:text-white text-sm">
                  {{ ret.credit_note_number || `Return #${ret.id}` }}
                </span>
                <span :class="['text-xs font-semibold px-2 py-0.5 rounded-full', getStatusClass(ret.status || 'APPROVED')]">
                  {{ ret.status || 'APPROVED' }}
                </span>
              </div>
              <div class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {{ formatDate(ret.return_date) }} · {{ formatReason(ret.reason) }}
              </div>
            </div>
          </div>
          <div class="text-right">
            <div class="text-base font-bold text-gray-900 dark:text-white">Rs {{ formatCurrency(ret.total || '0') }}</div>
            <div class="text-xs text-gray-500 dark:text-gray-400">Credit Total</div>
          </div>
        </div>

        <!-- Items -->
        <div class="bg-gray-50 dark:bg-gray-800/50 rounded-lg overflow-hidden">
          <table class="w-full text-xs">
            <thead>
            <tr class="border-b border-gray-200 dark:border-gray-700">
              <th class="px-3 py-2 text-left font-medium text-gray-500 dark:text-gray-400">Product</th>
              <th class="px-3 py-2 text-center font-medium text-gray-500 dark:text-gray-400">Qty</th>
              <th class="px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400">Price</th>
              <th class="px-3 py-2 text-right font-medium text-gray-500 dark:text-gray-400">Total</th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="item in ret.items" :key="item.id" class="border-b border-gray-100 dark:border-gray-700/50 last:border-0">
              <td class="px-3 py-2 text-gray-800 dark:text-gray-200">{{ item.sku ? `${item.product_name} (${item.sku})` : item.product_name }}</td>
              <td class="px-3 py-2 text-center text-gray-600 dark:text-gray-400">{{ item.quantity }}</td>
              <td class="px-3 py-2 text-right text-gray-600 dark:text-gray-400">Rs {{ item.price }}</td>
              <td class="px-3 py-2 text-right font-semibold text-gray-900 dark:text-white">
                Rs {{ (item.quantity * parseFloat(item.price)).toLocaleString('en-PK', { minimumFractionDigits: 2 }) }}
              </td>
            </tr>
            </tbody>
          </table>
        </div>

        <!-- Notes -->
        <p v-if="ret.notes" class="text-xs text-gray-500 dark:text-gray-400 mt-2 italic">{{ ret.notes }}</p>
      </div>
    </div>

    <!-- Modal -->
    <SaleReturnModal
      v-if="showCreateModal"
      :sale-id="saleId"
      :customer-id="customerId"
      :inventory-id="inventoryId"
      @close="showCreateModal = false"
      @saved="onSaved"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import SaleReturnModal from '@/components/modals/SaleReturnModal.vue'
import { SaleReturnService } from '@/services/InventoryAdjustmentService'
import type { SaleReturn } from '@/services/InventoryAdjustmentService'

const props = defineProps<{
  saleId: number
  customerId: number
  inventoryId: number
}>()

const showCreateModal = ref(false)
const loading = ref(true)
const returns = ref<SaleReturn[]>([])

const load = async () => {
  loading.value = true
  try {
    returns.value = await SaleReturnService.getBySale(props.saleId)
  } catch {
    returns.value = []
  } finally {
    loading.value = false
  }
}

const onSaved = () => {
  showCreateModal.value = false
  load()
}

const formatDate = (d: string) => {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const formatCurrency = (v: string | number) => {
  return parseFloat(String(v)).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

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
    DEFECTIVE: 'Defective',
    WRONG_ITEM: 'Wrong Item',
    NOT_NEEDED: 'Not Needed',
    QUALITY_ISSUE: 'Quality Issue',
    OTHER: 'Other',
  }
  return map[r] || r
}

onMounted(load)
</script>

<template>
  <div class="fixed inset-0 z-99999 flex items-center justify-center p-4">
    <!-- Backdrop -->
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="$emit('close')" />

    <!-- Modal -->
    <div class="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
      <!-- Header -->
      <div class="flex items-center justify-between px-6 py-5 border-b border-gray-200 dark:border-gray-700">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/40 rounded-xl flex items-center justify-center">
            <svg class="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </div>
          <div>
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">Stock Adjustment</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400">Correct inventory quantities</p>
          </div>
        </div>
        <button
          @click="$emit('close')"
          class="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Body -->
      <div class="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        <!-- Type Selector -->
        <div class="grid grid-cols-2 gap-3">
          <button
            @click="form.adjustment_type = 'INCREASE'"
            :class="[
              'flex items-center gap-3 p-4 rounded-xl border-2 transition-all',
              form.adjustment_type === 'INCREASE'
                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-green-300'
            ]"
          >
            <div :class="['w-8 h-8 rounded-lg flex items-center justify-center', form.adjustment_type === 'INCREASE' ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-700']">
              <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div class="text-left">
              <div :class="['font-semibold text-sm', form.adjustment_type === 'INCREASE' ? 'text-green-700 dark:text-green-400' : 'text-gray-700 dark:text-gray-300']">INCREASE</div>
              <div class="text-xs text-gray-500">Add stock to inventory</div>
            </div>
          </button>
          <button
            @click="form.adjustment_type = 'DECREASE'"
            :class="[
              'flex items-center gap-3 p-4 rounded-xl border-2 transition-all',
              form.adjustment_type === 'DECREASE'
                ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-red-300'
            ]"
          >
            <div :class="['w-8 h-8 rounded-lg flex items-center justify-center', form.adjustment_type === 'DECREASE' ? 'bg-red-500' : 'bg-gray-200 dark:bg-gray-700']">
              <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
              </svg>
            </div>
            <div class="text-left">
              <div :class="['font-semibold text-sm', form.adjustment_type === 'DECREASE' ? 'text-red-700 dark:text-red-400' : 'text-gray-700 dark:text-gray-300']">DECREASE</div>
              <div class="text-xs text-gray-500">Remove stock from inventory</div>
            </div>
          </button>
        </div>

        <!-- Form Fields -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Adjustment Date *</label>
            <input
              v-model="form.adjustment_date"
              type="date"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Reason *</label>
            <select
              v-model="form.reason"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            >
              <option value="">Select reason...</option>
              <option value="PURCHASE_CORRECTION">Purchase Correction</option>
              <option value="DAMAGE">Damage</option>
              <option value="THEFT">Theft / Shrinkage</option>
              <option value="EXPIRY">Expiry</option>
              <option value="COUNT">Physical Count Correction</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Reference # (optional)</label>
            <input
              v-model="form.reference_number"
              type="text"
              placeholder="ADJ-2024-001"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            />
          </div>
          <div class="col-span-1">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Notes</label>
            <input
              v-model="form.notes"
              type="text"
              placeholder="Brief explanation..."
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            />
          </div>
        </div>

        <!-- Items Section -->
        <div>
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-semibold text-gray-700 dark:text-gray-300">Adjustment Items</h3>
            <button
              @click="addItem"
              class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-yellow-700 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition-colors"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Add Item
            </button>
          </div>

          <div class="space-y-3">
            <div
              v-for="(item, index) in form.items"
              :key="index"
              class="border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-3"
            >
              <div class="flex items-center justify-between">
                <span class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Item {{ index + 1 }}</span>
                <button
                  v-if="form.items.length > 1"
                  @click="removeItem(index)"
                  class="w-6 h-6 rounded-md flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div class="grid grid-cols-4 gap-3">
                <div class="col-span-2">
                  <label class="block text-xs text-gray-500 dark:text-gray-400 mb-1">Product ID *</label>
                  <input
                    v-model.number="item.product"
                    type="number"
                    placeholder="Product ID"
                    class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
                <div>
                  <label class="block text-xs text-gray-500 dark:text-gray-400 mb-1">Unit Price *</label>
                  <input
                    v-model="item.unit_price"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
                <div>
                  <!-- availability check button -->
                  <label class="block text-xs text-gray-500 dark:text-gray-400 mb-1">Action</label>
                  <button
                    v-if="item.product && inventoryId"
                    @click="checkAvailability(item, index)"
                    :disabled="availabilityLoading[index]"
                    class="w-full px-2 py-2 text-xs font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
                  >
                    {{ availabilityLoading[index] ? 'Checking...' : 'Check Stock' }}
                  </button>
                </div>
              </div>

              <!-- Availability Result -->
              <div
                v-if="availabilityData[index]"
                class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 text-xs"
              >
                <div class="font-semibold text-blue-700 dark:text-blue-400 mb-1">{{ availabilityData[index]!.product_name }}</div>
                <div class="grid grid-cols-3 gap-2 text-gray-600 dark:text-gray-400">
                  <span>System Qty: <strong>{{ availabilityData[index]!.system_quantity }}</strong></span>
                  <span>Available: <strong class="text-green-600">{{ availabilityData[index]!.available_stock }}</strong></span>
                  <span>Sold: <strong class="text-red-500">{{ availabilityData[index]!.total_sold }}</strong></span>
                </div>
                <!-- Auto-fill system qty -->
                <button
                  @click="autofillSystemQty(item, index)"
                  class="mt-2 text-blue-600 dark:text-blue-400 underline text-xs"
                >
                  Auto-fill system quantity
                </button>
              </div>

              <!-- Qty inputs -->
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs text-gray-500 dark:text-gray-400 mb-1">System Quantity *</label>
                  <input
                    v-model.number="item.system_quantity"
                    type="number"
                    min="0"
                    placeholder="What system shows"
                    class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
                <div>
                  <label class="block text-xs text-gray-500 dark:text-gray-400 mb-1">Actual Quantity *</label>
                  <input
                    v-model.number="item.actual_quantity"
                    type="number"
                    min="0"
                    placeholder="What it should be"
                    class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
              </div>

              <!-- Difference badge -->
              <div v-if="item.system_quantity !== undefined && item.actual_quantity !== undefined && item.system_quantity !== null && item.actual_quantity !== null" class="flex items-center gap-2">
                <span class="text-xs text-gray-500 dark:text-gray-400">Difference:</span>
                <span :class="[
                  'text-xs font-bold px-2 py-0.5 rounded-full',
                  item.actual_quantity - item.system_quantity > 0
                    ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-400'
                    : item.actual_quantity - item.system_quantity < 0
                    ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-400'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                ]">
                  {{ item.actual_quantity - item.system_quantity > 0 ? '+' : '' }}{{ item.actual_quantity - item.system_quantity }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Error -->
        <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 text-sm text-red-700 dark:text-red-400 whitespace-pre-line">
          {{ errorMessage }}
        </div>
      </div>

      <!-- Footer -->
      <div class="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-end gap-3">
        <button
          @click="$emit('close')"
          class="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          Cancel
        </button>
        <button
          @click="handleSubmit"
          :disabled="saving || !canSubmit"
          :class="[
            'px-5 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2',
            form.adjustment_type === 'INCREASE' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
          ]"
        >
          <svg v-if="saving" class="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
          {{ saving ? 'Saving...' : `Save ${form.adjustment_type} Adjustment` }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { StockAdjustmentService } from '@/services/InventoryAdjustmentService'
import type { StockAvailability } from '@/services/InventoryAdjustmentService'
import { useToast } from '@/composables/useToast'

const props = defineProps<{
  inventoryId: number
  referencePurchaseId?: number | null
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const toast = useToast()
const saving = ref(false)
const errorMessage = ref('')
const availabilityLoading = reactive<Record<number, boolean>>({})
const availabilityData = reactive<Record<number, StockAvailability | null>>({})

interface AdjItem {
  product: number | null
  system_quantity: number | null
  actual_quantity: number | null
  unit_price: string
}

const form = ref({
  adjustment_type: 'DECREASE' as 'INCREASE' | 'DECREASE',
  adjustment_date: new Date().toISOString().split('T')[0],
  reason: '' as string,
  notes: '',
  reference_number: '',
  items: [
    { product: null, system_quantity: null, actual_quantity: null, unit_price: '' },
  ] as AdjItem[],
})

const canSubmit = computed(() => {
  return (
    form.value.adjustment_date &&
    form.value.reason &&
    form.value.items.every(i => i.product && i.system_quantity !== null && i.actual_quantity !== null && i.unit_price)
  )
})

const addItem = () => {
  form.value.items.push({ product: null, system_quantity: null, actual_quantity: null, unit_price: '' })
}

const removeItem = (index: number) => {
  form.value.items.splice(index, 1)
}

const checkAvailability = async (item: AdjItem, index: number) => {
  if (!item.product || !props.inventoryId) return
  availabilityLoading[index] = true
  try {
    const data = await StockAdjustmentService.checkAvailability(item.product, props.inventoryId)
    availabilityData[index] = data
  } catch {
    toast.error('Failed to check stock availability')
  } finally {
    availabilityLoading[index] = false
  }
}

const autofillSystemQty = (item: AdjItem, index: number) => {
  const data = availabilityData[index]
  if (data) {
    item.system_quantity = data.system_quantity
  }
}

const handleSubmit = async () => {
  errorMessage.value = ''
  saving.value = true
  try {
    await StockAdjustmentService.create({
      inventory: props.inventoryId,
      reference_purchase: props.referencePurchaseId ?? null,
      adjustment_date: form.value.adjustment_date,
      adjustment_type: form.value.adjustment_type,
      reason: form.value.reason as any,
      notes: form.value.notes || undefined,
      reference_number: form.value.reference_number || undefined,
      items: form.value.items.map(i => ({
        product: i.product!,
        system_quantity: i.system_quantity!,
        actual_quantity: i.actual_quantity!,
        unit_price: i.unit_price,
      })),
    })
    toast.success('Stock adjustment saved successfully!')
    emit('saved')
  } catch (err: any) {
    const data = err?.response?.data
    if (Array.isArray(data?.items)) {
      errorMessage.value = data.items.join('\n')
    } else if (data?.detail) {
      errorMessage.value = data.detail
    } else if (typeof data === 'object') {
      errorMessage.value = Object.values(data).flat().join('\n')
    } else {
      errorMessage.value = 'Failed to save adjustment.'
    }
    toast.error('Failed to save stock adjustment')
  } finally {
    saving.value = false
  }
}
</script>

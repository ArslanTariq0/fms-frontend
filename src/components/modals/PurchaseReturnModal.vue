<template>
  <div class="fixed inset-0 z-99999 flex items-center justify-center p-4">
    <!-- Backdrop -->
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="$emit('close')" />

    <!-- Modal -->
    <div
      class="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col"
    >
      <!-- Header -->
      <div
        class="flex items-center justify-between px-6 py-5 border-b border-gray-200 dark:border-gray-700"
      >
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 bg-orange-100 dark:bg-orange-900/40 rounded-xl flex items-center justify-center"
          >
            <svg class="w-5 h-5 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          </div>
          <div>
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">Purchase Return (Debit Note)</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400">Return unsold goods to supplier</p>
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
        <!-- Preview Loading -->
        <div v-if="previewLoading" class="flex items-center justify-center py-12">
          <div class="flex items-center gap-3 text-gray-500">
            <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 5.373 0 12 0v4a8 8 0 00-8 8h4z"></path>
            </svg>
            <span class="text-sm">Loading returnable items...</span>
          </div>
        </div>

        <!-- No returnable items -->
        <div
          v-else-if="preview && preview.items.every(i => i.max_returnable === 0)"
          class="text-center py-10"
        >
          <div class="w-14 h-14 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg class="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
            </svg>
          </div>
          <p class="font-medium text-gray-700 dark:text-gray-300">No items available to return</p>
          <p class="text-sm text-gray-500 mt-1">All purchased items have already been sold or returned.</p>
        </div>

        <template v-else-if="preview">
          <!-- Purchase Info Banner -->
          <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
            <div class="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span class="text-blue-600 dark:text-blue-400 font-medium">Supplier:</span>
                <span class="ml-1 text-gray-800 dark:text-gray-200">{{ preview.supplier }}</span>
              </div>
              <div>
                <span class="text-blue-600 dark:text-blue-400 font-medium">Purchase Date:</span>
                <span class="ml-1 text-gray-800 dark:text-gray-200">{{ formatDate(preview.purchase_date) }}</span>
              </div>
              <div>
                <span class="text-blue-600 dark:text-blue-400 font-medium">Purchase ID:</span>
                <span class="ml-1 text-gray-800 dark:text-gray-200">#{{ preview.purchase_id }}</span>
              </div>
            </div>
          </div>

          <!-- Form Fields -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Return Date *</label>
              <input
                v-model="form.return_date"
                type="date"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Debit Note # (optional)</label>
              <input
                v-model="form.debit_note_number"
                type="text"
                placeholder="DN-2024-001"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Reason *</label>
              <select
                v-model="form.reason"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">Select reason...</option>
                <option value="DEFECTIVE">Defective</option>
                <option value="WRONG_ITEM">Wrong Item</option>
                <option value="EXCESS_STOCK">Excess Stock</option>
                <option value="QUALITY_ISSUE">Quality Issue</option>
                <option value="PRICE_DISPUTE">Price Dispute</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Status</label>
              <select
                v-model="form.status"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="APPROVED">Approved</option>
                <option value="PENDING">Pending</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Notes</label>
              <textarea
                v-model="form.notes"
                rows="2"
                placeholder="Additional notes about this return..."
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              />
            </div>
          </div>

          <!-- Items Table -->
          <div>
            <h3 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Select Items to Return
            </h3>
            <div class="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
              <table class="w-full text-sm">
                <thead class="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Product</th>
                  <th class="px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Orig.</th>
                  <th class="px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Sold</th>
                  <th class="px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Max Return</th>
                  <th class="px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Qty</th>
                  <th class="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Price</th>
                </tr>
                </thead>
                <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <tr
                  v-for="item in preview.items"
                  :key="item.product_id"
                  :class="item.max_returnable === 0 ? 'opacity-40' : ''"
                >
                  <td class="px-4 py-3 text-gray-900 dark:text-white font-medium">{{ item.product_name }}</td>
                  <td class="px-4 py-3 text-center text-gray-600 dark:text-gray-400">{{ item.original_quantity }}</td>
                  <td class="px-4 py-3 text-center text-gray-600 dark:text-gray-400">{{ item.sold_quantity }}</td>
                  <td class="px-4 py-3 text-center">
                      <span
                        :class="item.max_returnable > 0 ? 'text-green-600 dark:text-green-400 font-semibold' : 'text-gray-400'"
                      >{{ item.max_returnable }}</span>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <input
                      v-if="item.max_returnable > 0"
                      v-model.number="getFormItem(item.product_id).quantity"
                      type="number"
                      min="0"
                      :max="item.max_returnable"
                      class="w-20 text-center px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500"
                    />
                    <span v-else class="text-gray-400">—</span>
                  </td>
                  <td class="px-4 py-3 text-right text-gray-600 dark:text-gray-400">
                    Rs {{ item.unit_price }}
                  </td>
                </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Total -->
          <div class="flex justify-end">
            <div class="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl px-6 py-3 text-right">
              <span class="text-sm text-orange-600 dark:text-orange-400 font-medium">Return Total:</span>
              <span class="ml-3 text-lg font-bold text-gray-900 dark:text-white">Rs {{ returnTotal }}</span>
            </div>
          </div>

          <!-- Error -->
          <div v-if="errorMessage" class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 text-sm text-red-700 dark:text-red-400">
            {{ errorMessage }}
          </div>
        </template>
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
          class="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
        >
          <svg v-if="saving" class="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
          {{ saving ? 'Creating...' : 'Create Debit Note' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { PurchaseReturnService } from '@/services/InventoryAdjustmentService'
import type { PurchaseReturnPreview, PurchaseReturnPreviewItem } from '@/services/InventoryAdjustmentService'
import { useToast } from '@/composables/useToast'

const props = defineProps<{
  purchaseId: number
  supplierId: number
  inventoryId: number
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const toast = useToast()
const previewLoading = ref(true)
const saving = ref(false)
const errorMessage = ref('')
const preview = ref<PurchaseReturnPreview | null>(null)

interface FormItem {
  product: number
  quantity: number
  price: string
}

const formItems = ref<Record<number, FormItem>>({})

const form = ref({
  return_date: new Date().toISOString().split('T')[0],
  reason: '' as string,
  notes: '',
  status: 'APPROVED' as string,
  debit_note_number: '',
})

const getFormItem = (productId: number): FormItem => {
  if (!formItems.value[productId]) {
    const previewItem = preview.value?.items.find(i => i.product_id === productId)
    formItems.value[productId] = {
      product: productId,
      quantity: 0,
      price: previewItem?.unit_price || '0',
    }
  }
  return formItems.value[productId]
}

const returnTotal = computed(() => {
  if (!preview.value) return '0.00'
  let total = 0
  preview.value.items.forEach(item => {
    const fi = formItems.value[item.product_id]
    if (fi && fi.quantity > 0) {
      total += fi.quantity * parseFloat(item.unit_price)
    }
  })
  return total.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
})

const selectedItems = computed(() => {
  return Object.values(formItems.value).filter(i => i.quantity > 0)
})

const canSubmit = computed(() => {
  return (
    form.value.return_date &&
    form.value.reason &&
    selectedItems.value.length > 0 &&
    !previewLoading.value
  )
})

const formatDate = (d: string) => {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const handleSubmit = async () => {
  errorMessage.value = ''

  // Validate quantities
  for (const item of preview.value?.items || []) {
    const fi = formItems.value[item.product_id]
    if (fi && fi.quantity > item.max_returnable) {
      errorMessage.value = `"${item.product_name}": Max returnable is ${item.max_returnable}`
      return
    }
  }

  saving.value = true
  try {
    await PurchaseReturnService.create({
      original_purchase: props.purchaseId,
      supplier: props.supplierId,
      inventory: props.inventoryId,
      return_date: form.value.return_date,
      reason: form.value.reason as any,
      notes: form.value.notes,
      status: form.value.status as any,
      debit_note_number: form.value.debit_note_number || undefined,
      items: selectedItems.value.map(i => ({
        product: i.product,
        quantity: i.quantity,
        price: i.price,
      })),
    })
    toast.success('Debit note created successfully!')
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
      errorMessage.value = 'Failed to create return. Please try again.'
    }
    toast.error('Failed to create purchase return')
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  try {
    preview.value = await PurchaseReturnService.getPreview(props.purchaseId)
    // Initialize form items
    preview.value.items.forEach(item => {
      formItems.value[item.product_id] = {
        product: item.product_id,
        quantity: 0,
        price: item.unit_price,
      }
    })
  } catch (err) {
    toast.error('Failed to load returnable items')
  } finally {
    previewLoading.value = false
  }
})
</script>

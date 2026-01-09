<template>
  <div class="fixed inset-0 z-50 overflow-y-auto">
    <!-- Backdrop -->
    <div
      class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity"
      @click="$emit('close')"
    ></div>

    <!-- Modal container -->
    <div class="flex min-h-full items-center justify-center p-4 sm:p-6" id="container">
      <div class="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[95vh] overflow-y-auto">
        <!-- Header -->
        <div class="sticky top-0 z-10 bg-white dark:bg-gray-800 px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-200 dark:border-gray-700 rounded-t-lg">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
              {{ isEdit ? 'Edit Ledger Entry' : 'Add Ledger Entry' }}
            </h3>
            <button
              @click="$emit('close')"
              class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              :disabled="form.processing"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="p-4 sm:p-6 space-y-6">
          <!-- Product -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Product *
            </label>
            <select v-model="form.product_id" :disabled="form.processing" :class="inputClasses('product_id')">
              <option value="">Select Product</option>
              <option v-for="product in products" :key="product.id" :value="product.id">{{ product.name }}</option>
            </select>
            <p v-if="form.hasError('product_id')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('product_id') }}
            </p>
          </div>

          <!-- Transaction Type -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Transaction Type *
            </label>
            <select v-model="form.transaction_type" :disabled="form.processing" :class="inputClasses('transaction_type')">
              <option value="">Select Type</option>
              <option value="purchase">Purchase (+)</option>
              <option value="sale">Sale (-)</option>
              <option value="adjustment">Adjustment (+/-)</option>
            </select>
            <p v-if="form.hasError('transaction_type')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('transaction_type') }}
            </p>
          </div>

          <!-- Quantity -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Quantity *
            </label>
            <input type="number" v-model.number="form.quantity" :disabled="form.processing" :class="inputClasses('quantity')" />
            <p v-if="form.hasError('quantity')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('quantity') }}
            </p>
          </div>

          <!-- Transaction Date -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Transaction Date *
            </label>
            <input type="date" v-model="form.transaction_date" :disabled="form.processing" :class="inputClasses('transaction_date')" />
            <p v-if="form.hasError('transaction_date')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('transaction_date') }}
            </p>
          </div>

          <!-- Remarks -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Remarks
            </label>
            <textarea v-model="form.remarks" :disabled="form.processing" :class="inputClasses('remarks')" rows="2"></textarea>
          </div>

          <!-- Current Stock (readonly) -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Current Stock
            </label>
            <input type="number" :value="currentStock" disabled class="w-full px-3 py-2 text-sm border rounded-md bg-gray-100 dark:bg-gray-700 dark:text-white" />
          </div>

          <!-- Actions -->
          <div class="flex flex-col-reverse sm:flex-row sm:justify-between pt-5 border-t border-gray-200 dark:border-gray-700 mt-6 gap-3">
            <div class="flex gap-2 sm:gap-3">
              <button type="button" @click="$emit('close')" :disabled="form.processing" class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                Cancel
              </button>
            </div>
            <div class="flex">
              <button type="submit" :disabled="form.processing" class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center">
                {{ form.processing ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update Entry' : 'Add Entry') }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, watch } from 'vue'
import Form from '@/utils/form'
import { useToast } from '@/composables/useToast'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'
import type { InventoryLedger, Product } from '@/types/api'

const toast = useToast()

interface Props {
  ledger?: InventoryLedger | null
  isEdit?: boolean
  products: Product[]
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
  save: [data: InventoryLedger]
}>()

const form = reactive(
  new Form(
    {
      product_id: '',
      transaction_type: '',
      quantity: 0,
      transaction_date: '',
      remarks: '',
    },
    { resetOnSuccess: false }
  )
)

const isEdit = computed(() => props.isEdit || !!props.ledger)

const inputClasses = (fieldName: string) => [
  'w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
  form.hasError(fieldName)
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10 dark:border-red-600'
    : 'border-gray-300 focus:border-blue-300 focus:ring-blue-500/10 dark:border-gray-600',
]

const currentStock = computed(() => {
  const productId = form.product_id
  // For demo purposes, you can calculate based on props or dummy data
  return props.products.find(p => p.id === productId)?.stock || 0
})

watch(
  () => props.ledger,
  (ledger) => {
    if (ledger) {
      form.populate({
        product_id: ledger.product_id,
        transaction_type: ledger.transaction_type,
        quantity: ledger.quantity,
        transaction_date: ledger.transaction_date,
        remarks: ledger.remarks,
      })
    } else {
      form.reset()
    }
  },
  { immediate: true }
)

const handleSubmit = async () => {
  try {
    form.errors.clear()
    form.processing = true

    const payload = {
      product_id: form.product_id,
      transaction_type: form.transaction_type,
      quantity: form.quantity,
      transaction_date: form.transaction_date,
      remarks: form.remarks,
    }

    let result: InventoryLedger

    if (isEdit.value && props.ledger) {
      result = await InventoryLedgerService.update(props.ledger.id, payload)
    } else {
      result = await InventoryLedgerService.create(payload)
    }

    emit('save', result)
    emit('close')
  } catch (error: any) {
    if (error.response?.data) form.errors.record(error.response.data)
    toast.error('Failed to save ledger entry.')
  } finally {
    form.processing = false
  }
}
</script>

<style>
@media (min-width: 1024px) {
  #container {
    position: relative;
    right: -112px;
  }
}
</style>

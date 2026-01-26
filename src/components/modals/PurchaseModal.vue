<template>
  <div class="fixed inset-0 z-50 overflow-y-auto">
    <!-- Backdrop -->
    <div
      class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity"
      @click="$emit('close')"
    ></div>

    <!-- Modal container -->
    <div class="flex min-h-full items-center justify-center p-4 sm:p-6" id="container">
      <div
        class="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[95vh] overflow-y-auto"
      >
        <!-- Header -->
        <div
          class="sticky top-0 z-10 bg-white dark:bg-gray-800 px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-200 dark:border-gray-700 rounded-t-lg"
        >
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
              {{ isEdit ? 'Edit Purchase' : 'Create Purchase' }}
            </h3>
            <button
              @click="$emit('close')"
              class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              :disabled="form.processing"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="p-4 sm:p-6 space-y-6">
          <!-- Supplier -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Supplier *
            </label>
            <select
              v-model="form.data.supplier_id"
              :disabled="form.processing || loadingSuppliers"
              :class="inputClasses('supplier_id')"
            >
              <option value="">Select Supplier</option>
              <option v-for="supplier in suppliers" :key="supplier.id" :value="supplier.id">
                {{ supplier.name }}
              </option>
            </select>
            <p v-if="form.hasError('supplier_id')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('supplier_id') }}
            </p>
          </div>

          <!-- Inventory -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Inventory *
            </label>
            <select
              v-model="form.data.inventory_id"
              :disabled="form.processing || loadingInventories"
              :class="inputClasses('inventory_id')"
            >
              <option value="">Select Inventory</option>
              <option v-for="inv in inventories" :key="inv.id" :value="inv.id">
                {{ inv.inventory_name }}
              </option>
            </select>
            <p v-if="form.hasError('inventory_id')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('inventory_id') }}
            </p>
          </div>

          <!-- Purchase Date -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Purchase Date *
            </label>
            <input
              v-model="form.data.purchase_date"
              type="date"
              :disabled="form.processing"
              :class="inputClasses('purchase_date')"
            />
            <p v-if="form.hasError('purchase_date')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('purchase_date') }}
            </p>
          </div>

          <!-- Products Section -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Products *
              </label>
              <button
                type="button"
                @click="addProduct"
                :disabled="form.processing"
                class="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              >
                + Add Product
              </button>
            </div>

            <!-- Product Items -->
            <div class="space-y-3">
              <div
                v-for="(item, index) in form.data.items"
                :key="index"
                class="grid grid-cols-12 gap-3 items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md"
              >
                <!-- Product Name -->
                <div class="col-span-5">
                  <input
                    v-model="item.product_name"
                    type="text"
                    placeholder="Product name"
                    :disabled="form.processing"
                    :class="productInputClasses()"
                  />
                </div>

                <!-- Quantity -->
                <div class="col-span-3">
                  <input
                    v-model.number="item.quantity"
                    type="number"
                    min="1"
                    placeholder="Qty"
                    :disabled="form.processing"
                    :class="productInputClasses()"
                  />
                </div>

                <!-- Price -->
                <div class="col-span-3">
                  <div class="relative">
                    <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400">Rs</span>
                    <input
                      v-model.number="item.purchase_price"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      :disabled="form.processing"
                      class="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    />
                  </div>
                </div>

                <!-- Remove Button -->
                <div class="col-span-1">
                  <button
                    type="button"
                    @click="removeProduct(index)"
                    :disabled="form.processing || form.data.items.length === 1"
                    class="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Items Error Message -->
            <p v-if="form.hasError('items')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('items') }}
            </p>

            <!-- Discount -->
            <div class="mt-4">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Discount
              </label>
              <input
                v-model.number="form.data.discount"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                :disabled="form.processing"
                :class="inputClasses('discount')"
              />
              <p v-if="form.hasError('discount')" class="mt-1 text-xs text-red-600 dark:text-red-400">
                {{ form.getError('discount') }}
              </p>
            </div>

            <!-- Payment Method -->
            <div class="mt-4">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Payment Method *
              </label>
              <select
                v-model="form.data.payment_method"
                :disabled="form.processing"
                :class="inputClasses('payment_method')"
              >
                <option value="">Select Method</option>
                <option value="CASH">CASH</option>
                <option value="CARD">CARD</option>
                <option value="ONLINE">ONLINE</option>
              </select>
            </div>

            <!-- Payment Status -->
            <div class="mt-4">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Payment Status *
              </label>
              <select
                v-model="form.data.payment_status"
                :disabled="form.processing"
                :class="inputClasses('payment_status')"
              >
                <option value="">Select Status</option>
                <option value="FULL">FULL</option>
                <option value="PARTIAL">PARTIAL</option>
                <option value="PENDING">PENDING</option>
              </select>
            </div>

            <!-- Total Calculation -->
            <div class="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Subtotal:</span>
                <span class="text-lg font-semibold text-gray-900 dark:text-white">
                  Rs{{ subtotal.toFixed(2) }}
                </span>
              </div>
              <div class="flex justify-between items-center mt-1">
                <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Total (after discount):</span>
                <span class="text-lg font-semibold text-gray-900 dark:text-white">
                  Rs{{ totalAmount.toFixed(2) }}
                </span>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex flex-col-reverse sm:flex-row sm:justify-between pt-5 border-t border-gray-200 dark:border-gray-700 mt-6 gap-3">
            <div class="flex gap-2 sm:gap-3">
              <button
                type="button"
                @click="$emit('close')"
                :disabled="form.processing"
                class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Cancel
              </button>
            </div>

            <div class="flex">
              <button
                type="submit"
                :disabled="form.processing || !isFormValid"
                class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                <svg v-if="form.processing" class="w-4 h-4 mr-2 animate-spin" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                {{ getButtonText() }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue'
import type { Supplier, Inventory, PurchaseItem, Purchase } from '@/types/api'
import Form from '@/utils/form'
import { useToast } from '@/composables/useToast'
import { SupplierService } from '@/services/SupplierManagmentService'
import { PurchaseService } from '@/services/PurchaseService'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'

const toast = useToast()

interface Props {
  purchase?: Purchase | null
  isEdit?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
  save: [data: Purchase]
}>()

// Suppliers list
const suppliers = ref<Supplier[]>([])
const loadingSuppliers = ref(false)

// Inventories list
const inventories = ref<Inventory[]>([])
const loadingInventories = ref(false)

// Form initialization with all required fields
const form = new Form(
  {
    supplier_id: null as number | null,
    inventory_id: null as number | null,
    purchase_date: '',
    discount: 0,
    payment_method: '',
    payment_status: '',
    items: [{ product_name: '', quantity: 1, purchase_price: 0 }] as PurchaseItem[],
  },
  {
    resetOnSuccess: false,
    onSuccess: handleFormSuccess,
    onFail: handleFormError,
  }
)

const isEdit = computed(() => props.isEdit || !!props.purchase)

// Fetch suppliers
const fetchSuppliers = async () => {
  loadingSuppliers.value = true
  try {
    suppliers.value = await SupplierService.getAll()
  } catch (error) {
    toast.error('Failed to load suppliers')
  } finally {
    loadingSuppliers.value = false
  }
}

// Fetch inventories
const fetchInventories = async () => {
  loadingInventories.value = true
  try {
    inventories.value = await InventoryLedgerService.getAll()
  } catch {
    toast.error('Failed to load inventories')
  } finally {
    loadingInventories.value = false
  }
}

// Form validation
const isFormValid = computed(() => {
  return form.data.supplier_id &&
         form.data.inventory_id &&
         form.data.purchase_date &&
         form.data.payment_method &&
         form.data.payment_status &&
         form.data.items.length > 0 &&
         form.data.items.every(item => 
           item.product_name.trim() && 
           item.quantity > 0 && 
           item.purchase_price >= 0
         )
})

// Input classes helper
const inputClasses = (fieldName: string) => [
  'w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
  form.hasError(fieldName)
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10 dark:border-red-600'
    : 'border-gray-300 focus:border-blue-300 focus:ring-blue-500/10 dark:border-gray-600',
]

const productInputClasses = () => [
  'w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
]

const getButtonText = (): string => {
  if (form.processing) return isEdit.value ? 'Updating...' : 'Creating...'
  return isEdit.value ? 'Update Purchase' : 'Create Purchase'
}

// Computed subtotal and total
const subtotal = computed(() => {
  return form.data.items.reduce((total, item) => 
    total + (item.quantity * (item.purchase_price || 0)), 0)
})

const totalAmount = computed(() => subtotal.value - (Number(form.data.discount) || 0))

// Product management
const addProduct = () => {
  form.data.items.push({ product_name: '', quantity: 1, purchase_price: 0 })
}

const removeProduct = (index: number) => {
  if (form.data.items.length > 1) {
    form.data.items.splice(index, 1)
  }
}

// Watch for edit / populate form
watch(
  () => props.purchase,
  (purchase) => {
    if (purchase) {
      form.populate({
        supplier_id: purchase.supplier_id,
        inventory_id: purchase.inventory_id,
        purchase_date: purchase.purchase_date,
        discount: purchase.discount || 0,
        payment_method: purchase.payment_method,
        payment_status: purchase.payment_status,
        items: purchase.items?.map(i => ({
          product_name: i.product_name,
          quantity: i.quantity,
          purchase_price: i.purchase_price,
        })) || [{ product_name: '', quantity: 1, purchase_price: 0 }]
      })
    } else {
      form.reset()
      form.data.items = [{ product_name: '', quantity: 1, purchase_price: 0 }]
    }
  },
  { immediate: true }
)

// Handle form submission
const handleSubmit = async (): Promise<void> => {
  try {
    form.errors.clear()
    form.processing = true

    // Validate items
    const invalidItems = form.data.items.filter(item => 
      !item.product_name.trim() || 
      item.quantity <= 0 || 
      item.purchase_price < 0
    )

    if (invalidItems.length > 0) {
      form.errors.record({ items: 'Please fill all product fields with valid values' })
      return
    }

    // Prepare payload
    const payload = {
      supplier_id: form.data.supplier_id,
      inventory_id: form.data.inventory_id,
      purchase_date: form.data.purchase_date,
      items: form.data.items,
      discount: form.data.discount,
      payment_method: form.data.payment_method,
      payment_status: form.data.payment_status,
      subtotal: subtotal.value,
      total: totalAmount.value,
    }

    let result: Purchase

    if (isEdit.value) {
      if (!props.purchase) {
        toast.error('No purchase selected for editing.')
        return
      }
      result = await PurchaseService.update(props.purchase.id, payload)
    } else {
      result = await PurchaseService.create(payload)
    }

    handleFormSuccess(result)
  } catch (error: any) {
    if (error.response?.data) {
      form.errors.record(error.response.data)
    }
    handleFormError(error)
  } finally {
    form.processing = false
  }
}

function handleFormSuccess(data: Purchase) {
  emit('save', data)
  emit('close')
  toast.success(isEdit.value ? 'Purchase updated successfully!' : 'Purchase created successfully!')
}

function handleFormError(error: any) {
  toast.error('Failed to save purchase. Please try again.')
}

// Fetch data on mount
onMounted(async () => {
  await fetchSuppliers()
  await fetchInventories()
})
</script>

<style>
@media (min-width: 1024px) {
  #container {
    position: relative;
    right: -112px;
  }
}
</style>
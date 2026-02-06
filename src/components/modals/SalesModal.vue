<template>
  <div class="fixed inset-0 z-50 overflow-y-auto">
    <!-- Backdrop -->
    <div
      class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity"
      @click="$emit('close')"
    ></div>

    <!-- Modal container -->
    <div class="flex min-h-full items-center justify-center p-4 sm:p-6">
      <div
        class="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[80vh] overflow-y-auto"
      >
        <!-- Header -->
        <div
          class="sticky top-0 z-10 bg-white dark:bg-gray-800 px-6 py-4 border-b dark:border-gray-700 rounded-t-lg flex justify-between items-center"
        >
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
            {{ isEdit ? 'Edit Sale' : 'Create Sale' }}
          </h3>
          <button
            @click="$emit('close')"
            class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            :disabled="form.processing"
          >
            ✖
          </button>
        </div>

        <!-- Loading State -->
        <div
          v-if="loading.inventories || loading.customers || loading.products"
          class="p-6 text-center"
        >
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p class="mt-4 text-gray-600 dark:text-gray-400">Loading data...</p>
        </div>

        <!-- Form -->
        <form v-else @submit.prevent="handleSubmit" class="p-6 space-y-6">
          <!-- Inventory -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Inventory *
              </label>
              <select
                v-model="form.inventory_id"
                @change="handleInventoryChange"
                :class="inputClasses('inventory_id')"
                :disabled="form.processing"
              >
                <option value="">Select Inventory</option>
                <option v-for="inv in inventories" :key="inv.id" :value="inv.id">
                  {{ inv.inventory_name || inv.name }}
                </option>
              </select>
              <p
                v-if="form.hasError('inventory_id')"
                class="mt-1 text-xs text-red-600 dark:text-red-400"
              >
                {{ form.getError('inventory_id') }}
              </p>
            </div>
            <div>
              <!-- Customer -->
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Customer *
              </label>
              <select
                v-model="form.customer_id"
                :class="inputClasses('customer_id')"
                :disabled="form.processing"
              >
                <option value="">Select Customer</option>
                <option v-for="c in customers" :key="c.id" :value="c.id">
                  {{ c.name }}
                </option>
              </select>
              <p
                v-if="form.hasError('customer_id')"
                class="mt-1 text-xs text-red-600 dark:text-red-400"
              >
                {{ form.getError('customer_id') }}
              </p>
            </div>
          </div>
<div
  :class="isSaleFormLocked ? 'opacity-50 pointer-events-none' : ''"
>
          <!-- Items Table -->
          <ItemTable
            title="Sale Items"
            :items="form.items"
            :show-stock="true"
            :products="products"
            @add="addItem"
            @remove="removeItem"
            @product-change="onProductSelect"
          >
            <template #icon>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6 text-blue-600 dark:text-blue-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
            </template>
          </ItemTable>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-small text-gray-700 dark:text-gray-300 mb-1">
                Sale Date *
              </label>

              <BaseDateInput
                v-model="form.sale_date"
                :disabled="form.processing"
                :class="inputClasses('sale_date')"
              />

              <p
                v-if="form.hasError('sale_date')"
                class="mt-1 text-xs text-red-600 dark:text-red-400"
              >
                {{ form.getError('sale_date') }}
              </p>
            </div>
            <!-- Discount Amount -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >Discount (Rs.)</label
              >
              <input
                type="number"
                v-model.number="form.discount"
                :class="inputClasses('discount')"
                placeholder="Enter discount amount"
                min="0"
                step="0.01"
                :disabled="form.processing"
              />
              <p
                v-if="form.hasError('discount')"
                class="mt-1 text-xs text-red-600 dark:text-red-400"
              >
                {{ form.getError('discount') }}
              </p>
            </div>
          </div>

          <!-- Payment Method & Status -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Payment Method *
              </label>
              <select
                v-model="form.payment_method"
                :class="inputClasses('payment_method')"
                :disabled="form.processing"
              >
                <option value="CASH">Cash</option>
                <option value="CARD">Card</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CHEQUE">Cheque</option>
                <option value="OTHER">Other</option>
              </select>
              <p
                v-if="form.hasError('payment_method')"
                class="mt-1 text-xs text-red-600 dark:text-red-400"
              >
                {{ form.getError('payment_method') }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Payment Status *
              </label>
              <select
                v-model="form.payment_status"
                :class="inputClasses('payment_status')"
                :disabled="form.processing"
              >
                <option value="FULL">Full Payment</option>
                <option value="PARTIAL">Partial Payment</option>
                <option value="PENDING">Pending</option>
              </select>
              <p
                v-if="form.hasError('payment_status')"
                class="mt-1 text-xs text-red-600 dark:text-red-400"
              >
                {{ form.getError('payment_status') }}
              </p>
            </div>
          </div>
          <div v-if="form.payment_status !== 'FULL'">
            <div class="grid grid-cols-2 gap-4">
              <!-- Paid Amount (Only for Partial / Pending) -->
              <div v-if="form.payment_status !== 'FULL' && form.payment_status !== 'PENDING'">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Paid Amount *
                </label>

                <input
                  type="number"
                  v-model.number="form.paid_amount"
                  :class="inputClasses('paid_amount')"
                  placeholder="Amount paid"
                  min="0"
                  step="0.01"
                  :max="totalAmount"
                  :disabled="form.processing"
                />

                <p
                  v-if="form.hasError('paid_amount')"
                  class="mt-1 text-xs text-red-600 dark:text-red-400"
                >
                  {{ form.getError('paid_amount') }}
                </p>
              </div>
              <!-- Remaining Amount -->
              <div
                v-if="form.payment_status === 'PARTIAL'"
                class="mt-6 flex justify-between items-center bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg px-4 py-2 h-10"
              >
                <span class="text-sm font-medium text-red-700 dark:text-red-300">
                  Remaining Amount:
                </span>
                <span class="text-sm font-bold text-red-700 dark:text-red-300">
                  Rs. {{ formatCurrency(remainingBalance) }}
                </span>
              </div>
            </div>
          </div>
          <!-- Summary -->

          <div class="border-t dark:border-gray-700 pt-4 space-y-3">
            <div class="grid grid-cols-2 gap-4">
              <div class="flex justify-between mt-7">
                <span class="font-medium text-gray-700 dark:text-gray-300">Subtotal:</span>
                <span class="text-gray-900 dark:text-white"
                  >Rs. {{ formatCurrency(subtotal) }}</span
                >
              </div>
              <div
                class="flex justify-between text-lg font-bold pt-2 border-t dark:border-gray-700 mt-5"
              >
                <span class="text-gray-900 dark:text-white">Total:</span>
                <span class="text-blue-600 dark:text-blue-400"
                  >Rs. {{ formatCurrency(totalAmount) }}</span
                >
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div
            class="flex flex-col-reverse sm:flex-row sm:justify-between pt-5 border-t border-gray-200 dark:border-gray-700 mt-6 gap-3"
          >
            <button
              type="button"
              @click="$emit('close')"
              :disabled="form.processing"
              class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="form.processing || isSubmittingDisabled"
              class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              <svg v-if="form.processing" class="w-4 h-4 mr-2 animate-spin" viewBox="0 0 24 24">
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                  fill="none"
                />
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              {{ isEdit ? 'Update Sale' : 'Create Sale' }}
            </button>
          </div>
          </div>
        </form>
      
      </div>
    </div>

    <!-- Warning Popup -->
    <div v-if="showInventoryWarning" class="fixed inset-0 z-[60] flex items-center justify-center">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>

      <!-- Warning Dialog -->
      <div
        class="relative bg-white dark:bg-gray-800 rounded-lg shadow-2xl max-w-md w-full mx-4 p-6"
      >
        <!-- Icon -->
        <div
          class="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-amber-100 dark:bg-amber-900/30 rounded-full"
        >
          <svg
            class="w-6 h-6 text-amber-600 dark:text-amber-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        <!-- Content -->
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white text-center mb-2">
          Change Inventory?
        </h3>
        <p class="text-sm text-gray-600 dark:text-gray-400 text-center mb-6">
          Changing the inventory will clear all selected products. Do you want to continue?
        </p>

        <!-- Actions -->
        <div class="flex gap-3">
          <button
            @click="cancelInventoryChange"
            class="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            @click="confirmInventoryChange"
            class="flex-1 px-4 py-2 text-sm font-medium text-white bg-amber-600 rounded-md hover:bg-amber-700 transition-colors"
          >
            Yes, Change
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted, computed } from 'vue'
import type { Sales, Customer, InventoryLedger, Product } from '@/types/api'
import Form from '@/utils/form'
import api from '@/api'
import { useToast } from '@/composables/useToast'
import { SalesService } from '@/services/SalesOrderServices'
import { CustomerService } from '@/services/CustomerService'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'
import { ProductCatalogService } from '@/services/ProductCatalogService'
import ItemTable from '@/components/common/ItemTable.vue'
import BaseDateInput from '@/components/common/BaseDateInput.vue'
import { ProductInventoryService } from '@/services/ProductInventoryService'
import { parseIsolatedEntityName } from 'typescript'
const toast = useToast()

interface Props {
  sales?: Sales | null
  isEdit?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
  save: [data: Sales]
}>()

// State
const inventories = ref<InventoryLedger[]>([])
const customers = ref<Customer[]>([])
const products = ref<Product[]>([])
const loading = ref({
  inventories: false,
  customers: false,
  products: false,
})

// Inventory change warning state
const showInventoryWarning = ref(false)
const pendingInventoryId = ref<number | null>(null)
const previousInventoryId = ref<number | null>(null)

// Form
const form = reactive(
  new Form(
    {
      inventory_id: null,
      customer_id: null,
      sale_date: new Date().toISOString().split('T')[0],
      payment_method: 'CASH',
      payment_status: 'FULL',
      paid_amount: 0,
      items: [
        {
          product: '',
          quantity: 1,
          price: 0,
        },
      ],
      subtotal: 0,
      discount: 0,
      total: 0,
      paid_amount: 0,
    },
    {
      resetOnSuccess: false,
      http: api,
    },
  ),
)

const isEdit = computed(() => props.isEdit || !!props.sales)

const inputClasses = (fieldName: string) => [
  'w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed',
  form.hasError(fieldName)
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10 dark:border-red-600'
    : 'border-gray-300 focus:border-blue-300 focus:ring-blue-500/10 dark:border-gray-600',
]

// Computed
const itemTotal = (item: any) => {
  return (item.quantity || 0) * (item.price || 0)
}

const subtotal = computed(() => {
  return form.items.reduce((sum, item) => sum + itemTotal(item), 0)
})

const totalAmount = computed(() => {
  const discount = parseFloat(form.discount.toString()) || 0
  return Math.max(0, subtotal.value - discount)
})

const remainingBalance = computed(() => {
  const paid = parseFloat(form.paid_amount.toString()) || 0
  return Math.max(0, totalAmount.value - paid)
})

const isSubmittingDisabled = computed(() => {
  return (
    !form.inventory_id ||
    !form.customer_id ||
    !form.sale_date ||
    form.items.every((item) => !item.product) ||
    form.items.some((item) => item.quantity <= 0)
  )
})

// Check if any products are selected
const hasSelectedProducts = computed(() => {
  return form.items.some((item) => item.product !== '')
})

// Methods
const formatCurrency = (amount: number) => {
  return amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')
}

const addItem = () => {
  form.items.push({
    product: '',
    quantity: 1,
    price: 0,
    available_stock: 0,
  })
}

const onProductSelect = async (item) => {
  // reset
  item.available_stock = 0

  if (!form.inventory_id || !item.product) return

  try {
    const res = await ProductInventoryService.getStock(
      Number(item.product),
      Number(form.inventory_id),
    )

    // 👇 quantity yahan se aa rahi hai
    const quantity = res.results?.[0]?.inventories?.[0]?.quantity ?? 0

    item.available_stock = quantity

    // safety check
    if (item.quantity > item.available_stock) {
      item.quantity = item.available_stock
    }
  } catch (e) {
    console.error(e)
    item.available_stock = 0
  }
}

const removeItem = (index: number) => {
  if (form.items.length > 1) {
    form.items.splice(index, 1)
  }
}
const isSaleFormLocked = computed(() => {
  return !(Boolean(form.customer_id) && Boolean(form.inventory_id))
})

// Handle inventory change with warning
const handleInventoryChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  const newInventoryId = target.value ? Number(target.value) : null

  // If no products selected, or inventory is being selected for first time, allow change
  if (!hasSelectedProducts.value || !previousInventoryId.value) {
    previousInventoryId.value = newInventoryId
    return
  }

  // If products are selected and inventory is being changed, show warning
  pendingInventoryId.value = newInventoryId
  showInventoryWarning.value = true

  // Revert to previous value temporarily
  form.inventory_id = previousInventoryId.value
}

// Confirm inventory change
const confirmInventoryChange = () => {
  // Clear all items and reset to default
  form.items = [
    {
      product: '',
      quantity: 1,
      price: 0,
      available_stock: 0,
    },
  ]

  // Update inventory
  form.inventory_id = pendingInventoryId.value
  previousInventoryId.value = pendingInventoryId.value

  // Close warning
  showInventoryWarning.value = false
  pendingInventoryId.value = null

  toast.info('Products cleared. Please select products again.')
}

// Cancel inventory change
const cancelInventoryChange = () => {
  showInventoryWarning.value = false
  pendingInventoryId.value = null
}

// Fetch data functions
const fetchInventories = async () => {
  try {
    loading.value.inventories = true
    const response = await InventoryLedgerService.getAll({
      page_size: 100,
      ordering: 'inventory_name',
    })
    inventories.value = response.results || []
  } catch (error) {
    console.error('Error fetching inventories:', error)
    toast.error('Failed to load inventories')
  } finally {
    loading.value.inventories = false
  }
}

const fetchCustomers = async () => {
  try {
    loading.value.customers = true
    const response = await CustomerService.getAll({
      page_size: 100,
      ordering: 'name',
    })
    customers.value = response.results || []
  } catch (error) {
    console.error('Error fetching customers:', error)
    toast.error('Failed to load customers')
  } finally {
    loading.value.customers = false
  }
}

const fetchProducts = async () => {
  try {
    loading.value.products = true
    const response = await ProductCatalogService.getAll({
      page_size: 100,
      ordering: 'name',
    })
    products.value = response.results || []
  } catch (error) {
    console.error('Error fetching products:', error)
    toast.error('Failed to load products')

    // Fallback dummy data
    products.value = [
      { id: 1, name: 'Product 1', price: 12467, stock: 10 },
      { id: 2, name: 'Product 2', price: 5000, stock: 20 },
    ]
  } finally {
    loading.value.products = false
  }
}

// Watch for changes
watch(subtotal, (value) => {
  form.subtotal = value
  form.total = totalAmount.value
})

// Watch payment status to reset paid amount
watch(
  () => form.payment_status,
  (status) => {
    if (status === 'FULL') {
      form.paid_amount = totalAmount.value
    } else if (status === 'PENDING' || status === 'DUE') {
      form.paid_amount = 0
    }
  },
)

// Watch for edit / populate form
watch(
  () => props.sales,
  (sales) => {
    if (sales) {
      form.populate({
        inventory_id: sales.inventory || null,
        customer_id: sales.customer || null,
        sale_date: sales.sale_date || new Date().toISOString().split('T')[0],
        payment_method: sales.payment_method || 'CASH',
        payment_status: sales.payment_status || 'FULL',
        items: sales.items?.map((item) => ({
          product: item.product || '',
          quantity: item.quantity || 1,
          price: item.price || 0,
          available_stock: 0,
        })) || [{ product: '', quantity: 1, price: 0, available_stock: 0 }],
        subtotal: sales.subtotal || 0,
        discount: sales.discount || 0,
        total: sales.total || 0,
        paid_amount: sales.paid_amount || 0,
      })

      // Set previous inventory ID when editing
      previousInventoryId.value = sales.inventory || null
    } else {
      form.reset()
      form.sale_date = new Date().toISOString().split('T')[0]
      form.items = [{ product: '', quantity: 1, price: 0, available_stock: 0 }]
      form.payment_method = 'CASH'
      form.payment_status = 'FULL'
      previousInventoryId.value = null
    }
  },
  { immediate: true },
)

const handleSubmit = async (): Promise<void> => {
  try {
    form.errors.clear()
    form.processing = true

    // Filter out empty items
    const validItems = form.items.filter((item) => item.product && item.quantity > 0)

    if (validItems.length === 0) {
      toast.error('Please add at least one product to the sale')
      form.processing = false
      return
    }

    const payload = {
      inventory: form.inventory_id,
      customer: form.customer_id,
      sale_date: form.sale_date,
      payment_method: form.payment_method,
      payment_status: form.payment_status,
      items: validItems.map((item) => ({
        product: item.product,
        quantity: item.quantity,
        price: item.price,
      })),
      subtotal: form.subtotal,
      discount: form.discount,
      total: totalAmount.value,
      paid_amount: form.payment_status === 'FULL' ? totalAmount.value : form.paid_amount,
    }

    console.log('Submitting payload:', payload)

    let result: Sales

    if (isEdit.value && props.sales) {
      result = await SalesService.update(props.sales.id, payload)
    } else {
      result = await SalesService.create(payload)
    }

    emit('save', result)
    emit('close')
  } catch (error: any) {
    console.error('Error saving sale:', error)

    if (error.response?.data) {
      const errors = error.response.data

      // 🔥 CASE 1: backend returned array
      if (Array.isArray(errors)) {
        toast.error(errors.join(', '))
        return
      }

      // CASE 2: backend returned object
      form.errors.record(errors)

      if (errors.non_field_errors) {
        toast.error(
          Array.isArray(errors.non_field_errors)
            ? errors.non_field_errors.join(', ')
            : errors.non_field_errors,
        )
      }
    }
  } finally {
    form.processing = false
  }
}

// Initialize
onMounted(() => {
  fetchInventories()
  fetchCustomers()
  fetchProducts()
})
</script>

<style scoped></style>

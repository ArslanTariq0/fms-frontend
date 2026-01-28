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
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Inventory *
            </label>
            <select
              v-model="form.inventory_id"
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

          <!-- Customer -->
          <div class="grid grid-cols-2 gap-4">
            <div>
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

            <!-- Sale Date -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Sale Date *
              </label>
              <input
                type="date"
                v-model="form.sale_date"
                :class="inputClasses('sale_date')"
                :disabled="form.processing"
              />
              <p
                v-if="form.hasError('sale_date')"
                class="mt-1 text-xs text-red-600 dark:text-red-400"
              >
                {{ form.getError('sale_date') }}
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
                <option value="DUE">Due</option>
              </select>
              <p
                v-if="form.hasError('payment_status')"
                class="mt-1 text-xs text-red-600 dark:text-red-400"
              >
                {{ form.getError('payment_status') }}
              </p>
            </div>
          </div>

          <!-- Sale Items Section -->
          <div
            class="relative border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-white dark:bg-gray-800 shadow-sm hover:shadow-md transition-shadow duration-200"
          >
            <!-- Header with Icon -->
            <div class="flex items-center gap-3 mb-6">
              <div class="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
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
              </div>
              <h3 class="text-xl font-bold text-gray-900 dark:text-white">Sale Items</h3>
            </div>

            <!-- Column Headers -->
            <div
              class="grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 mb-4 pb-3 border-b-2 border-gray-200 dark:border-gray-700"
            >
              <span
                class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide"
              >
                Product *
              </span>
              <span
                class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-center"
              >
                Quantity *
              </span>
              <span
                class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-right"
              >
                Price *
              </span>
              <span
                class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-right"
              >
                Total
              </span>
              <span class="w-10"></span>
            </div>

            <!-- Product Rows -->
            <div class="space-y-3">
              <div
                v-for="(item, index) in form.items"
                :key="index"
                class="grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 items-center group relative bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-200 hover:shadow-md"
              >
                <!-- Product Select -->
                <div class="relative">
                  <select
                    v-model="item.product_id"
                    @change="onProductSelect(item, index)"
                    class="w-full px-4 py-2.5 text-sm border-2 rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none cursor-pointer hover:border-gray-400 dark:hover:border-gray-500"
                    :class="{ 'opacity-50 cursor-not-allowed': form.processing }"
                    :disabled="form.processing"
                  >
                    <option value="">Select Product</option>
                    <option v-for="p in products" :key="p.id" :value="p.id">
                      {{ p.product_name }}
                    </option>
                  </select>
                  <div class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg
                      class="h-5 w-5 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>

                <!-- Quantity -->
                <div class="relative">
                  <input
                    type="number"
                    v-model.number="item.quantity"
                    min="1"
                    class="w-full px-4 py-2.5 text-sm border-2 rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-center font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-400 dark:hover:border-gray-500"
                  />
                </div>

                <!-- Price -->
                <div class="relative">
                  <input
                    type="number"
                    v-model.number="item.price"
                    min="0"
                    step="0.01"
                    class="w-full pl-7 pr-4 py-2.5 text-sm border-2 rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-right font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-400 dark:hover:border-gray-500"
                  />
                </div>

                <!-- Total -->
                <div class="relative">
                  <input
                    disabled
                    :value="itemTotal(item)"
                    class="w-full px-4 py-2.5 text-sm border-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100 text-right font-bold"
                  />
                </div>

                <!-- Remove Button -->
                <button
                  v-if="form.items.length > 1"
                  type="button"
                  @click="removeItem(index)"
                  class="w-10 h-10 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 dark:text-gray-500 dark:hover:text-red-400 transition-all duration-200 opacity-0 group-hover:opacity-100"
                  title="Remove Product"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 448 512"
                    class="h-5 w-5 fill-current"
                  >
                    <path
                      d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Add Product Button -->
            <button
              type="button"
              @click="addItem"
              class="mt-6 w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2.5"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              <span>Add Another Product</span>
            </button>
          </div>

          <!-- Summary -->

          <div class="border-t dark:border-gray-700 pt-4 space-y-3">
            <div class="flex justify-between">
              <span class="font-medium text-gray-700 dark:text-gray-300">Subtotal:</span>
              <span class="text-gray-900 dark:text-white">Rs. {{ formatCurrency(subtotal) }}</span>
            </div>
            <div class="grid grid-cols-2 gap-4">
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

              <div
                class="flex justify-between text-lg font-bold pt-2 border-t dark:border-gray-700 mt-5"
              >
                <span class="text-gray-900 dark:text-white">Total:</span>
                <span class="text-blue-600 dark:text-blue-400"
                  >Rs. {{ formatCurrency(totalAmount) }}</span
                >
              </div>
            </div>
            <div v-if="form.payment_status !== 'FULL'">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >Paid Amount *</label
              >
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

              <div class="mt-2 flex justify-between text-sm">
                <span class="text-gray-600 dark:text-gray-400">Remaining Balance:</span>
                <span
                  :class="
                    remainingBalance > 0
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-green-600 dark:text-green-400'
                  "
                >
                  Rs. {{ formatCurrency(remainingBalance) }}
                </span>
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
        </form>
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

// Form
const form = reactive(
  new Form(
    {
      inventory_id: null,
      customer_id: null,
      sale_date: new Date().toISOString().split('T')[0],
      payment_method: 'CASH',
      payment_status: 'FULL',
      items: [
        {
          product_id: '',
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
    form.items.every((item) => !item.product_id) ||
    form.items.some((item) => item.quantity <= 0)
  )
})

// Methods
const formatCurrency = (amount: number) => {
  return amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')
}

const addItem = () => {
  form.items.push({
    product_id: '',
    quantity: 1,
    price: 0,
    available_stock: 0,
  })
}

const onProductSelect = (item) => {
  const selected = products.value.find((p) => p.id === Number(item.product_id))
  if (selected) {
    item.price = selected.price || 0
    item.available_stock = selected.stock || 0
    if (item.quantity > item.available_stock) item.quantity = item.available_stock
  } else {
    item.price = 0
    item.available_stock = 0
  }
}

const removeItem = (index: number) => {
  if (form.items.length > 1) {
    form.items.splice(index, 1)
  }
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
          product_id: item.product || '',
          quantity: item.quantity || 1,
          price: item.price || 0,
          available_stock: 0,
        })) || [{ product_id: '', quantity: 1, price: 0, available_stock: 0 }],
        subtotal: sales.subtotal || 0,
        discount: sales.discount || 0,
        total: sales.total || 0,
        paid_amount: sales.paid_amount || 0,
      })
    } else {
      form.reset()
      form.sale_date = new Date().toISOString().split('T')[0]
      form.items = [{ product_id: '', quantity: 1, price: 0, available_stock: 0 }]
      form.payment_method = 'CASH'
      form.payment_status = 'FULL'
    }
  },
  { immediate: true },
)

const handleSubmit = async (): Promise<void> => {
  try {
    form.errors.clear()
    form.processing = true

    // Filter out empty items
    const validItems = form.items.filter((item) => item.product_id && item.quantity > 0)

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
        product: item.product_id,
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
      toast.success('Sale updated successfully')
    } else {
      result = await SalesService.create(payload)
      toast.success('Sale created successfully')
    }

    emit('save', result)
    emit('close')
  } catch (error: any) {
    console.error('Error saving sale:', error)

    if (error.response?.data) {
      const errors = error.response.data
      form.errors.record(errors)

      // Show specific error messages
      if (errors.non_field_errors) {
        toast.error(
          Array.isArray(errors.non_field_errors)
            ? errors.non_field_errors.join(', ')
            : errors.non_field_errors,
        )
      }
    } else {
      toast.error('Failed to save sale. Please try again.')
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

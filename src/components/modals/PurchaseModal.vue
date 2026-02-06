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
            {{ isEdit ? 'Edit Purchase' : 'Create Purchase' }}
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
          v-if="loading.inventories || loading.suppliers || loading.products"
          class="p-6 text-center"
        >
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p class="mt-4 text-gray-600 dark:text-gray-400">Loading data...</p>
        </div>

        <!-- Form -->
        <form v-else @submit.prevent="handleSubmit" class="p-6 space-y-6">
          <!-- Supplier & Inventory -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Supplier *
              </label>
              <select
                v-model="form.supplier"
                :class="inputClasses('supplier')"
                :disabled="form.processing"
              >
                <option :value="null">Select Supplier</option>
                <option v-for="supplier in suppliers" :key="supplier.id" :value="supplier.id">
                  {{ supplier.name }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Inventory *
              </label>
              <select
                v-model="form.inventory"
                :class="inputClasses('inventory')"
                :disabled="form.processing"
              >
                <option :value="null">Select Inventory</option>
                <option v-for="inv in inventories" :key="inv.id" :value="inv.id">
                  {{ inv.inventory_name || inv.name }}
                </option>
              </select>
            </div>
          </div>
          <div :class="isFormLocked ? 'opacity-50 pointer-events-none' : ''">
            <!-- Items Table -->
            <ItemTable
              title="Purchase Items"
              :items="form.items"
              :show-stock="false"
              :products="products"
              :disabled="form.processing"
              @add="addItem"
              @remove="removeItem"
              @product-change="onProductSelect"
            >
              <!-- icon slot -->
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
              <!-- Purchase Date -->
              <div>
                <label class="block text-sm font-small text-gray-700 dark:text-gray-300 mb-1">
                  Purchase Date *
                </label>

                <BaseDateInput
                  v-model="form.purchase_date"
                  :disabled="form.processing"
                  :class="inputClasses('purchase_date')"
                />

                <p
                  v-if="form.hasError('purchase_date')"
                  class="mt-1 text-xs text-red-600 dark:text-red-400"
                >
                  {{ form.getError('purchase_date') }}
                </p>
              </div>
              <div>
                <label class="block text-sm font-medium">Discount (Rs.)</label>
                <input
                  type="number"
                  v-model.number="form.discount"
                  min="0"
                  step="0.01"
                  class="px-3 py-2 border rounded-md w-full"
                />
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
                  class="w-full border rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white"
                >
                  <option value="CASH">Cash</option>
                  <option value="CARD">Card</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Payment Status *
                </label>
                <select
                  v-model="form.payment_status"
                  class="w-full border rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white"
                >
                  <option value="FULL">Full Payment</option>
                  <option value="PARTIAL">Partial Payment</option>
                  <option value="PENDING">Pending</option>
                </select>
              </div>
            </div>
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

            <!-- Summary -->
            <div class="border-t dark:border-gray-700 pt-4 space-y-3">
              <div class="grid grid-cols-2 gap-4">
                <div class="flex justify-between mt-3">
                  <span class="font-medium">Subtotal:</span>
                  <span>Rs. {{ formatCurrency(subtotal) }}</span>
                </div>

                <div
                  class="flex justify-between text-lg font-bold pt-2 border-t dark:border-gray-700"
                >
                  <span>Total:</span>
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
                class="w-full sm:w-auto px-4 py-2 bg-white border rounded-md"
                :disabled="form.processing"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="isSubmittingDisabled || form.processing"
                class="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {{
                  form.processing ? 'Processing...' : isEdit ? 'Update Purchase' : 'Create Purchase'
                }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted, computed } from 'vue'
import type { Purchase, Supplier, Inventory, ProductCatalog } from '@/types/api'
import Form from '@/utils/form'
import api from '@/api'
import { useToast } from '@/composables/useToast'
import { PurchaseService } from '@/services/PurchaseService'
import { SupplierService } from '@/services/SupplierManagmentService'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'
import { ProductCatalogService } from '@/services/ProductCatalogService'
import BaseDateInput from '../common/BaseDateInput.vue'
import ItemTable from '../common/ItemTable.vue'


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

// State
const suppliers = ref<Supplier[]>([])
const inventories = ref<Inventory[]>([])
const products = ref<ProductCatalog[]>([])
const loading = ref({
  suppliers: false,
  inventories: false,
  products: false,
})

// Form
const form = reactive(
  new Form(
    {
      supplier: null,
      inventory: null,
      paid_amount: 0,
      purchase_date: new Date().toISOString().split('T')[0],
      items: [
        {
          product: null,
          quantity: 1,
          price: 0,
        },
      ],
      discount: 0,
      payment_method: 'CASH',
      payment_status: 'FULL',
    },
    {
      resetOnSuccess: false,
      http: api,
    },
  ),
)

const isEdit = computed(() => props.isEdit || !!props.purchase)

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

const isSubmittingDisabled = computed(() => {
  return (
    !form.supplier ||
    !form.inventory ||
    !form.purchase_date ||
    form.items.length === 0 ||
    form.items.every((item) => !item.product || item.quantity <= 0)
  )
})

const remainingBalance = computed(() => {
  const paidAmount = parseFloat(form.paid_amount?.toString() || '0') || 0
  return Math.max(0, totalAmount.value - paidAmount)
})

// Methods
const formatCurrency = (amount: number) => {
  return amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')
}

const addItem = () => {
  form.items.push({
    product: null,
    quantity: 1,
    price: 0,
  })
}
const isFormLocked = computed(() => {
  return !form.supplier || !form.inventory
})

const onProductSelect = (item) => {
  const selected = products.value.find((p) => p.id === Number(item.product))
  if (selected) {
    // Optionally pre-fill price if available in product catalog
    // item.price = selected.price || 0
  }
}

const removeItem = (index: number) => {
  if (form.items.length > 1) {
    form.items.splice(index, 1)
  }
}

// Fetch data functions
const fetchSuppliers = async () => {
  try {
    loading.value.suppliers = true
    const response = await SupplierService.getAll({
      page_size: 100,
      ordering: 'name',
    })
    suppliers.value = response.results || []
  } catch (error) {
    console.error('Error fetching suppliers:', error)
    toast.error('Failed to load suppliers')
  } finally {
    loading.value.suppliers = false
  }
}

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

const fetchProducts = async () => {
  try {
    loading.value.products = true
    const response = await ProductCatalogService.getAll({
      page_size: 100,
      ordering: 'product_name',
    })
    products.value = response.results || []
  } catch (error) {
    console.error('Error fetching products:', error)
    toast.error('Failed to load products')
  } finally {
    loading.value.products = false
  }
}

// Watch for edit / populate form
watch(
  () => props.purchase,
  (purchase) => {
    if (purchase) {
      form.populate({
        supplier: purchase.supplier || null,
        inventory: purchase.inventory || null,
        purchase_date: purchase.purchase_date || new Date().toISOString().split('T')[0],
        items: purchase.items?.map((item) => ({
          product: item.product || null,
          quantity: item.quantity || 1,
          price: Number(item.price) || 0,
        })) || [{ product: null, quantity: 1, price: 0 }],
        discount: purchase.discount || 0,
        payment_method: purchase.payment_method || 'CASH',
        payment_status: purchase.payment_status || 'FULL',
      })
    } else {
      form.reset()
      form.purchase_date = new Date().toISOString().split('T')[0]
      form.items = [{ product: null, quantity: 1, price: 0 }]
      form.payment_method = 'CASH'
      form.payment_status = 'FULL'
    }
  },
  { immediate: true },
)

const handleSubmit = async () => {
  console.log('Form data before validation:', form)

  // Items validation
  if (!form.items || form.items.length === 0) {
    toast.error('Please add at least one product')
    return
  }

  const validItems = form.items.filter((i) => i.product && Number(i.quantity) > 0)

  console.log('Valid items:', validItems)

  if (validItems.length === 0) {
    toast.error('Product and quantity are  required ')
    return
  }
  

  // Payload (clean & correct)
  const payload = {
    supplier: Number(form.supplier),
    inventory: Number(form.inventory),
    purchase_date: form.purchase_date,
    payment_method: form.payment_method,
    payment_status: form.payment_status,
    discount: Number(form.discount) || 0,
    paid_amount:
      form.payment_status !== 'FULL' ? Number(form.paid_amount || 0) : Number(totalAmount.value),
    items: validItems.map((i) => ({
      product: Number(i.product),
      quantity: Number(i.quantity),
      price: Number(i.price) || 0,
    })),
  }

  console.log('Final payload:', payload)

  try {
    let result
    if (isEdit.value && props.purchase?.id) {
      result = await PurchaseService.update(props.purchase.id, payload)
    } else {
      result = await PurchaseService.create(payload)
    }

    emit('save', result)
    emit('close')
  } catch (err: any) {
    console.error('Submit error:', err)
    if (err?.response?.data) {
      const errorData = err.response.data
      if (Array.isArray(errorData)) {
        toast.error(errorData.join(', '))
      } else if (typeof errorData === 'object') {
        const errorMessages = Object.entries(errorData)
          .map(([key, value]) => `${key}: ${value}`)
          .join(', ')
        toast.error(errorMessages)
      } else {
        toast.error(String(errorData))
      }
    } else {
      toast.error(err?.message || 'Something went wrong')
    }
  }
}

// Initialize
onMounted(() => {
  fetchSuppliers()
  fetchInventories()
  fetchProducts()
})
</script>

<style scoped></style>

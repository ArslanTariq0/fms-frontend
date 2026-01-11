<template>
  <div class="fixed inset-0 z-50 overflow-y-auto">
    <!-- Backdrop -->
    <div class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm" @click="$emit('close')"></div>

    <div class="flex min-h-full items-center justify-center p-4 sm:p-6">
      <div class="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl">
        <!-- Header -->
        <div class="px-6 py-4 border-b dark:border-gray-700 flex justify-between">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
            {{ isEdit ? 'Edit Sale' : 'Create Sale' }}
          </h3>
          <button @click="$emit('close')">✖</button>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="p-6 space-y-6">
          <!-- Sale Date -->
          <div>
            <label class="label">Sale Date *</label>
            <input type="date" v-model="form.date" :class="inputClasses('date')" />
          </div>

          <!-- Customer -->
          <div>
            <label class="label">Customer</label>
            <select v-model="form.customer_id" :class="inputClasses('customer_id')">
              <option :value="null">Walk-in Customer</option>
              <option v-for="c in customers" :key="c.id" :value="c.id">
                {{ c.name }}
              </option>
            </select>
          </div>

          <!-- Sale Type -->
          <div>
            <label class="label">Sale Type *</label>
            <select v-model="form.sale_type" :class="inputClasses('sale_type')">
              <option value="cash">Cash</option>
              <option value="credit">Credit</option>
            </select>
          </div>

          <!-- Products -->
          <div class="relative">
            <h3 class="text-lg font-bold mb-2">Add Products to Sale</h3>

            <!-- Column Titles -->
            <div class="grid grid-cols-5 gap-2 mb-2 text-sm font-medium text-gray-700">
              <span>Product</span>
              <span>Stock</span>
              <span>Qty</span>
              <span>Price</span>
              <span>Total</span>
            </div>

            <!-- Product Rows -->
            <div
              v-for="(item, index) in form.items"
              :key="index"
              class="grid grid-cols-5 gap-2 mb-2 relative items-center"
            >
              <select v-model="item.product_id" @change="onProductSelect(item)">
                <option value="">Select Product</option>
                <option v-for="p in products" :key="p.id" :value="p.id">
                  {{ p.name }}
                </option>
              </select>

              <input disabled :value="item.available_stock" placeholder="Stock" />
              <input
                type="number"
                v-model.number="item.quantity"
                @input="validateStock(item)"
                placeholder="Qty"
              />
              <input disabled :value="item.unit_price" placeholder="Price" />
              <input disabled :value="item.total" placeholder="Total" />

              <!-- Remove button overlay -->
              <button
                type="button"
                @click="removeItem(index)"
                class="absolute right-0 top-1/2 -translate-y-1/2 text-red-600 font-bold hover:text-red-800 px-1"
                title="Remove Product"
              >
                ✖
              </button>
            </div>

            <button type="button" class="text-blue-600 mt-1" @click="addItem">+ Add Product</button>
          </div>

          <!-- Summary -->
          <div class="border-t pt-4">
            <p><b>Grand Total:</b> Rs. {{ grandTotal }}</p>

            <div class="mt-2">
              <label class="label">Paid Amount</label>
              <input
                type="number"
                v-model.number="form.paid_amount"
                :class="inputClasses('paid_amount')"
              />
            </div>

            <p class="mt-1 text-sm">Remaining Balance: Rs. {{ remainingBalance }}</p>
          </div>

          <!-- Actions -->
          <div class="flex justify-end gap-3">
            <button type="button" @click="$emit('close')">Cancel</button>
            <button class="bg-blue-600 text-white px-4 py-2 rounded">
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
import type { Sales } from '@/types/api'
import Form from '@/utils/form'
import api from '@/api'
import { useToast } from '@/composables/useToast'

import { SalesService } from '@/services/SalesOrderServices'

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

// Dummy Customers
const customers = [
  { id: 1, name: 'Ali Khan' },
  { id: 2, name: 'Usman Traders' },
]

// Dummy Products
const products = [
  { id: 1, name: 'Urea', price: 2500, stock: 20 },
  { id: 2, name: 'Wheat Seeds', price: 4800, stock: 10 },
]
const form = reactive(
  new Form(
    {
      date: '',
      customer_id: null,
      sale_type: 'cash',
      paid_amount: 0,
      items: [{ product_id: '', quantity: 1, unit_price: 0, available_stock: 0, total: 0 }],
    },
    {
      resetOnSuccess: false,
      http: api,
      onSuccess: handleFormSuccess,
      onFail: handleFormError,
    }
  )
)

const isEdit = computed(() => props.isEdit || !!props.sales)

const inputClasses = (fieldName: string) => [
  'w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
  form.hasError(fieldName)
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10 dark:border-red-600'
    : 'border-gray-300 focus:border-blue-300 focus:ring-blue-500/10 dark:border-gray-600',
]

const getButtonText = (): string => {
  if (form.processing) return isEdit.value ? 'Updating...' : 'Creating...'
  return isEdit.value ? 'Update Team' : 'Create Team'
}

// Watch for edit / populate form
watch(
  () => props.sales,
  (sales) => {
    if (sales) {
      form.populate({
        sale_code: sales.sale_code || '',
        sale_date: sales.sale_date || '',
        customer_id: sales.customer_id || null,
        sale_type: sales.sale_type || 'cash',
        status: sales.status || 'pending',
        items:
          sales.items?.map((item: any) => ({
            product_id: item.product_id || '',
            quantity: item.quantity || 1,
            unit: item.unit || '',
            unit_price: item.unit_price || 0,
            available_stock: item.available_stock || 0,
            total: item.total_price || 0,
          })) || [],
        sub_total: sales.sub_total || 0,
        discount_total: sales.discount_total || 0,
        tax_total: sales.tax_total || 0,
        grand_total: sales.grand_total || 0,
        paid_amount: sales.paid_amount || 0,
        remaining_balance: sales.remaining_balance || 0,
        notes: sales.notes || '',
      })
    } else {
      form.reset()
      form.sale_code = ''
      form.sale_date = ''
      form.customer_id = null
      form.sale_type = 'cash'
      form.status = 'pending'
      form.items = []
      form.sub_total = 0
      form.discount_total = 0
      form.tax_total = 0
      form.grand_total = 0
      form.paid_amount = 0
      form.remaining_balance = 0
      form.notes = ''
    }
  },
  { immediate: true }
)
const grandTotal = computed(() => form.items.reduce((sum, item) => sum + item.total, 0))

// Add new product row
const addItem = () => {
  form.items.push({
    product_id: '',
    quantity: 1,
    unit_price: 0,
    available_stock: 0,
    total: 0,
    unit: '',
  })
}

// On product select
const onProductSelect = (item: any) => {
  const selectedProduct = products.find((p) => p.id === item.product_id)
  if (selectedProduct) {
    item.unit_price = selectedProduct.price
    item.available_stock = selectedProduct.stock
    item.unit = selectedProduct.unit
    item.total = item.quantity * item.unit_price
  } else {
    item.unit_price = 0
    item.available_stock = 0
    item.total = 0
    item.unit = ''
  }
}
// Remove product row
const removeItem = (index: number) => {
  form.items.splice(index, 1)
}

// Validate stock and update total
const validateStock = (item: any) => {
  if (item.quantity > item.available_stock) item.quantity = item.available_stock
  if (item.quantity < 1) item.quantity = 1
  item.total = item.quantity * item.unit_price
}
// Computed: Remaining Balance
const remainingBalance = computed(() => grandTotal.value - form.paid_amount)
const handleSubmit = async (): Promise<void> => {
  try {
    form.errors.clear()
    form.processing = true

    const payload = {
      name: form.name,
      category: form.category,
      unit: form.unit,
      price: form.price,
      status: form.status,
    }

    let result: Sales

    if (isEdit.value && props.sales) {
      result = await SalesService.update(props.sales.id, payload)
    } else {
      result = await SalesService.create(payload)
    }

    handleFormSuccess(result)
  } catch (error: any) {
    if (error.response?.data) {
      const errors = error.response.data
      form.errors.record(errors)
    }
    handleFormError(error)
  } finally {
    form.processing = false
  }
}

function handleFormSuccess(data: Sales) {
  emit('save', data)
  emit('close')
}

function handleFormError(error: any) {
  const errorMessage = 'Failed to save Sales. Please try again.'
  toast.error(errorMessage)
}

onMounted(() => {})
</script>
<style>
@media (min-width: 1024px) {
  #container {
    position: relative;
    right: -112px;
  }
}
.relative {
  position: relative;
}
input[type='time']::-webkit-calendar-picker-indicator {
  opacity: 1 !important;
  display: block !important;
  cursor: pointer;
}
</style>

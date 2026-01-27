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
              <p
                v-if="form.hasError('supplier')"
                class="mt-1 text-xs text-red-600 dark:text-red-400"
              >
                {{ form.getError('supplier') }}
              </p>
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
              <p
                v-if="form.hasError('inventory')"
                class="mt-1 text-xs text-red-600 dark:text-red-400"
              >
                {{ form.getError('inventory') }}
              </p>
            </div>
          </div>

          <!-- Purchase Date -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Purchase Date *
            </label>
            <input
              type="date"
              v-model="form.purchase_date"
              :class="inputClasses('purchase_date')"
              :disabled="form.processing"
            />
            <p
              v-if="form.hasError('purchase_date')"
              class="mt-1 text-xs text-red-600 dark:text-red-400"
            >
              {{ form.getError('purchase_date') }}
            </p>
          </div>

          <!-- Products -->
          <div class="relative border rounded-lg p-4 dark:border-gray-700">
            <h3 class="text-lg font-bold mb-4 text-gray-900 dark:text-white">Purchase Items</h3>

            <!-- Column Titles -->
            <div
              class="grid grid-cols-4 gap-2 mb-2 text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              <span>Product *</span>
              <span>Quantity *</span>
              <span>Price *</span>
              <span>Total</span>
            </div>

            <!-- Product Rows -->
            <div
              v-for="(item, index) in form.items"
              :key="index"
              class="grid grid-cols-4 gap-2 mb-3 relative items-center"
            >
              <!-- Product Select -->
              <select
                v-model="item.product"
                @change="onProductSelect(item)"
                :class="[
                  'px-3 py-2 text-sm border rounded-md',
                  item.product
                    ? 'border-gray-300 dark:border-gray-600'
                    : 'border-red-300 dark:border-red-600',
                ]"
                :disabled="form.processing"
              >
                <option :value="null">Select Product</option>
                <option v-for="p in products" :key="p.id" :value="p.id">
                  {{ p.product_name }}
                </option>
              </select>

              <!-- Quantity -->
              <input
                type="number"
                v-model.number="item.quantity"
                placeholder="Qty"
                min="1"
                class="px-3 py-2 text-sm border rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                :disabled="form.processing || !item.product"
              />

              <!-- Price -->
              <input
                type="number"
                v-model.number="item.price"
                placeholder="Price"
                min="0"
                step="0.01"
                class="px-3 py-2 text-sm border rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                :disabled="form.processing"
              />

              <!-- Total -->
              <input
                disabled
                :value="itemTotal(item)"
                placeholder="Total"
                class="px-3 py-2 text-sm border rounded-md bg-gray-50 dark:bg-gray-700 dark:text-white"
              />

              <!-- Remove button -->
              <button
                v-if="form.items.length > 1"
                type="button"
                @click="removeItem(index)"
                class="absolute -right-6 top-1/2 -translate-y-1/2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                title="Remove Product"
                :disabled="form.processing"
              >
                ✖
              </button>
            </div>

            <!-- Add Product Button -->
            <button
              type="button"
              @click="addItem"
              class="mt-3 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              :disabled="form.processing"
            >
              + Add Product
            </button>

            <p v-if="form.hasError('items')" class="mt-2 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('items') }}
            </p>
          </div>

          <!-- Summary -->
          <div class="border-t dark:border-gray-700 pt-4 space-y-3">
            <div class="flex justify-between">
              <span class="font-medium text-gray-700 dark:text-gray-300">Subtotal:</span>
              <span class="text-gray-900 dark:text-white">Rs. {{ formatCurrency(subtotal) }}</span>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Discount (Rs.)
              </label>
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

            <div class="flex justify-between text-lg font-bold pt-2 border-t dark:border-gray-700">
              <span class="text-gray-900 dark:text-white">Total:</span>
              <span class="text-blue-600 dark:text-blue-400">
                Rs. {{ formatCurrency(totalAmount) }}
              </span>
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
              {{ isEdit ? 'Update Purchase' : 'Create Purchase' }}
            </button>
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
      purchase_date: new Date().toISOString().split('T')[0],
      items: [
        {
          product: null,
          quantity: 1,
          price: 0,
        },
      ],
      discount: 0,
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
    form.items.every((item) => !item.product) ||
    form.items.some((item) => item.quantity <= 0 || item.price < 0)
  )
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

const onProductSelect = (item) => {
  const selected = products.value.find((p) => p.id === Number(item.product))
  if (selected) {
    // Optionally pre-fill price if available in product catalog
    // item.price = selected.price || 0
  } else {
    item.price = 0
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
      })
    } else {
      form.reset()
      form.purchase_date = new Date().toISOString().split('T')[0]
      form.items = [{ product: null, quantity: 1, price: 0 }]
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
      toast.error('Please add at least one product to the purchase')
      form.processing = false
      return
    }

    const payload = {
      supplier: form.supplier,
      inventory: form.inventory,
      purchase_date: form.purchase_date,
      discount: form.discount,
      items: validItems.map((item) => ({
        product: item.product,
        quantity: item.quantity,
        price: item.price,
      })),
    }

    console.log('Submitting payload:', payload)

    let result: Purchase

    if (isEdit.value && props.purchase) {
      result = await PurchaseService.update(props.purchase.id, payload)
     
    } else {
      result = await PurchaseService.create(payload)
     
    }

    emit('save', result)
    emit('close')
  } catch (error: any) {
    console.error('Error saving purchase:', error)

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
      toast.error('Failed to save purchase. Please try again.')
    }
  } finally {
    form.processing = false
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
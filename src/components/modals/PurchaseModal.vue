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
                <option value="FULL">Full</option>
                <option value="PARTIAL">Partial</option>
              </select>
            </div>
          </div>

          <!-- Products Section  -->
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
              <h3 class="text-xl font-bold text-gray-900 dark:text-white">Purchase Items</h3>
            </div>

            <!-- Column Headers with Better Styling -->
            <div
              class="grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 mb-4 pb-3 border-b-2 border-gray-200 dark:border-gray-700"
            >
              <span
                class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide"
                >Product</span
              >
              <span
                class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-center"
                >Quantity</span
              >
              <span
                class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-right"
                >Price</span
              >
              <span
                class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-right"
                >Total</span
              >
              <span class="w-10"></span>
            </div>

            <!-- Product Rows with Enhanced Design -->
            <div class="space-y-3">
              <div
                v-for="(item, index) in form.items"
                :key="index"
                class="grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 items-center group relative bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-200 hover:shadow-md"
              >
                <!-- Product Select with Icon -->
                <div class="relative">
                  <select
                    v-model="item.product"
                    @change="onProductSelect(item)"
                    class="w-full px-4 py-2.5 text-sm border-2 rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 appearance-none cursor-pointer hover:border-gray-400 dark:hover:border-gray-500"
                    :class="{ 'opacity-50 cursor-not-allowed': form.processing }"
                    :disabled="form.processing"
                  >
                    <option :value="null" class="text-gray-500">Select Product</option>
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

                <!-- Quantity with Buttons -->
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
                  <span
                    class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 text-sm font-medium"
                  ></span>
                  <input
                    type="number"
                    v-model.number="item.price"
                    min="0"
                    step="0.01"
                    class="w-full pl-7 pr-4 py-2.5 text-sm border-2 rounded-lg border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-right font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-400 dark:hover:border-gray-500"
                  />
                </div>

                
                <div class="relative">
                  <input
                    disabled
                    :value="itemTotal(item)"
                    class="w-full px-4 py-2.5 text-sm border-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100 text-right font-bold"
                  />
                </div>

                <!-- Remove Button with Enhanced Hover -->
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
              <span class="font-medium">Subtotal:</span>
              <span>Rs. {{ formatCurrency(subtotal) }}</span>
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

            <div class="flex justify-between text-lg font-bold pt-2 border-t dark:border-gray-700">
              <span>Total:</span>
              <span class="text-blue-600 dark:text-blue-400"
                >Rs. {{ formatCurrency(totalAmount) }}</span
              >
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
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="form.processing || isSubmittingDisabled"
              class="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md"
            >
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
      payment_method: 'CASH', // default value
      payment_status: 'FULL', // default value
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
      payment_method: form.payment_method,
      payment_status: form.payment_status,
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

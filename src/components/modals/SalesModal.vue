<template>
  <AppModal
    :title="isEdit ? 'Edit Sale' : 'Create Sale'"
    :show="show"
    max-width="max-w-3xl"
    max-height="max-h-[85vh]"
    :disabled="processing || loadingStock"
    no-padding
    @close="close()"
  >
    <!-- Loading -->
    <div v-if="dataLoading" class="flex items-center justify-center p-12">
      <div class="text-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4" />
        <p class="text-gray-600 dark:text-gray-400">Loading data…</p>
      </div>
    </div>

    <form v-else @submit.prevent="save" class="p-6 space-y-6">

      <!-- Non-field error -->
      <div v-if="form.errors.has('non_field_errors')"
           class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-sm text-red-800 dark:text-red-200">
        {{ form.getError('non_field_errors') }}
      </div>

      <!-- Inventory & Customer -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BaseSelect label="Inventory" v-model="form.inventory_id" :options="inventoriesOptions"
                    placeholder="Select Inventory" required
                    :error="form.getError('inventory') || form.getError('inventory_id')"
                    @update:modelValue="handleInventoryChange" />
        <BaseSelect label="Customer" v-model="form.customer_id" :options="customersOptions"
                    placeholder="Select Customer" required
                    :error="form.getError('customer')  || form.getError('customer_id')" />
      </div>

      <!-- Items (locked / stock overlay) -->
      <div
        :class="['relative transition-all duration-300', isSaleFormLocked || loadingStock ? 'opacity-50 pointer-events-none' : '']">
        <div v-if="loadingStock"
             class="absolute inset-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg">
          <div class="text-center">
            <div
              class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-2" />
            <p class="text-sm text-gray-600 dark:text-gray-400">Loading stock…</p></div>
        </div>

        <ItemTable title="Sale Items" :items="form.items" :show-stock="true" :products="products"
                   @add="addItem" @remove="removeItem" @product-change="onProductSelect">
          <template #icon>
            <svg class="w-6 h-6 text-green-600 dark:text-green-400" fill="none"
                 stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </template>
        </ItemTable>

        <p v-if="form.hasError('items')" class="mt-2 text-xs text-red-600 dark:text-red-400">
          {{ form.getError('items') }}</p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Sale Date
              <span class="text-red-500">*</span></label>
            <BaseDateInput v-model="form.sale_date" :disabled="processing"
                           :error="form.getError('sale_date')" />
          </div>
          <BaseInput label="Discount (Rs.)" type="number" v-model="form.discount" placeholder="0.00"
                     :min="0" step="0.01" :disabled="processing"
                     :error="form.getError('discount')" />
        </div>

        <!-- Payment (create only) -->
        <div v-if="!isEdit" class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <BaseSelect label="Payment Status" v-model="form.payment_status"
                      :options="PAYMENT_STATUS_OPTIONS" required
                      :error="form.getError('payment_status')" />
          <BaseSelect label="Payment Method" v-model="form.payment_method"
                      :options="PAYMENT_METHOD_OPTIONS" required
                      :error="form.getError('payment_method')" />
        </div>

        <!-- Paid amount -->
        <Transition enter-active-class="transition-all duration-300 ease-out"
                    enter-from-class="opacity-0 -translate-y-2"
                    enter-to-class="opacity-100 translate-y-0"
                    leave-active-class="transition-all duration-200 ease-in"
                    leave-from-class="opacity-100 translate-y-0"
                    leave-to-class="opacity-0 -translate-y-2">
          <div v-if="!isEdit && showAmountPaid" class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Paid
                Amount <span class="text-red-500">*</span></label>
              <div class="relative">
                <span
                  class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">Rs</span>
                <input type="number" v-model.number="form.paid_amount"
                       class="w-full pl-10 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                       placeholder="0.00" min="0" step="0.01" :max="totalAmount"
                       :disabled="processing" />
              </div>
              <p v-if="form.hasError('paid_amount')"
                 class="mt-1 text-xs text-red-600 dark:text-red-400">{{ form.getError('paid_amount')
                }}</p>
              <p v-else class="mt-1 text-xs text-gray-500">Maximum: Rs {{ fmt(totalAmount) }}</p>
            </div>
            <div v-if="form.payment_status === 'PARTIAL'" class="flex items-end mb-4">
              <div
                class="w-full bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg px-4 py-2.5 flex justify-between">
                <span
                  class="text-sm font-medium text-amber-700 dark:text-amber-300">Remaining:</span>
                <span class="text-base font-bold text-amber-700 dark:text-amber-300 tabular-nums">Rs {{ fmt(remainingBalance)
                  }}</span>
              </div>
            </div>
          </div>
        </Transition>

        <!-- Summary -->
        <div class="border-t dark:border-gray-700 pt-4 mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            class="flex justify-between items-center py-2 px-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Subtotal:</span>
            <span class="text-base font-semibold tabular-nums">Rs {{ fmt(subtotal) }}</span>
          </div>
          <div
            class="flex justify-between items-center py-2 px-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-2 border-green-200 dark:border-green-800">
            <span class="text-sm font-bold text-green-700 dark:text-green-300">Total:</span>
            <span
              class="text-lg font-bold text-green-700 dark:text-green-300 tabular-nums">Rs {{ fmt(totalAmount)
              }}</span>
          </div>
        </div>
      </div>
    </form>

    <template #footer>
      <div class="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
        <BaseButton variant="secondary" :disabled="processing || loadingStock" fullWidth
                    @click="close()">Cancel
        </BaseButton>
        <BaseButton variant="primary" :loading="processing" :disabled="isSubmitDisabled" fullWidth
                    @click="save">
          {{ isEdit ? 'Update Sale' : 'Create Sale' }}
        </BaseButton>
      </div>
    </template>
  </AppModal>

  <!-- Inventory-change confirmation dialog -->
  <Transition enter-active-class="transition-opacity duration-300" enter-from-class="opacity-0"
              enter-to-class="opacity-100" leave-active-class="transition-opacity duration-200"
              leave-from-class="opacity-100" leave-to-class="opacity-0">
    <div v-if="showInventoryWarning" class="fixed inset-0 z-[60] flex items-center justify-center">
      <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="cancelInventoryChange" />
      <div
        class="relative bg-white dark:bg-gray-800 rounded-lg shadow-2xl max-w-md w-full mx-4 p-6">
        <div
          class="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-amber-100 dark:bg-amber-900/30 rounded-full">
          <svg class="w-6 h-6 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor"
               viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white text-center mb-2">Change
          Inventory?</h3>
        <p class="text-sm text-gray-600 dark:text-gray-400 text-center mb-6">Changing the inventory
          will clear all selected products. Do you want to continue?</p>
        <div class="flex gap-3">
          <button @click="cancelInventoryChange"
                  class="flex-1 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
            Cancel
          </button>
          <button @click="confirmInventoryChange"
                  class="flex-1 px-4 py-2 text-sm font-medium text-white bg-amber-600 rounded-md hover:bg-amber-700 transition-colors">
            Yes, Change
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted, computed } from 'vue'
import type { Sales, Customer, InventoryLedger, Product } from '@/types/api'
import Form from '@/utils/form'
import api from '@/api'
import { SalesService } from '@/services/SalesOrderServices'
import { CustomerService } from '@/services/CustomerService'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'
import { ProductCatalogService } from '@/services/ProductCatalogService'
import { ProductInventoryService } from '@/services/ProductInventoryService'
import { useModalForm } from '@/composables/useModalForm'
import { useToast } from '@/composables/useToast'
import AppModal from '@/components/common/AppModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseDateInput from '@/components/common/BaseDateInput.vue'
import ItemTable from '@/components/common/ItemTable.vue'

// ── Constants ────────────────────────────────────────────────────────────────
const PAYMENT_STATUS_OPTIONS = [
  { value: 'FULL', label: 'Full Payment' },
  { value: 'PARTIAL', label: 'Partial Payment' },
  { value: 'PENDING', label: 'Pending' }
]
const PAYMENT_METHOD_OPTIONS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'CARD', label: 'Card' },
  { value: 'ONLINE', label: 'Bank Transfer' },
  { value: 'CHEQUE', label: 'Cheque' },
  { value: 'OTHER', label: 'Other' }
]
const EMPTY_ITEM = () => ({ product: '', quantity: 1, price: 0, available_stock: 0 })
const today = () => new Date().toISOString().split('T')[0]

// ── Props / emits ─────────────────────────────────────────────────────────────
const props = defineProps<{ sales?: Sales | null; isEdit?: boolean }>()
const emit = defineEmits<{ close: []; save: [data: Sales] }>()

const toast = useToast()
const { processing, show, openModal, close, submit } = useModalForm(emit)

// ── Remote data ───────────────────────────────────────────────────────────────
const inventories = ref<InventoryLedger[]>([])
const customers = ref<Customer[]>([])
const products = ref<Product[]>([])
const loadingKeys = reactive({ inventories: false, customers: false, products: false })
const loadingStock = ref(false)
const dataLoading = computed(() => Object.values(loadingKeys).some(Boolean))

async function load<T>(key: keyof typeof loadingKeys, fetcher: () => Promise<{
  results?: T[]
}>, target: ReturnType<typeof ref>): Promise<void> {
  loadingKeys[key] = true
  try {
    target.value = (await fetcher()).results ?? []
  } catch {
    toast.error(`Failed to load ${key}`)
  } finally {
    loadingKeys[key] = false
  }
}

const inventoriesOptions = computed(() => inventories.value.map(i => ({
  value: i.id,
  label: i.inventory_name ?? 'Unknown'
})))
const customersOptions = computed(() => customers.value.map(c => ({
  value: c.id,
  label: c.name ?? 'Unknown'
})))

// ── Inventory-change guard ────────────────────────────────────────────────────
const showInventoryWarning = ref(false)
const pendingInventoryId = ref<number | null>(null)
const prevInventoryId = ref<number | null>(null)
const hasProducts = computed(() => form.items.some(i => i.product !== ''))

function handleInventoryChange(newId: number | null) {
  if (!hasProducts.value || !prevInventoryId.value) {
    prevInventoryId.value = newId
    return
  }
  pendingInventoryId.value = newId
  form.inventory_id = prevInventoryId.value   // revert visually
  showInventoryWarning.value = true
}

function confirmInventoryChange() {
  form.items = [EMPTY_ITEM()]
  form.inventory_id = pendingInventoryId.value
  prevInventoryId.value = pendingInventoryId.value
  showInventoryWarning.value = false
  pendingInventoryId.value = null
  toast.info('Products cleared. Please select products again.')
}

function cancelInventoryChange() {
  showInventoryWarning.value = false
  pendingInventoryId.value = null
}

// ── Form ──────────────────────────────────────────────────────────────────────
const form = reactive(new Form(
  {
    inventory_id: null,
    customer_id: null,
    sale_date: today(),
    payment_method: 'CASH',
    payment_status: 'FULL',
    items: [EMPTY_ITEM()],
    subtotal: 0,
    discount: 0,
    total: 0,
    paid_amount: 0
  },
  { resetOnSuccess: false, http: api }
))
const isEdit = computed(() => props.isEdit || !!props.sales)

// ── Computed ─────────────────────────────────────────────────────────────────
const subtotal = computed(() => form.items.reduce((s, i) => s + (i.quantity || 0) * (i.price || 0), 0))
const totalAmount = computed(() => Math.max(0, subtotal.value - (parseFloat(String(form.discount)) || 0)))
const remainingBalance = computed(() => Math.max(0, totalAmount.value - (parseFloat(String(form.paid_amount)) || 0)))
const showAmountPaid = computed(() => form.payment_status === 'PARTIAL')
const isSaleFormLocked = computed(() => !form.customer_id || !form.inventory_id)
const isSubmitDisabled = computed(() =>
  loadingStock.value || !form.inventory_id || !form.customer_id || !form.sale_date ||
  form.items.every(i => !i.product) || form.items.some(i => i.quantity <= 0)
)
const fmt = (n: number) => n.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')

// ── Items ─────────────────────────────────────────────────────────────────────
const addItem = () => form.items.push(EMPTY_ITEM())
const removeItem = (i: number) => {
  if (form.items.length > 1) form.items.splice(i, 1)
}

const onProductSelect = async (item: any) => {
  item.available_stock = 0
  if (!form.inventory_id || !item.product) return
  loadingStock.value = true
  try {
    const res = await ProductInventoryService.getStock(Number(item.product), Number(form.inventory_id))
    item.available_stock = res.results?.[0]?.inventories?.[0]?.quantity ?? 0
    if (item.quantity > item.available_stock) item.quantity = item.available_stock
  } catch {
    item.available_stock = 0
  } finally {
    loadingStock.value = false
  }
}

// ── Watchers ──────────────────────────────────────────────────────────────────
watch(subtotal, v => {
  form.subtotal = v
  form.total = totalAmount.value
})

watch(() => form.payment_status, s => {
  if (s === 'FULL') form.paid_amount = totalAmount.value
  else if (s === 'PENDING') form.paid_amount = 0
  else if (s === 'PARTIAL' && !form.paid_amount) form.paid_amount = 0
})
watch(totalAmount, t => {
  if (!isEdit.value && form.payment_status === 'FULL') form.paid_amount = t
})

watch(() => props.sales, async (s) => {
  if (s) {
    form.populate({
      inventory_id: s.inventory ?? null,
      customer_id: s.customer ?? null,
      sale_date: s.sale_date ?? today(),
      payment_method: s.payment_method ?? 'CASH',
      payment_status: s.payment_status ?? 'FULL',
      items: s.items?.map(i => ({
        product: i.product ?? '',
        quantity: i.quantity ?? 1,
        price: i.price ?? 0,
        available_stock: 0
      })) ?? [EMPTY_ITEM()],
      subtotal: s.subtotal ?? 0,
      discount: s.discount ?? 0,
      total: s.total ?? 0,
      paid_amount: s.amount_paid ?? 0
    })
    prevInventoryId.value = s.inventory ?? null
    await new Promise(r => setTimeout(r, 100))
    if (form.inventory_id && form.items.length) {
      loadingStock.value = true
      try {
        for (const item of form.items) if (item.product) await onProductSelect(item)
      } finally {
        loadingStock.value = false
      }
    }
  } else {
    form.reset()
    form.sale_date = today()
    form.items = [EMPTY_ITEM()]
    form.payment_method = 'CASH'
    form.payment_status = 'FULL'
    prevInventoryId.value = null
  }
}, { immediate: true })

// ── Submit ────────────────────────────────────────────────────────────────────
const save = () => submit(async () => {
  const validItems = form.items.filter(i => i.product && i.quantity > 0)
  if (!validItems.length) throw new Error('Please add at least one product to the sale')

  const mapItems = (items: typeof validItems) =>
    items.map(i => ({ product: i.product, quantity: i.quantity, price: i.price }))

  const payload: any = {
    inventory: form.inventory_id,
    customer: form.customer_id,
    sale_date: form.sale_date,
    items: mapItems(validItems),
    subtotal: form.subtotal,
    discount: form.discount,
    total: totalAmount.value
  }

  if (!isEdit.value) {
    payload.payment_status = form.payment_status
    payload.payment_method = form.payment_method
    payload.amount_paid = form.payment_status === 'FULL' ? totalAmount.value
      : form.payment_status === 'PENDING' ? 0
        : form.paid_amount
  }

  const result = isEdit.value && props.sales
    ? await SalesService.update(props.sales.id, payload)
    : await SalesService.create(payload)

  emit('save', result)
  close()
}, form, 'Sale')

// ── Init ──────────────────────────────────────────────────────────────────────
onMounted(() => {
  openModal()
  load('inventories', () => InventoryLedgerService.getAll({
    page_size: 100,
    ordering: 'inventory_name'
  }), inventories)
  load('customers', () => CustomerService.getAll({ page_size: 100, ordering: 'name' }), customers)
  load('products', () => ProductCatalogService.getAll({
    page_size: 100,
    ordering: 'name'
  }), products)
})
</script>

<style scoped>
.tabular-nums {
  font-variant-numeric: tabular-nums;
}
</style>

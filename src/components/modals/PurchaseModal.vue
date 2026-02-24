<template>
  <AppModal
    :title="isEdit ? 'Edit Purchase' : 'Create Purchase'"
    :show="show"
    max-width="max-w-3xl"
    max-height="max-h-[85vh]"
    :disabled="processing"
    no-padding
    @close="close()"
  >
    <!-- Loading -->
    <div v-if="dataLoading" class="flex items-center justify-center p-12">
      <div class="text-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
        <p class="text-gray-600 dark:text-gray-400">Loading data…</p>
      </div>
    </div>

    <form v-else @submit.prevent="save" class="p-6 space-y-6">

      <!-- Consumed warning -->
      <div v-if="isEdit && props.purchase?.is_consumed"
           class="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex items-start gap-3">
        <svg class="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="currentColor"
             viewBox="0 0 20 20">
          <path fill-rule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clip-rule="evenodd" />
        </svg>
        <div>
          <p class="text-sm font-semibold text-amber-800 dark:text-amber-200">Read-only — Stock
            Sold</p>
          <p class="text-xs text-amber-700 dark:text-amber-300 mt-0.5">Items from this purchase have
            been used in sales. Edit is locked.</p>
        </div>
      </div>

      <!-- Non-field error -->
      <div v-if="form.errors.has('non_field_errors')"
           class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-sm text-red-800 dark:text-red-200">
        {{ form.getError('non_field_errors') }}
      </div>

      <!-- Supplier & Inventory -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SelectableInput label="Supplier" v-model="form.supplier" :options="suppliers" required
                         :error="form.getError('supplier')" :loading="processing" />
        <SelectableInput label="Inventory" v-model="form.inventory" :options="inventories" required
                         :error="form.getError('inventory')" :loading="processing" />
      </div>

      <!-- Items (locked until supplier+inventory chosen) -->
      <div
        :class="['transition-all duration-300', isFormLocked ? 'opacity-50 pointer-events-none' : '']">
        <ItemTable title="Purchase Items" :items="form.items" :show-stock="false"
                   :products="products" :disabled="processing" @add="addItem" @remove="removeItem"
                   @product-change="() => {}">
          <template #icon>
            <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor"
                 viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </template>
        </ItemTable>

        <p v-if="form.hasError('items')" class="mt-2 text-xs text-red-600 dark:text-red-400">
          {{ form.getError('items') }}</p>

        <div class="mt-5 space-y-4">
          <BaseInput label="Invoice Number" v-model="form.invoice_number"
                     placeholder="Enter invoice number" :disabled="processing"
                     :error="form.getError('invoice_number')" />
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Purchase
                Date <span class="text-red-500">*</span></label>
              <BaseDateInput v-model="form.purchase_date" :disabled="processing"
                             :error="form.getError('purchase_date')" />
            </div>
            <BaseInput label="Discount (Rs.)" type="number" v-model="form.discount"
                       placeholder="0.00" :min="0" step="0.01" :disabled="processing"
                       :error="form.getError('discount')" />
          </div>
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
          <div v-if="showAmountPaid" class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Paid
                Amount <span class="text-red-500">*</span></label>
              <div class="relative">
                <span
                  class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">Rs</span>
                <input type="number" v-model.number="form.amount_paid"
                       class="w-full pl-10 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                       placeholder="0.00" min="0" step="0.01" :max="totalAmount"
                       :disabled="processing" />
              </div>
              <p class="mt-1 text-xs text-gray-500">Maximum: Rs {{ fmt(totalAmount) }}</p>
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

        <!-- Attachments -->
        <div class="border-t dark:border-gray-700 pt-6 mt-6">
          <label
            class="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor"
                 viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
            Attachments <span class="text-xs font-normal text-gray-400">(Optional)</span>
          </label>
          <div
            class="relative border-2 border-dashed rounded-lg transition-all duration-200 cursor-pointer"
            :class="isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10' : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-gray-700/20'"
            @click="fileInputRef?.click()"
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @drop.prevent="onDrop"
          >
            <input ref="fileInputRef" type="file" class="hidden" multiple
                   accept="image/*,.pdf,.doc,.docx,.xls,.xlsx" @change="onFileChange"
                   :disabled="processing" />
            <div
              class="flex flex-col items-center justify-center py-8 px-4 text-center pointer-events-none">
              <div
                class="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-3">
                <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none"
                     stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <p class="text-sm font-medium text-gray-700 dark:text-gray-300">Drop files here or
                <span class="text-blue-600 dark:text-blue-400">click to browse</span></p>
              <p class="text-xs text-gray-400 mt-1">Images, PDF, Word, Excel — max 10MB each</p>
            </div>
          </div>
          <p v-if="attachmentError" class="mt-2 text-xs text-red-600 dark:text-red-400">
            {{ attachmentError }}</p>

          <div v-if="selectedFiles.length" class="mt-3 space-y-2">
            <div class="flex items-center justify-between mb-1">
              <span
                class="text-xs font-medium text-gray-600 dark:text-gray-400">Selected Files ({{ selectedFiles.length
                }})</span>
              <button type="button" @click="selectedFiles = []; attachmentError = ''"
                      class="text-xs text-red-600 hover:text-red-700 font-medium"
                      :disabled="processing">Clear All
              </button>
            </div>
            <div v-for="(file, i) in selectedFiles" :key="i"
                 class="flex items-center gap-3 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2">
              <svg class="w-5 h-5 flex-shrink-0"
                   :class="file.type.startsWith('image/') ? 'text-blue-500' : 'text-gray-400'"
                   fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd"
                      d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                      clip-rule="evenodd" />
              </svg>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                  {{ file.name }}</p>
                <p class="text-xs text-gray-500">{{ fmtSize(file.size) }}</p>
              </div>
              <button type="button" @click="selectedFiles.splice(i,1)"
                      class="p-1 rounded text-gray-400 hover:text-red-600 transition-colors"
                      :disabled="processing">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Summary -->
        <div class="border-t dark:border-gray-700 pt-4 mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            class="flex justify-between items-center py-2 px-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Subtotal:</span>
            <span class="text-base font-semibold tabular-nums">Rs {{ fmt(subtotal) }}</span>
          </div>
          <div
            class="flex justify-between items-center py-2 px-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-2 border-blue-200 dark:border-blue-800">
            <span class="text-sm font-bold text-blue-700 dark:text-blue-300">Total:</span>
            <span
              class="text-lg font-bold text-blue-700 dark:text-blue-300 tabular-nums">Rs {{ fmt(totalAmount)
              }}</span>
          </div>
        </div>
      </div>
    </form>

    <template #footer>
      <div class="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
        <BaseButton variant="outline" :disabled="processing" @click="close()">Cancel</BaseButton>
        <BaseButton variant="primary" :loading="processing" :disabled="isSubmitDisabled" fullWidth
                    @click="save">
          {{ isEdit ? 'Update Purchase' : 'Create Purchase' }}
        </BaseButton>
      </div>
    </template>
  </AppModal>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted, computed } from 'vue'
import type { Purchase, Supplier, Inventory, ProductCatalog } from '@/types/api'
import Form from '@/utils/form'
import api from '@/api'
import { PurchaseService } from '@/services/PurchaseService'
import { SupplierService } from '@/services/SupplierManagmentService'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'
import { ProductCatalogService } from '@/services/ProductCatalogService'
import { useModalForm } from '@/composables/useModalForm'
import { useToast } from '@/composables/useToast'
import AppModal from '@/components/common/AppModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseDateInput from '@/components/common/BaseDateInput.vue'
import ItemTable from '@/components/common/ItemTable.vue'
import SelectableInput from '@/components/common/SelectableInput.vue'

// ── Constants ────────────────────────────────────────────────────────────────
const PAYMENT_STATUS_OPTIONS = [
  { value: 'FULL', label: 'Full Payment' },
  { value: 'PARTIAL', label: 'Partial Payment' },
  { value: 'PENDING', label: 'Pending' }
]
const PAYMENT_METHOD_OPTIONS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'CARD', label: 'Card' },
  { value: 'CHEQUE', label: 'Cheque' },
  { value: 'OTHER', label: 'Other' }
]
const EMPTY_ITEM = () => ({ product: null, quantity: 1, price: 0 })
const today = () => new Date().toISOString().split('T')[0]

// ── Props / emits ─────────────────────────────────────────────────────────────
const props = defineProps<{ purchase?: Purchase | null; isEdit?: boolean }>()
const emit = defineEmits<{ close: []; save: [data: Purchase] }>()

const toast = useToast()
const { processing, show, openModal, close, submit } = useModalForm(emit)

// ── Remote data ───────────────────────────────────────────────────────────────
const suppliers = ref<Supplier[]>([])
const inventories = ref<Inventory[]>([])
const products = ref<ProductCatalog[]>([])
const loadingKeys = reactive({ suppliers: false, inventories: false, products: false })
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

// ── Attachments ───────────────────────────────────────────────────────────────
const selectedFiles = ref<File[]>([])
const fileInputRef = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const attachmentError = ref('')

const MAX = 10 * 1024 * 1024

function addFiles(files: File[]) {
  const oversize = files.find(f => f.size > MAX)
  if (oversize) {
    attachmentError.value = `${oversize.name} exceeds 10MB`
    return
  }
  selectedFiles.value = [...selectedFiles.value, ...files]
  attachmentError.value = ''
}

const onFileChange = (e: Event) => {
  addFiles(Array.from((e.target as HTMLInputElement).files ?? []));
  (e.target as HTMLInputElement).value = ''
}
const onDrop = (e: DragEvent) => {
  isDragging.value = false
  addFiles(Array.from(e.dataTransfer?.files ?? []))
}
const fmtSize = (b: number) => {
  if (!b) return '0 Bytes'
  const i = Math.floor(Math.log(b) / Math.log(1024))
  return `${Math.round(b / 1024 ** i * 100) / 100} ${['Bytes', 'KB', 'MB', 'GB'][i]}`
}

// ── Form ──────────────────────────────────────────────────────────────────────
const form = reactive(new Form(
  {
    supplier: null,
    inventory: null,
    purchase_date: today(),
    invoice_number: '',
    items: [EMPTY_ITEM()],
    discount: 0,
    payment_method: 'CASH',
    payment_status: 'FULL',
    amount_paid: 0
  },
  { resetOnSuccess: false, http: api }
))

const isEdit = computed(() => props.isEdit || !!props.purchase)

// ── Computed ─────────────────────────────────────────────────────────────────
const subtotal = computed(() => form.items.reduce((s, i) => s + (i.quantity || 0) * (i.price || 0), 0))
const totalAmount = computed(() => Math.max(0, subtotal.value - (parseFloat(String(form.discount)) || 0)))
const remainingBalance = computed(() => Math.max(0, totalAmount.value - (parseFloat(String(form.amount_paid)) || 0)))
const showAmountPaid = computed(() => ['PARTIAL', 'PENDING'].includes(form.payment_status))
const isFormLocked = computed(() => !form.supplier || !form.inventory)
const isSubmitDisabled = computed(() =>
  (isEdit.value && props.purchase?.is_consumed) ||
  !form.supplier || !form.inventory || !form.purchase_date ||
  form.items.every(i => !i.product) || form.items.some(i => i.quantity <= 0) || processing.value
)
const fmt = (n: number) => n.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')

// ── Items ─────────────────────────────────────────────────────────────────────
const addItem = () => form.items.push(EMPTY_ITEM())
const removeItem = (i: number) => {
  if (form.items.length > 1) form.items.splice(i, 1)
}

// ── Watchers ──────────────────────────────────────────────────────────────────
watch(() => form.payment_status, s => {
  if (s === 'FULL') form.amount_paid = totalAmount.value
  else if (s === 'PENDING') form.amount_paid = 0
})
watch(totalAmount, t => {
  if (form.payment_status === 'FULL') form.amount_paid = t
})

watch(() => props.purchase, (p) => {
  if (p) {
    form.populate({
      supplier: p.supplier ?? null, inventory: p.inventory ?? null,
      purchase_date: p.purchase_date ?? today(), invoice_number: p.invoice_number ?? '',
      items: p.items?.map(i => ({
        product: i.product ?? null,
        quantity: i.quantity ?? 1,
        price: Number(i.price) || 0
      })) ?? [EMPTY_ITEM()],
      discount: p.discount ?? 0, payment_method: p.payment_method ?? 'CASH',
      payment_status: p.payment_status ?? 'FULL', amount_paid: p.amount_paid ?? 0
    })
  } else {
    form.reset()
    form.purchase_date = today()
    form.items = [EMPTY_ITEM()]
    form.payment_method = 'CASH'
    form.payment_status = 'FULL'
    selectedFiles.value = []
  }
}, { immediate: true })

// ── Submit ────────────────────────────────────────────────────────────────────
const save = () => submit(async () => {
  const validItems = form.items.filter(i => i.product && i.quantity > 0)
  if (!validItems.length) throw new Error('Please add at least one product.')

  const mapItems = (items: typeof validItems) =>
    items.map(i => ({ product: i.product, quantity: i.quantity, price: i.price }))

  let result: Purchase

  if (isEdit.value && props.purchase) {
    if (selectedFiles.value.length) {
      const fd = buildFD({
        supplier: form.supplier,
        inventory: form.inventory,
        purchase_date: form.purchase_date,
        invoice_number: form.invoice_number ?? '',
        discount: form.discount,
        items: JSON.stringify(mapItems(validItems))
      })
      selectedFiles.value.forEach((f, idx) => fd.append(`attachments[${idx}]file`, f))
      result = await PurchaseService.updateWithAttachments(props.purchase.id, fd)
    } else {
      result = await PurchaseService.update(props.purchase.id, {
        supplier: form.supplier,
        inventory: form.inventory,
        purchase_date: form.purchase_date,
        invoice_number: form.invoice_number,
        discount: form.discount,
        items: mapItems(validItems)
      })
    }
  } else {
    const fd = buildFD({
      supplier: form.supplier,
      inventory: form.inventory,
      purchase_date: form.purchase_date,
      invoice_number: form.invoice_number ?? '',
      discount: form.discount,
      items: JSON.stringify(mapItems(validItems)),
      payment_status: form.payment_status,
      payment_method: form.payment_method
    })
    if (form.payment_status === 'PARTIAL') fd.append('amount_paid', String(form.amount_paid))
    else if (form.payment_status === 'FULL') fd.append('amount_paid', String(totalAmount.value))
    selectedFiles.value.forEach((f, idx) => fd.append(`attachments[${idx}]file`, f))
    result = await PurchaseService.createWithAttachments(fd)
  }

  emit('save', result)
  close()
}, form, 'Purchase')

function buildFD(fields: Record<string, any>) {
  const fd = new FormData()
  Object.entries(fields).forEach(([k, v]) => fd.append(k, String(v ?? '')))
  return fd
}

// ── Init ──────────────────────────────────────────────────────────────────────
onMounted(() => {
  openModal()
  load('suppliers', () => SupplierService.getAll({ page_size: 100, ordering: 'name' }), suppliers)
  load('inventories', () => InventoryLedgerService.getAll({
    page_size: 100,
    ordering: 'inventory_name'
  }), inventories)
  load('products', () => ProductCatalogService.getAll({
    page_size: 100,
    ordering: 'product_name'
  }), products)
})
</script>

<style scoped>
.tabular-nums {
  font-variant-numeric: tabular-nums;
}
</style>

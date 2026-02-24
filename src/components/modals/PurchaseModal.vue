<template>
  <div class="fixed inset-0 z-50 overflow-y-auto">

    <!-- Backdrop -->
    <Transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="show" class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm"
           @click="handleClose"></div>
    </Transition>

    <!-- Modal -->
    <div class="flex min-h-full items-center justify-center p-4 sm:p-6">
      <Transition
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 scale-95 translate-y-4"
        enter-to-class="opacity-100 scale-100 translate-y-0"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 scale-100 translate-y-0"
        leave-to-class="opacity-0 scale-95 translate-y-4"
      >
        <div
          v-if="show"
          class="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[85vh] overflow-hidden flex flex-col"
        >
          <!-- Header -->
          <div
            class="sticky top-0 z-10 bg-white dark:bg-gray-800 px-6 py-4 border-b dark:border-gray-700 rounded-t-lg flex justify-between items-center">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
              {{ isEdit ? 'Edit Purchase' : 'Create Purchase' }}
            </h3>
            <button
              @click="handleClose"
              class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
              :disabled="form.processing"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Loading -->
          <div
            v-if="loading.inventories || loading.suppliers || loading.products"
            class="flex-1 flex items-center justify-center p-12"
          >
            <div class="text-center">
              <div
                class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p class="text-gray-600 dark:text-gray-400">Loading data...</p>
            </div>
          </div>

          <!-- Form -->
          <form v-else @submit.prevent="handleSubmit" class="flex-1 overflow-y-auto p-6 space-y-6">

            <!-- Consumed warning -->
            <div
              v-if="isEdit && props.purchase?.is_consumed"
              class="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex items-start gap-3"
            >
              <svg class="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="currentColor"
                   viewBox="0 0 20 20">
                <path fill-rule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clip-rule="evenodd" />
              </svg>
              <div>
                <p class="text-sm font-semibold text-amber-800 dark:text-amber-200">Read-only —
                  Stock Sold</p>
                <p class="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                  Items from this purchase have been used in sales. Edit is locked to preserve
                  inventory integrity.
                </p>
              </div>
            </div>

            <!-- Non-field error -->
            <div
              v-if="form.errors.has('non_field_errors')"
              class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3"
            >
              <svg class="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" fill="none"
                   stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p class="text-sm font-medium text-red-800 dark:text-red-200">
                {{ form.getError('non_field_errors') }}
              </p>
            </div>

            <!-- Supplier & Inventory -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SelectableInput
                label="Supplier"
                v-model="form.supplier"
                :options="suppliers"
                :error="form.getError('supplier')"
                required
                :loading="form.processing"
              />
              <SelectableInput
                label="Inventory"
                v-model="form.inventory"
                :options="inventories"
                :error="form.getError('inventory')"
                required
                :loading="form.processing"
              />
            </div>

            <!-- Items section -->
            <div
              :class="['transition-all duration-300', isFormLocked ? 'opacity-50 pointer-events-none' : 'opacity-100']">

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
                <template #icon>
                  <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none"
                       stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </template>
              </ItemTable>

              <p v-if="form.hasError('items')"
                 class="mt-2 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clip-rule="evenodd" />
                </svg>
                {{ form.getError('items') }}
              </p>

              <!-- Invoice Number -->
              <div class="mt-5">
                <BaseInput
                  label="Invoice Number"
                  v-model="form.invoice_number"
                  placeholder="Enter invoice number"
                  :disabled="form.processing"
                  :error="form.getError('invoice_number')"
                />
              </div>

              <!-- Purchase Date & Discount -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                <!-- Purchase Date -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Purchase Date <span class="text-red-500">*</span>
                  </label>
                  <BaseDateInput
                    v-model="form.purchase_date"
                    :disabled="form.processing"
                    :error="form.getError('purchase_date')"
                  />
                </div>

                <!-- Discount -->
                <BaseInput
                  label="Discount (Rs.)"
                  type="number"
                  v-model="form.discount"
                  placeholder="0.00"
                  :min="0"
                  step="0.01"
                  :disabled="form.processing"
                  :error="form.getError('discount')"
                />
              </div>

              <!-- Payment Status & Method (create only) -->
              <div v-if="!isEdit" class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <BaseSelect
                  label="Payment Status"
                  v-model="form.payment_status"
                  :options="paymentStatusOptions"
                  required
                  :error="form.getError('payment_status')"
                />

                <Transition
                  enter-active-class="transition-all duration-300 ease-out"
                  enter-from-class="opacity-0 -translate-x-4"
                  enter-to-class="opacity-100 translate-x-0"
                  leave-active-class="transition-all duration-200 ease-in"
                  leave-from-class="opacity-100 translate-x-0"
                  leave-to-class="opacity-0 -translate-x-4"
                >
                  <BaseSelect
                    label="Payment Method"
                    v-model="form.payment_method"
                    :options="paymentMethodOptions"
                    required
                    :error="form.getError('payment_method')"
                  />
                </Transition>
              </div>

              <!-- Amount Paid (animated) -->
              <Transition
                enter-active-class="transition-all duration-300 ease-out"
                enter-from-class="opacity-0 scale-95 -translate-y-2"
                enter-to-class="opacity-100 scale-100 translate-y-0"
                leave-active-class="transition-all duration-200 ease-in"
                leave-from-class="opacity-100 scale-100 translate-y-0"
                leave-to-class="opacity-0 scale-95 -translate-y-2"
              >
                <div v-if="showAmountPaidField" class="mt-4">
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- Paid Amount -->
                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Paid Amount <span class="text-red-500">*</span>
                      </label>
                      <div class="relative">
                        <span
                          class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 text-sm">Rs</span>
                        <input
                          type="number"
                          v-model.number="form.amount_paid"
                          class="w-full pl-10 pr-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors border-gray-300"
                          placeholder="0.00"
                          min="0"
                          step="0.01"
                          :max="totalAmount"
                          :disabled="form.processing"
                        />
                      </div>
                      <p v-if="form.hasError('amount_paid')"
                         class="mt-1 text-xs text-red-600 dark:text-red-400">
                        {{ form.getError('amount_paid') }}
                      </p>
                      <p v-else class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Maximum: Rs {{ formatCurrency(totalAmount) }}
                      </p>
                    </div>

                    <!-- Remaining (PARTIAL only) -->
                    <Transition
                      enter-active-class="transition-all duration-300 ease-out"
                      enter-from-class="opacity-0 translate-x-4"
                      enter-to-class="opacity-100 translate-x-0"
                      leave-active-class="transition-all duration-200 ease-in"
                      leave-from-class="opacity-100 translate-x-0"
                      leave-to-class="opacity-0 translate-x-4"
                    >
                      <div v-if="form.payment_status === 'PARTIAL'" class="flex items-end mb-4">
                        <div
                          class="w-full bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg px-4 py-2.5">
                          <div class="flex justify-between items-center">
                            <span class="text-sm font-medium text-amber-700 dark:text-amber-300">Remaining:</span>
                            <span
                              class="text-base font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                              Rs {{ formatCurrency(remainingBalance) }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Transition>
                  </div>
                </div>
              </Transition>

              <!-- Attachments -->
              <div class="border-t dark:border-gray-700 pt-6 mt-6">
                <div class="mb-4">
                  <label
                    class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                    <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none"
                         stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                    </svg>
                    Attachments
                    <span
                      class="text-xs font-normal text-gray-400 dark:text-gray-500">(Optional)</span>
                  </label>

                  <div
                    class="relative border-2 border-dashed rounded-lg transition-all duration-200 cursor-pointer"
                    :class="isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10' : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-gray-700/20'"
                    @click="fileInputRef?.click()"
                    @dragover.prevent="isDragging = true"
                    @dragleave.prevent="isDragging = false"
                    @drop.prevent="handleDrop"
                  >
                    <input
                      ref="fileInputRef"
                      type="file"
                      class="hidden"
                      multiple
                      accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                      @change="handleFileChange"
                      :disabled="form.processing"
                    />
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
                      <p class="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Drop files here or <span class="text-blue-600 dark:text-blue-400">click to browse</span>
                      </p>
                      <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">Images, PDF, Word,
                        Excel — max 10MB each</p>
                    </div>
                  </div>

                  <p v-if="attachmentError"
                     class="mt-2 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                    <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                            clip-rule="evenodd" />
                    </svg>
                    {{ attachmentError }}
                  </p>
                </div>

                <!-- File list -->
                <div v-if="selectedFiles.length" class="space-y-2">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-medium text-gray-600 dark:text-gray-400">Selected Files ({{ selectedFiles.length
                      }})</span>
                    <button type="button" @click="clearAllFiles"
                            class="text-xs text-red-600 hover:text-red-700 dark:text-red-400 font-medium"
                            :disabled="form.processing">
                      Clear All
                    </button>
                  </div>
                  <div
                    v-for="(file, index) in selectedFiles"
                    :key="index"
                    class="flex items-center gap-3 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2"
                  >
                    <svg v-if="isImageFile(file)" class="w-5 h-5 text-blue-500 flex-shrink-0"
                         fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd"
                            d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                            clip-rule="evenodd" />
                    </svg>
                    <svg v-else class="w-5 h-5 text-gray-400 flex-shrink-0" fill="none"
                         stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <div class="flex-1 min-w-0">
                      <p class="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                        {{ file.name }}</p>
                      <p class="text-xs text-gray-500 dark:text-gray-400">
                        {{ formatFileSize(file.size) }}</p>
                    </div>
                    <button type="button" @click="removeFile(index)"
                            class="flex-shrink-0 p-1 rounded text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                            :disabled="form.processing">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                              d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Summary -->
              <div class="border-t dark:border-gray-700 pt-4 mt-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div
                    class="flex justify-between items-center py-2 px-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <span
                      class="text-sm font-medium text-gray-700 dark:text-gray-300">Subtotal:</span>
                    <span
                      class="text-base font-semibold text-gray-900 dark:text-white tabular-nums">Rs {{ formatCurrency(subtotal)
                      }}</span>
                  </div>
                  <div
                    class="flex justify-between items-center py-2 px-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-2 border-blue-200 dark:border-blue-800">
                    <span class="text-sm font-bold text-blue-700 dark:text-blue-300">Total:</span>
                    <span class="text-lg font-bold text-blue-700 dark:text-blue-300 tabular-nums">Rs {{ formatCurrency(totalAmount)
                      }}</span>
                  </div>
                </div>
              </div>
            </div>
          </form>

          <!-- Footer -->
          <div
            class="sticky bottom-0 bg-white dark:bg-gray-800 px-6 py-4 border-t dark:border-gray-700 rounded-b-lg flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
            <BaseButton variant="outline" @click="handleClose" :disabled="form.processing">Cancel
            </BaseButton>
            <BaseButton
              type="submit"
              :loading="form.processing"
              :disabled="isSubmitDisabled"
              variant="primary"
              fullWidth
              @click="handleSubmit"
            >
              {{ isEdit ? 'Update Purchase' : 'Create Purchase' }}
            </BaseButton>
          </div>
        </div>
      </Transition>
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
import BaseInput from '../common/BaseInput.vue'
import BaseSelect from '../common/BaseSelect.vue'
import ItemTable from '../common/ItemTable.vue'
import SelectableInput from '../common/SelectableInput.vue'
import BaseButton from '../common/BaseButton.vue'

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

// ── Static option lists ──────────────────────────────────────────────────────
const paymentStatusOptions = [
  { value: 'FULL', label: 'Full Payment' },
  { value: 'PARTIAL', label: 'Partial Payment' },
  { value: 'PENDING', label: 'Pending' }
]

const paymentMethodOptions = [
  { value: 'CASH', label: 'Cash' },
  { value: 'CARD', label: 'Card' },
  { value: 'CHEQUE', label: 'Cheque' },
  { value: 'OTHER', label: 'Other' }
]

// ── State ────────────────────────────────────────────────────────────────────
const show = ref(false)
const suppliers = ref<Supplier[]>([])
const inventories = ref<Inventory[]>([])
const products = ref<ProductCatalog[]>([])
const loading = ref({ suppliers: false, inventories: false, products: false })

const selectedFiles = ref<File[]>([])
const fileInputRef = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const attachmentError = ref('')

// ── Form ─────────────────────────────────────────────────────────────────────
const form = reactive(
  new Form(
    {
      supplier: null,
      inventory: null,
      purchase_date: new Date().toISOString().split('T')[0],
      invoice_number: '',
      items: [{ product: null, quantity: 1, price: 0 }],
      discount: 0,
      payment_method: 'CASH',
      payment_status: 'FULL',
      amount_paid: 0
    },
    { resetOnSuccess: false, http: api }
  )
)

const isEdit = computed(() => props.isEdit || !!props.purchase)

// ── Computed ─────────────────────────────────────────────────────────────────
const subtotal = computed(() =>
  form.items.reduce((sum, item) => sum + (item.quantity || 0) * (item.price || 0), 0)
)

const totalAmount = computed(() => {
  const discount = parseFloat(form.discount?.toString()) || 0
  return Math.max(0, subtotal.value - discount)
})

const remainingBalance = computed(() => {
  const paid = parseFloat(form.amount_paid?.toString()) || 0
  return Math.max(0, totalAmount.value - paid)
})

const showAmountPaidField = computed(() =>
  form.payment_status === 'PARTIAL' || form.payment_status === 'PENDING'
)

const isFormLocked = computed(() => !(Boolean(form.supplier) && Boolean(form.inventory)))

const isSubmitDisabled = computed(() => {
  if (isEdit.value && props.purchase?.is_consumed) return true
  return (
    !form.supplier ||
    !form.inventory ||
    !form.purchase_date ||
    form.items.every((item) => !item.product) ||
    form.items.some((item) => item.quantity <= 0) ||
    form.processing
  )
})

// ── Helpers ───────────────────────────────────────────────────────────────────
const formatCurrency = (amount: number) =>
  amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')

const isImageFile = (file: File) => file.type.startsWith('image/')
const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024, sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

// ── Items ─────────────────────────────────────────────────────────────────────
const addItem = () => form.items.push({ product: null, quantity: 1, price: 0 })
const removeItem = (index: number) => {
  if (form.items.length > 1) form.items.splice(index, 1)
}
const onProductSelect = (_item: any) => {
}

// ── Attachments ───────────────────────────────────────────────────────────────
const handleFileChange = (e: Event) => {
  const input = e.target as HTMLInputElement
  if (!input.files) return
  attachmentError.value = ''
  const newFiles = Array.from(input.files)
  const oversize = newFiles.filter((f) => f.size > 10 * 1024 * 1024)
  if (oversize.length) {
    attachmentError.value = `${oversize[0].name} exceeds 10MB limit`
    input.value = ''
    return
  }
  selectedFiles.value = [...selectedFiles.value, ...newFiles]
  input.value = ''
}

const handleDrop = (e: DragEvent) => {
  isDragging.value = false
  const files = e.dataTransfer?.files
  if (!files) return
  attachmentError.value = ''
  const newFiles = Array.from(files)
  const oversize = newFiles.filter((f) => f.size > 10 * 1024 * 1024)
  if (oversize.length) {
    attachmentError.value = `${oversize[0].name} exceeds 10MB limit`
    return
  }
  selectedFiles.value = [...selectedFiles.value, ...newFiles]
}

const removeFile = (index: number) => {
  selectedFiles.value.splice(index, 1)
  attachmentError.value = ''
}
const clearAllFiles = () => {
  selectedFiles.value = []
  attachmentError.value = ''
}

const handleClose = () => {
  if (form.processing) return
  show.value = false
  setTimeout(() => emit('close'), 200)
}

// ── Data fetch ────────────────────────────────────────────────────────────────
const fetchSuppliers = async () => {
  try {
    loading.value.suppliers = true
    const res = await SupplierService.getAll({ page_size: 100, ordering: 'name' })
    suppliers.value = res.results || []
  } catch {
    toast.error('Failed to load suppliers')
  } finally {
    loading.value.suppliers = false
  }
}

const fetchInventories = async () => {
  try {
    loading.value.inventories = true
    const res = await InventoryLedgerService.getAll({ page_size: 100, ordering: 'inventory_name' })
    inventories.value = res.results || []
  } catch {
    toast.error('Failed to load inventories')
  } finally {
    loading.value.inventories = false
  }
}

const fetchProducts = async () => {
  try {
    loading.value.products = true
    const res = await ProductCatalogService.getAll({ page_size: 100, ordering: 'product_name' })
    products.value = res.results || []
  } catch {
    toast.error('Failed to load products')
  } finally {
    loading.value.products = false
  }
}

// ── Watchers ──────────────────────────────────────────────────────────────────
watch(() => form.payment_status, (status) => {
  if (status === 'FULL') form.amount_paid = totalAmount.value
  else if (status === 'PENDING') form.amount_paid = 0
})

watch(totalAmount, (newTotal) => {
  if (form.payment_status === 'FULL') form.amount_paid = newTotal
})

watch(
  () => props.purchase,
  (purchase) => {
    if (purchase) {
      form.populate({
        supplier: purchase.supplier || null,
        inventory: purchase.inventory || null,
        purchase_date: purchase.purchase_date || new Date().toISOString().split('T')[0],
        invoice_number: purchase.invoice_number || '',
        items: purchase.items?.map((item) => ({
          product: item.product || null,
          quantity: item.quantity || 1,
          price: Number(item.price) || 0
        })) || [{ product: null, quantity: 1, price: 0 }],
        discount: purchase.discount || 0,
        payment_method: purchase.payment_method || 'CASH',
        payment_status: purchase.payment_status || 'FULL',
        amount_paid: purchase.amount_paid || 0
      })
    } else {
      form.reset()
      form.purchase_date = new Date().toISOString().split('T')[0]
      form.items = [{ product: null, quantity: 1, price: 0 }]
      form.payment_method = 'CASH'
      form.payment_status = 'FULL'
      selectedFiles.value = []
    }
  },
  { immediate: true }
)

// ── Submit ────────────────────────────────────────────────────────────────────
const handleSubmit = async (): Promise<void> => {
  if (form.processing) return
  try {
    form.errors.clear()
    form.processing = true
    attachmentError.value = ''

    const validItems = form.items.filter((item) => item.product && item.quantity > 0)
    if (validItems.length === 0) {
      toast.error('Please add at least one product to the purchase')
      return
    }

    let result: Purchase

    if (isEdit.value && props.purchase) {
      if (selectedFiles.value.length > 0) {
        const fd = new FormData()
        fd.append('supplier', form.supplier.toString())
        fd.append('inventory', form.inventory.toString())
        fd.append('purchase_date', form.purchase_date)
        fd.append('invoice_number', form.invoice_number || '')
        fd.append('discount', form.discount.toString())
        fd.append('items', JSON.stringify(validItems.map((i) => ({
          product: i.product,
          quantity: i.quantity,
          price: i.price
        }))))
        selectedFiles.value.forEach((file, idx) => fd.append(`attachments[${idx}]file`, file))
        result = await PurchaseService.updateWithAttachments(props.purchase.id, fd)
      } else {
        result = await PurchaseService.update(props.purchase.id, {
          supplier: form.supplier, inventory: form.inventory,
          purchase_date: form.purchase_date, invoice_number: form.invoice_number,
          items: validItems.map((i) => ({
            product: i.product,
            quantity: i.quantity,
            price: i.price
          })),
          discount: form.discount
        })
      }
    } else {
      const fd = new FormData()
      fd.append('supplier', form.supplier.toString())
      fd.append('inventory', form.inventory.toString())
      fd.append('purchase_date', form.purchase_date)
      fd.append('invoice_number', form.invoice_number || '')
      fd.append('discount', form.discount.toString())
      fd.append('items', JSON.stringify(validItems.map((i) => ({
        product: i.product,
        quantity: i.quantity,
        price: i.price
      }))))
      fd.append('payment_status', form.payment_status)
      fd.append('payment_method', form.payment_method)
      if (form.payment_status === 'PARTIAL') fd.append('amount_paid', form.amount_paid.toString())
      else if (form.payment_status === 'FULL') fd.append('amount_paid', totalAmount.value.toString())
      selectedFiles.value.forEach((file, idx) => fd.append(`attachments[${idx}]file`, file))
      result = await PurchaseService.createWithAttachments(fd)
    }

    emit('save', result)
    show.value = false
    setTimeout(() => emit('close'), 200)
  } catch (error: any) {
    if (error.response?.data) {
      const errors = error.response.data
      if (Array.isArray(errors)) {
        toast.error(errors.join(', '))
        return
      }
      form.errors.record(errors)
      if (errors.non_field_errors) toast.error(Array.isArray(errors.non_field_errors) ? errors.non_field_errors.join(', ') : errors.non_field_errors)
      else if (errors.items) toast.error(Array.isArray(errors.items) ? errors.items.join(', ') : errors.items)
      else if (errors.attachments) {
        attachmentError.value = Array.isArray(errors.attachments) ? errors.attachments.join(', ') : errors.attachments
        toast.error(attachmentError.value)
      } else toast.error('Failed to save purchase. Please check the form for errors.')
    } else {
      toast.error('An unexpected error occurred. Please try again.')
    }
  } finally {
    form.processing = false
  }
}

onMounted(() => {
  show.value = true
  fetchSuppliers()
  fetchInventories()
  fetchProducts()
})
</script>

<style scoped>
form::-webkit-scrollbar {
  width: 8px;
}

form::-webkit-scrollbar-track {
  background-color: rgb(243 244 246);
  border-radius: 0.5rem;
}

form::-webkit-scrollbar-thumb {
  background-color: rgb(209 213 219);
  border-radius: 0.5rem;
}

form::-webkit-scrollbar-thumb:hover {
  background-color: rgb(156 163 175);
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}
</style>

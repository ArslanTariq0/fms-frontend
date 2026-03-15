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

    <form v-else @submit.prevent="save" class="divide-y divide-gray-100 dark:divide-gray-700">

      <!-- ── STATUS BANNER (edit only) ─────────────────────────────────────── -->
      <template v-if="isEdit && updateTier">

        <!-- HEADER_ONLY -->
        <div v-if="updateTier.tier === 'HEADER_ONLY'"
             class="mx-6 mt-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl p-4">
          <div class="flex gap-3">
            <div class="flex-shrink-0 w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
              <svg class="w-4 h-4 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-amber-800 dark:text-amber-200">Purchase Partially Locked</p>
              <p class="text-xs text-amber-700 dark:text-amber-300 mt-0.5 leading-relaxed">
                <template v-if="updateTier.allowed_fields.includes('supplier')">
                  Payment activity exists on this record. <strong>Purchase items and pricing are locked</strong> to protect financial integrity.
                  You can still update the supplier, dates, and invoice details below.
                </template>
                <template v-else>
                  Items from this purchase have been sold. <strong>Purchase items, pricing and supplier are locked</strong> to protect stock integrity.
                  You can still update the dates and invoice details below.
                </template>
              </p>
              <div class="mt-2 flex flex-wrap gap-1.5">
                <span v-for="label in headerAllowedPills" :key="label"
                      class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-700">
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
                  {{ label }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- LOCKED -->
        <div v-else-if="updateTier.tier === 'LOCKED'"
             class="mx-6 mt-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl p-4 flex gap-3">
          <div class="flex-shrink-0 w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center">
            <svg class="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
            </svg>
          </div>
          <div>
            <p class="text-sm font-semibold text-red-800 dark:text-red-200">Read-Only — Fully Paid</p>
            <p class="text-xs text-red-700 dark:text-red-300 mt-0.5">This purchase has been fully paid. No edits are permitted.</p>
          </div>
        </div>

      </template>

      <!-- Non-field error -->
      <div v-if="form.errors.has('non_field_errors')"
           class="mx-6 mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-sm text-red-800 dark:text-red-200">
        {{ form.getError('non_field_errors') }}
      </div>

      <!-- ══════════════════════════════════════════════════════════════════════
           SECTION 1 — PURCHASE DETAILS (header fields — editable in HEADER_ONLY)
           ══════════════════════════════════════════════════════════════════════ -->
      <div class="p-6 space-y-4">
        <div class="flex items-center gap-2 mb-1">
          <span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Purchase Details</span>
          <span v-if="isEdit && updateTier?.tier === 'HEADER_ONLY'"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
            <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
            Editable
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseSelect
            label="Supplier" v-model="form.supplier" :options="suppliersOptions"
            placeholder="Select Supplier" required
            :error="form.getError('supplier')"
            :searchApi="searchSuppliers"
            :disabled="!isFieldAllowed('supplier')" />
          <BaseSelect
            label="Inventory" v-model="form.inventory" :options="inventoriesOptions"
            placeholder="Select Inventory" required
            :error="form.getError('inventory')"
             :searchApi="searchInventories"
            :disabled="!isFieldAllowed('inventory')" />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <BaseInput
            label="Invoice Number" v-model="form.invoice_number"
            placeholder="e.g. INV-2024-001"
            :disabled="processing || !isFieldAllowed('invoice_number')"
            :error="form.getError('invoice_number')" />
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Purchase Date <span class="text-red-500">*</span>
            </label>
            <BaseDateInput
              v-model="form.purchase_date"
              :disabled="processing || !isFieldAllowed('purchase_date')"
              :error="form.getError('purchase_date')" />
          </div>
          <BaseInput
            label="Discount (Rs.)" type="number" v-model="form.discount"
            placeholder="0.00" :min="0" step="0.01"
            :disabled="processing || !isFieldAllowed('discount')"
            :error="form.getError('discount')"
            @update:modelValue="onDiscountAmountChange" />
          <BaseInput
            label="Discount (%)" type="number" v-model="discountPercent"
            placeholder="0.00" :min="0" :max="100" step="0.01"
            :disabled="processing || !isFieldAllowed('discount')"
            @update:modelValue="onDiscountPercentChange" />
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════════
           SECTION 2 — PURCHASE ITEMS (locked independently in HEADER_ONLY)
           ══════════════════════════════════════════════════════════════════════ -->
      <div class="p-6">
        <div class="flex items-center gap-2 mb-4">
          <span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Purchase Items</span>
          <span v-if="isEdit && !isFieldAllowed('items')"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-600">
            <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"/>
            </svg>
            Locked
          </span>
        </div>

        <!-- READ-ONLY items view when locked -->
        <div v-if="isEdit && !isFieldAllowed('items')"
             class="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <!-- Lock notice bar -->
          <div class="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-700">
            <svg class="w-4 h-4 text-gray-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"/>
            </svg>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Items are locked because payments have been recorded. Changing quantities or prices would create accounting discrepancies.
            </p>
          </div>
          <!-- Read-only table -->
          <table class="w-full text-sm">
            <thead>
            <tr class="bg-gray-100 dark:bg-gray-700/60 text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              <th class="text-left px-4 py-2.5 font-medium">Product</th>
              <th class="text-right px-4 py-2.5 font-medium">Qty</th>
              <th class="text-right px-4 py-2.5 font-medium">Unit Price</th>
              <th class="text-right px-4 py-2.5 font-medium">Line Total</th>
            </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
            <tr v-for="(item, i) in form.items" :key="i"
                class="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300">
              <td class="px-4 py-3 font-medium">{{ getProductName(item.product) }}</td>
              <td class="px-4 py-3 text-right tabular-nums">{{ item.quantity }}</td>
              <td class="px-4 py-3 text-right tabular-nums">Rs {{ fmt(item.price) }}</td>
              <td class="px-4 py-3 text-right tabular-nums font-semibold">Rs {{ fmt((item.quantity || 0) * (item.price || 0)) }}</td>
            </tr>
            </tbody>
          </table>
        </div>

        <!-- EDITABLE ItemTable (FULL tier or create mode) -->
        <div v-else :class="['transition-all duration-300', (!form.supplier || !form.inventory) ? 'opacity-50 pointer-events-none' : '']">
          <ItemTable
            title="Purchase Items" :items="form.items" :search-products="searchProductsCatalog" :search-suppliers="searchSuppliers" :show-stock="false" :show-expiry="true"
            :products="products" :disabled="processing"
            @add="addItem" @remove="removeItem" @product-change="onProductChange">
            <template #icon>
              <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </template>
          </ItemTable>
          <p v-if="form.hasError('items')" class="mt-2 text-xs text-red-600 dark:text-red-400">{{ form.getError('items') }}</p>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════════
           SECTION 3 — PAYMENT (create only)
           ══════════════════════════════════════════════════════════════════════ -->
      <div v-if="!isEdit" class="p-6 space-y-4">
        <span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 block mb-1">Payment</span>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseSelect label="Payment Status" v-model="form.payment_status"
                      :options="PAYMENT_STATUS_OPTIONS" required :error="form.getError('payment_status')" />
          <BaseSelect label="Payment Method" v-model="form.payment_method" v-if="showPaymentMethod"
                      :options="PAYMENT_METHOD_OPTIONS" required :error="form.getError('payment_method')" />
        </div>
        <Transition enter-active-class="transition-all duration-300 ease-out"
                    enter-from-class="opacity-0 -translate-y-2" enter-to-class="opacity-100 translate-y-0"
                    leave-active-class="transition-all duration-200 ease-in"
                    leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 -translate-y-2">
          <div v-if="showAmountPaid" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Paid Amount <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">Rs</span>
                <input type="number" v-model.number="form.amount_paid"
                       class="w-full pl-10 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                       placeholder="0.00" min="0" step="0.01" :max="totalAmount" :disabled="processing" />
              </div>
              <p class="mt-1 text-xs text-gray-500">Maximum: Rs {{ fmt(totalAmount) }}</p>
            </div>
            <div v-if="form.payment_status === 'PARTIAL'" class="flex items-end mb-1">
              <div class="w-full bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg px-4 py-2.5 flex justify-between">
                <span class="text-sm font-medium text-amber-700 dark:text-amber-300">Remaining:</span>
                <span class="text-base font-bold text-amber-700 dark:text-amber-300 tabular-nums">Rs {{ fmt(remainingBalance) }}</span>
              </div>
            </div>
          </div>
        </Transition>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════════
           SECTION 4 — ATTACHMENTS
           ══════════════════════════════════════════════════════════════════════ -->
      <div class="p-6" v-if="!isEdit">
        <span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 block mb-3">
          Attachments <span class="font-normal normal-case text-gray-400">(Optional)</span>
        </span>
        <div class="relative border-2 border-dashed rounded-xl transition-all duration-200 cursor-pointer"
             :class="isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10' : 'border-gray-200 dark:border-gray-600 hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-gray-700/20'"
             @click="fileInputRef?.click()"
             @dragover.prevent="isDragging = true"
             @dragleave.prevent="isDragging = false"
             @drop.prevent="onDrop">
          <input ref="fileInputRef" type="file" class="hidden" multiple
                 accept="image/*,.pdf,.doc,.docx,.xls,.xlsx" @change="onFileChange" :disabled="processing" />
          <div class="flex flex-col items-center justify-center py-6 px-4 text-center pointer-events-none">
            <svg class="w-8 h-8 text-gray-300 dark:text-gray-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p class="text-sm text-gray-500 dark:text-gray-400">Drop files here or <span class="text-blue-600 dark:text-blue-400 font-medium">click to browse</span></p>
            <p class="text-xs text-gray-400 mt-0.5">Images, PDF, Word, Excel — max 10MB each</p>
          </div>
        </div>
        <p v-if="attachmentError" class="mt-2 text-xs text-red-600 dark:text-red-400">{{ attachmentError }}</p>
        <div v-if="selectedFiles.length" class="mt-3 space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-gray-500 dark:text-gray-400">{{ selectedFiles.length }} file{{ selectedFiles.length > 1 ? 's' : '' }} selected</span>
            <button type="button" @click="selectedFiles = []; attachmentError = ''"
                    class="text-xs text-red-500 hover:text-red-600 font-medium" :disabled="processing">Clear all</button>
          </div>
          <div v-for="(file, i) in selectedFiles" :key="i"
               class="flex items-center gap-3 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2">
            <svg class="w-4 h-4 flex-shrink-0" :class="file.type.startsWith('image/') ? 'text-blue-500' : 'text-gray-400'" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" />
            </svg>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{{ file.name }}</p>
              <p class="text-xs text-gray-400">{{ fmtSize(file.size) }}</p>
            </div>
            <button type="button" @click="selectedFiles.splice(i,1)" class="p-1 rounded text-gray-400 hover:text-red-500 transition-colors" :disabled="processing">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════════
           SECTION 5 — TOTALS SUMMARY
           ══════════════════════════════════════════════════════════════════════ -->
      <div class="p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div class="flex justify-between items-center py-2.5 px-4 bg-gray-50 dark:bg-gray-900/60 rounded-xl border border-gray-100 dark:border-gray-700">
            <span class="text-sm text-gray-500 dark:text-gray-400">Subtotal</span>
            <span class="text-sm font-semibold tabular-nums text-gray-800 dark:text-gray-200">Rs {{ fmt(subtotal) }}</span>
          </div>
          <div class="flex justify-between items-center py-2.5 px-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border-2 border-blue-200 dark:border-blue-800">
            <span class="text-sm font-bold text-blue-700 dark:text-blue-300">Total</span>
            <span class="text-lg font-bold text-blue-700 dark:text-blue-300 tabular-nums">Rs {{ fmt(totalAmount) }}</span>
          </div>
        </div>
        <p v-if="form.hasError('total')" class="mt-1 text-xs text-red-600 dark:text-red-400">{{ form.getError('total') }}</p>
      </div>


    </form>

    <template #footer>
      <div class="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
        <BaseButton variant="outline" :disabled="processing" @click="close()">
          {{ isLocked ? 'Close' : 'Cancel' }}
        </BaseButton>
        <BaseButton v-if="!isLocked" variant="primary" :loading="processing" :disabled="isSubmitDisabled" @click="save">
          {{ isEdit ? 'Update Purchase' : 'Create Purchase' }}
        </BaseButton>
      </div>
    </template>
  </AppModal>

  <!-- Duplicate item dialog -->
  <DuplicateItemDialog
    :show="showDuplicateDialog"
    :data="duplicatePending"
    @merge="mergeDuplicate"
    @keep-separate="dismissDuplicate"
  />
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
import { useItemDuplicates } from '@/composables/useItemDuplicates'
import AppModal from '@/components/common/AppModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseDateInput from '@/components/common/BaseDateInput.vue'
import ItemTable from '@/components/common/ItemTable.vue'
import DuplicateItemDialog from '@/components/common/DuplicateItemDialog.vue'

// ── Types ─────────────────────────────────────────────────────────────────────
interface UpdateTier {
  tier: 'FULL' | 'HEADER_ONLY' | 'LOCKED'
  allowed_fields: string[]
  reasons: string[]
}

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
const EMPTY_ITEM = () => ({ product: null, quantity: 1, price: 0, expiry_date: null as string | null })
const today = () => new Date().toISOString().split('T')[0]

// ── Props / emits ─────────────────────────────────────────────────────────────
const props = defineProps<{ purchase?: Purchase | null; isEdit?: boolean }>()
const emit = defineEmits<{ close: []; save: [data: Purchase] }>()

const toast = useToast()
const { processing, show, openModal, close, submit } = useModalForm(emit)


const products = ref<ProductCatalog[]>([])

const loadingKeys = reactive({ suppliers: false, inventories: false, products: false })
const dataLoading = computed(() => Object.values(loadingKeys).some(Boolean))

const suppliersOptions = ref<any[]>([])
const searchSuppliers = async (query: string = '') => {
  try {
    const params:any = {
      page_size: 5
    }

    if (query) {
      params.search = query
    }

    const res = await SupplierService.getAll(params)

    suppliersOptions.value = res.results.map((s:any) => ({
      value: s.id,
      label: s.name
    }))
  } catch {
    toast.error("Failed to load suppliers")
  }
}
const searchProductsCatalog = async (query: string = '') => {
  try {
    const params: any = { page_size: 20, ordering: 'product_name' }
    if (query) params.search = query
    const res = await ProductCatalogService.getAll(params)
    products.value = res.results ?? []
  } catch {
    toast.error('Failed to load products')
  }
}
const inventoriesOptions = ref<any[]>([])
const searchInventories = async (query: string = '') => {
  try {
    const params:any = {
      page_size: 5
    }

    if (query) {
      params.search = query
    }

    const res = await InventoryLedgerService.getAll(params)

    inventoriesOptions.value = res.results.map((i:any) => ({
      value: i.id,
      label: i.inventory_name
    }))
  } catch {
    toast.error("Failed to load inventories")
  }
}

async function load<T>(key: keyof typeof loadingKeys, fetcher: () => Promise<{ results?: T[] }>, target: ReturnType<typeof ref>): Promise<void> {
  loadingKeys[key] = true
  try {
    target.value = (await fetcher()).results ?? []
  } catch {
    toast.error(`Failed to load ${key}`)
  } finally {
    loadingKeys[key] = false
  }
}

// ── Update tier ───────────────────────────────────────────────────────────────
const FIELD_LABELS: Record<string, string> = {
  supplier: 'Supplier',
  purchase_date: 'Purchase Date',
  invoice_number: 'Invoice Number',
  discount: 'Discount',
}
const updateTier = ref<UpdateTier | null>(null)
const isLocked = computed(() => updateTier.value?.tier === 'LOCKED')
const headerAllowedPills = computed(() =>
  (updateTier.value?.allowed_fields ?? []).filter(f => f in FIELD_LABELS).map(f => FIELD_LABELS[f])
)

function isFieldAllowed(field: string): boolean {
  if (!isEdit.value) return true
  if (!updateTier.value) return true
  if (updateTier.value.tier === 'FULL') return true
  if (updateTier.value.tier === 'LOCKED') return false
  return updateTier.value.allowed_fields.includes(field)
}

function getProductName(productId: any): string {
  const found = products.value.find((p: any) => p.id === productId || p.id === Number(productId)) as any
  if (!found) return `Product #${productId}`
  const name = found.product_name ?? found.name
  return found.sku ? `${name} (${found.sku})` : name
}

// ── Attachments ───────────────────────────────────────────────────────────────
const selectedFiles = ref<File[]>([])
const fileInputRef = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
const attachmentError = ref('')
const MAX = 10 * 1024 * 1024

function addFiles(files: File[]) {
  const oversize = files.find(f => f.size > MAX)
  if (oversize) { attachmentError.value = `${oversize.name} exceeds 10MB`; return }
  selectedFiles.value = [...selectedFiles.value, ...files]
  attachmentError.value = ''
}
const onFileChange = (e: Event) => {
  addFiles(Array.from((e.target as HTMLInputElement).files ?? []));
  (e.target as HTMLInputElement).value = ''
}
const onDrop = (e: DragEvent) => { isDragging.value = false; addFiles(Array.from(e.dataTransfer?.files ?? [])) }
const fmtSize = (b: number) => {
  if (!b) return '0 Bytes'
  const i = Math.floor(Math.log(b) / Math.log(1024))
  return `${Math.round(b / 1024 ** i * 100) / 100} ${['Bytes', 'KB', 'MB', 'GB'][i]}`
}

// ── Form ──────────────────────────────────────────────────────────────────────
const form = reactive(new Form(
  {
    supplier: null, inventory: null,
    purchase_date: today(), invoice_number: '',
    items: [EMPTY_ITEM()], discount: 0,
    payment_method: 'CASH', payment_status: 'FULL', amount_paid: 0
  },
  { resetOnSuccess: false, http: api }
))

const isEdit = computed(() => props.isEdit || !!props.purchase)

// ── Discount sync ────────────────────────────────────────────────────────────
const discountPercent = ref(0)
let _syncingDiscount = false

function onDiscountPercentChange(pct: any) {
  if (_syncingDiscount) return
  _syncingDiscount = true
  const p = parseFloat(String(pct)) || 0
  form.discount = Math.round(subtotal.value * p / 100 * 100) / 100
  _syncingDiscount = false
}

function onDiscountAmountChange(amt: any) {
  if (_syncingDiscount) return
  _syncingDiscount = true
  const a = parseFloat(String(amt)) || 0
  discountPercent.value = subtotal.value > 0 ? Math.round(a / subtotal.value * 10000) / 100 : 0
  _syncingDiscount = false
}

// ── Computed ─────────────────────────────────────────────────────────────────
const subtotal = computed(() => form.items.reduce((s, i) => s + (i.quantity || 0) * (i.price || 0), 0))
const totalAmount = computed(() => Math.max(0, subtotal.value - (parseFloat(String(form.discount)) || 0)))
const remainingBalance = computed(() => Math.max(0, totalAmount.value - (parseFloat(String(form.amount_paid)) || 0)))
const showAmountPaid = computed(() => ['PARTIAL'].includes(form.payment_status))
const showPaymentMethod = computed(() => ['PARTIAL',"FULL"].includes(form.payment_status))
const isSubmitDisabled = computed(() =>
  isLocked.value || !form.supplier || !form.inventory || !form.purchase_date ||
  form.items.every(i => !i.product) || form.items.some(i => i.quantity <= 0) || processing.value
)
const fmt = (n: number) => n.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')

// ── Items ─────────────────────────────────────────────────────────────────────
const addItem = () => form.items.push(EMPTY_ITEM())
const removeItem = (i: number) => { if (form.items.length > 1) form.items.splice(i, 1) }

// ── Duplicate item detection ──────────────────────────────────────────────────
const { showDuplicateDialog, duplicatePending, checkDuplicate, mergeDuplicate, dismissDuplicate } =
  useItemDuplicates(() => form.items)

const onProductChange = (item: any, index: number) => {
  if (!item.product) return
  checkDuplicate({
    index,
    productId: item.product,
    productName: getProductName(item.product),
  })
}

// ── Watchers ──────────────────────────────────────────────────────────────────
watch(subtotal, v => {
  if (discountPercent.value > 0) {
    _syncingDiscount = true
    form.discount = Math.round(v * discountPercent.value / 100 * 100) / 100
    _syncingDiscount = false
  }
})

watch(() => form.payment_status, s => {
  if (s === 'FULL') form.amount_paid = totalAmount.value
  else if (s === 'PENDING') form.amount_paid = 0
})
watch(totalAmount, t => { if (form.payment_status === 'FULL') form.amount_paid = t })

watch(() => props.purchase, (p) => {
  if (p) {
    updateTier.value = (p as any).update_tier ?? null
    form.populate({
      supplier: p.supplier ?? null, inventory: p.inventory ?? null,
      purchase_date: p.purchase_date ?? today(), invoice_number: p.invoice_number ?? '',
      items: p.items?.map(i => ({ product: i.product ?? null, quantity: i.quantity ?? 1, price: Number(i.price) || 0, expiry_date: (i as any).expiry_date ?? null })) ?? [EMPTY_ITEM()],
      discount: p.discount ?? 0, payment_method: p.payment_method ?? 'CASH',
      payment_status: p.payment_status ?? 'FULL', amount_paid: p.amount_paid ?? 0
    })
    const disc = parseFloat(String(p.discount)) || 0
    const sub = p.items?.reduce((acc, i) => acc + (i.quantity || 0) * (Number(i.price) || 0), 0) ?? 0
    discountPercent.value = sub > 0 ? Math.round(disc / sub * 10000) / 100 : 0
  } else {
    updateTier.value = null
    form.reset()
    form.purchase_date = today()
    form.items = [EMPTY_ITEM()]
    form.payment_method = 'CASH'
    form.payment_status = 'FULL'
    discountPercent.value = 0
    selectedFiles.value = []
  }
}, { immediate: true })

// ── Submit ────────────────────────────────────────────────────────────────────
const save = () => submit(async () => {
  const validItems = form.items.filter(i => i.product && i.quantity > 0)
  if (!validItems.length) throw new Error('Please add at least one product.')
  const mapItems = (items: typeof validItems) => items.map(i => ({ product: i.product, quantity: i.quantity, price: i.price, expiry_date: i.expiry_date || null }))

  let result: Purchase

  if (isEdit.value && props.purchase) {
    if (updateTier.value?.tier === 'HEADER_ONLY') {
      const allowed = updateTier.value.allowed_fields
      const payload: Record<string, any> = {}
      if (allowed.includes('supplier')) payload.supplier = form.supplier
      if (allowed.includes('purchase_date')) payload.purchase_date = form.purchase_date
      if (allowed.includes('invoice_number')) payload.invoice_number = form.invoice_number
      result = await PurchaseService.update(props.purchase.id, payload)
    } else if (selectedFiles.value.length) {
      const fd = buildFD({ supplier: form.supplier, inventory: form.inventory, purchase_date: form.purchase_date, invoice_number: form.invoice_number ?? '', discount: form.discount, items: JSON.stringify(mapItems(validItems)) })
      selectedFiles.value.forEach((f, idx) => fd.append(`attachments[${idx}]file`, f))
      result = await PurchaseService.updateWithAttachments(props.purchase.id, fd)
    } else {
      result = await PurchaseService.update(props.purchase.id, { supplier: form.supplier, inventory: form.inventory, purchase_date: form.purchase_date, invoice_number: form.invoice_number, discount: form.discount, items: mapItems(validItems) })
    }
  } else {
    const fd = buildFD({ supplier: form.supplier, inventory: form.inventory, purchase_date: form.purchase_date, invoice_number: form.invoice_number ?? '', discount: form.discount, items: JSON.stringify(mapItems(validItems)), payment_status: form.payment_status, payment_method: form.payment_method })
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
 
   searchSuppliers()      
  searchInventories()    
searchProductsCatalog()
})
</script>

<style scoped>
.tabular-nums { font-variant-numeric: tabular-nums; }
</style>

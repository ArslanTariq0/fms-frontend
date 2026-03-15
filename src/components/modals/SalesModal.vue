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
    <!-- Loading (only while products haven't loaded yet on first open) -->
    <div v-if="initialLoading" class="flex items-center justify-center p-12">
      <div class="text-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4" />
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
              <p class="text-sm font-semibold text-amber-800 dark:text-amber-200">Sale Partially Locked</p>
              <p class="text-xs text-amber-700 dark:text-amber-300 mt-0.5 leading-relaxed">
                This sale has {{ updateTier.reasons.join(' and ') }}.
                <strong>Sale items, pricing, inventory and discount are locked</strong> to protect financial integrity.
                Only {{ headerAllowedPills.join(', ') }} can be edited.
              </p>
              <div class="mt-2 flex flex-wrap gap-1.5">
                <span v-for="label in headerAllowedPills" :key="label"
                      class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-700">
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                  </svg>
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
            <p class="text-xs text-red-700 dark:text-red-300 mt-0.5">This sale has been fully paid. No edits are permitted.</p>
          </div>
        </div>
      </template>

      <!-- Non-field error -->
      <div v-if="form.errors.has('non_field_errors')"
           class="mx-6 mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-sm text-red-800 dark:text-red-200">
        {{ form.getError('non_field_errors') }}
      </div>

      <!-- ══════════════════════════════════════════════════════════════════════
           SECTION 1 — SALE DETAILS
           ══════════════════════════════════════════════════════════════════════ -->
      <div class="p-6 space-y-4">
        <div class="flex items-center gap-2 mb-1">
          <span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Sale Details</span>
          <span v-if="isEdit && updateTier?.tier === 'HEADER_ONLY'"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
            <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/>
            </svg>
            Editable
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseSelect
            label="Inventory" v-model="form.inventory_id" :options="inventoriesOptions"
            placeholder="Select Inventory" required
            :error="form.getError('inventory') || form.getError('inventory_id')"
            :disabled="!isFieldAllowed('inventory')"
            :searchApi="searchInventories"
            @update:modelValue="handleInventoryChange" />
          <BaseSelect
            label="Customer" v-model="form.customer_id" :options="customersOptions"
            placeholder="Select Customer" required
            :error="form.getError('customer') || form.getError('customer_id')"
            :searchApi="searchCustomers"
            :disabled="!isFieldAllowed('customer')" />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Sale Date <span class="text-red-500">*</span>
            </label>
            <BaseDateInput
              v-model="form.sale_date"
              :disabled="processing || !isFieldAllowed('sale_date')"
              :error="form.getError('sale_date')" />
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
           SECTION 2 — SALE ITEMS
           ══════════════════════════════════════════════════════════════════════ -->
      <div class="p-6">
        <div class="flex items-center gap-2 mb-4">
          <span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Sale Items</span>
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
          <div class="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-700">
            <svg class="w-4 h-4 text-gray-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"/>
            </svg>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Items are locked because payments have been recorded. Changing quantities or prices would create accounting discrepancies.
            </p>
          </div>
          <table class="w-full text-sm">
            <thead>
              <tr class="bg-gray-100 dark:bg-gray-700/60 text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                <th class="text-left px-4 py-2.5 font-medium">Product</th>
                <th class="text-left px-4 py-2.5 font-medium">Supplier</th>
                <th class="text-right px-4 py-2.5 font-medium">Stock</th>
                <th class="text-right px-4 py-2.5 font-medium">Qty</th>
                <th class="text-right px-4 py-2.5 font-medium">Unit Price</th>
                <th class="text-right px-4 py-2.5 font-medium">Line Total</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
              <tr v-for="(item, i) in form.items" :key="i"
                  class="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                <td class="px-4 py-3 font-medium">{{ getProductName(item.product) }}</td>
                <td class="px-4 py-3 text-gray-500 text-xs">{{ getSupplierName(item.supplier) }}</td>
                <td class="px-4 py-3 text-right tabular-nums text-gray-400 text-xs">{{ item.available_stock ?? '—' }}</td>
                <td class="px-4 py-3 text-right tabular-nums">{{ item.quantity }}</td>
                <td class="px-4 py-3 text-right tabular-nums">Rs {{ item.price }}</td>
                <td class="px-4 py-3 text-right tabular-nums font-semibold">Rs {{ fmt((item.quantity || 0) * (item.price || 0)) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- EDITABLE ItemTable -->
        <div v-else>
          <!-- Stock loading overlay -->
          <div v-if="loadingStock" class="relative">
            <div class="absolute inset-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-xl">
              <div class="text-center">
                <div class="animate-spin rounded-full h-7 w-7 border-b-2 border-green-600 mx-auto mb-2" />
                <p class="text-xs text-gray-500 dark:text-gray-400">Loading stock…</p>
              </div>
            </div>
          </div>

          <div :class="['transition-all duration-300', isSaleFormLocked ? 'opacity-50 pointer-events-none' : '']">
            <ItemTable
              title="Sale Items"
              :items="form.items"
              :show-stock="true"
              :products="products"
              :suppliers="suppliers"
              :search-products="searchProductsCatalog"
              :search-suppliers="searchSuppliersByProduct"
              :disabled="processing || loadingStock"
              @add="addItem"
              @remove="removeItem"
              @product-change="onProductSelect"
              @supplier-change="onSupplierChange"
            />
            <p v-if="firstItemError" class="mt-2 text-xs text-red-600 dark:text-red-400">{{ firstItemError }}</p>
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════════
           SECTION 3 — PAYMENT (create only)
           ══════════════════════════════════════════════════════════════════════ -->
      <div v-if="!isEdit" class="p-6 space-y-4">
        <span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 block mb-1">Payment</span>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseSelect label="Payment Status" v-model="form.payment_status"
                      :options="PAYMENT_STATUS_OPTIONS" required
                      :error="form.getError('payment_status')" />
          <BaseSelect label="Payment Method" v-model="form.payment_method" v-if="showPaymentMethod"
                      :options="PAYMENT_METHOD_OPTIONS" required
                      :error="form.getError('payment_method')" />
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
                <input type="number" v-model.number="form.paid_amount"
                       class="w-full pl-10 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                       placeholder="0.00" min="0" step="0.01" :max="totalAmount" :disabled="processing" />
              </div>
              <p v-if="form.hasError('paid_amount')" class="mt-1 text-xs text-red-600 dark:text-red-400">{{ form.getError('paid_amount') }}</p>
              <p v-else class="mt-1 text-xs text-gray-500">Maximum: Rs {{ fmt(totalAmount) }}</p>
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
           SECTION 4 — TOTALS SUMMARY
           ══════════════════════════════════════════════════════════════════════ -->
      <div class="p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div class="flex justify-between items-center py-2.5 px-4 bg-gray-50 dark:bg-gray-900/60 rounded-xl border border-gray-100 dark:border-gray-700">
            <span class="text-sm text-gray-500 dark:text-gray-400">Subtotal</span>
            <span class="text-sm font-semibold tabular-nums text-gray-800 dark:text-gray-200">Rs {{ fmt(subtotal) }}</span>
          </div>
          <div class="flex justify-between items-center py-2.5 px-4 bg-green-50 dark:bg-green-900/20 rounded-xl border-2 border-green-200 dark:border-green-800">
            <span class="text-sm font-bold text-green-700 dark:text-green-300">Total</span>
            <span class="text-lg font-bold text-green-700 dark:text-green-300 tabular-nums">Rs {{ fmt(totalAmount) }}</span>
          </div>
        </div>
        <p v-if="form.hasError('total')" class="mt-1 text-xs text-red-600 dark:text-red-400">{{ form.getError('total') }}</p>
      </div>

    </form>

    <template #footer>
      <div class="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
        <BaseButton variant="secondary" :disabled="processing || loadingStock" @click="close()">
          {{ isLocked ? 'Close' : 'Cancel' }}
        </BaseButton>
        <BaseButton v-if="!isLocked" variant="primary" :loading="processing" :disabled="isSubmitDisabled" @click="save">
          {{ isEdit ? 'Update Sale' : 'Create Sale' }}
        </BaseButton>
      </div>
    </template>
  </AppModal>

  <!-- Duplicate item dialog -->
  <DuplicateItemDialog
    :show="showDuplicateDialog"
    :data="duplicatePending"
    @merge="mergeDuplicate"
    @keep-separate="keepSeparate"
  />

  <!-- Inventory-change confirmation dialog -->
  <Transition enter-active-class="transition-opacity duration-300" enter-from-class="opacity-0"
              enter-to-class="opacity-100" leave-active-class="transition-opacity duration-200"
              leave-from-class="opacity-100" leave-to-class="opacity-0">
    <div v-if="showInventoryWarning" class="fixed inset-0 z-[60] flex items-center justify-center">
      <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="cancelInventoryChange" />
      <div class="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full mx-4 p-6">
        <div class="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-amber-100 dark:bg-amber-900/30 rounded-full">
          <svg class="w-6 h-6 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white text-center mb-2">Change Inventory?</h3>
        <p class="text-sm text-gray-600 dark:text-gray-400 text-center mb-6">Changing the inventory will clear all selected products. Do you want to continue?</p>
        <div class="flex gap-3">
          <button @click="cancelInventoryChange"
                  class="flex-1 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
            Cancel
          </button>
          <button @click="confirmInventoryChange"
                  class="flex-1 px-4 py-2 text-sm font-medium text-white bg-amber-600 rounded-lg hover:bg-amber-700 transition-colors">
            Yes, Change
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted, computed } from 'vue'
import type { Sales, Customer, InventoryLedger, Product, Supplier } from '@/types/api'
import Form from '@/utils/form'
import api from '@/api'
import { SalesService }          from '@/services/SalesOrderServices'
import { CustomerService }        from '@/services/CustomerService'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'
import { ProductCatalogService }  from '@/services/ProductCatalogService'
import { ProductInventoryService }from '@/services/ProductInventoryService'
import { SupplierService }        from '@/services/SupplierManagmentService'
import { useModalForm }    from '@/composables/useModalForm'
import { useToast }        from '@/composables/useToast'
import { useItemDuplicates } from '@/composables/useItemDuplicates'
import AppModal          from '@/components/common/AppModal.vue'
import BaseButton        from '@/components/common/BaseButton.vue'
import BaseInput         from '@/components/common/BaseInput.vue'
import BaseSelect        from '@/components/common/BaseSelect.vue'
import BaseDateInput     from '@/components/common/BaseDateInput.vue'
import ItemTable         from '@/components/common/ItemTable.vue'
import DuplicateItemDialog from '@/components/common/DuplicateItemDialog.vue'

// ── Types ─────────────────────────────────────────────────────────────────────
interface UpdateTier {
  tier: 'FULL' | 'HEADER_ONLY' | 'LOCKED'
  allowed_fields: string[]
  reasons: string[]
}

// ── Constants ─────────────────────────────────────────────────────────────────
const PAYMENT_STATUS_OPTIONS = [
  { value: 'FULL',    label: 'Full Payment' },
  { value: 'PARTIAL', label: 'Partial Payment' },
  { value: 'PENDING', label: 'Pending' },
]
const PAYMENT_METHOD_OPTIONS = [
  { value: 'CASH',   label: 'Cash' },
  { value: 'CARD',   label: 'Card' },
  { value: 'ONLINE', label: 'Bank Transfer' },
  { value: 'CHEQUE', label: 'Cheque' },
  { value: 'OTHER',  label: 'Other' },
]
const EMPTY_ITEM = () => ({
  product:         '' as number | string,
  supplier:        null as number | null,
  quantity:        1,
  price:           0,
  available_stock: 0,
})
const today = () => new Date().toISOString().split('T')[0]

// ── Props / emits ─────────────────────────────────────────────────────────────
const props = defineProps<{ sales?: Sales | null; isEdit?: boolean }>()
const emit  = defineEmits<{ close: []; save: [data: Sales] }>()

const toast = useToast()
const { processing, show, openModal, close, submit } = useModalForm(emit)

// ── Remote data ───────────────────────────────────────────────────────────────
// products & suppliers are passed to ItemTable; they are populated by the
// search functions below and never loaded all-at-once.
const products  = ref<Product[]>([])
const suppliers = ref<Supplier[]>([])

const loadingStock   = ref(false)
// initialLoading blocks the whole form until first product fetch completes
const initialLoading = ref(true)

// Inventory & customer options (server-searched via BaseSelect)
const inventoriesOptions = ref<{ value: any; label: string }[]>([])
const customersOptions   = ref<{ value: any; label: string }[]>([])

// ── Server-search helpers ─────────────────────────────────────────────────────
const searchInventories = async (query = '') => {
  try {
    const res = await InventoryLedgerService.getAll({ page_size: 10, ...(query ? { search: query } : {}) })
    inventoriesOptions.value = res.results.map((i: any) => ({ value: i.id, label: i.inventory_name ?? 'Unknown' }))
  } catch { toast.error('Failed to load inventories') }
}

const searchCustomers = async (query = '') => {
  try {
    const res = await CustomerService.getAll({ page_size: 10, ...(query ? { search: query } : {}) })
    customersOptions.value = res.results.map((c: any) => ({ value: c.id, label: c.name ?? 'Unknown' }))
  } catch { toast.error('Failed to load customers') }
}

// Called by ItemTable's product dropdown (open + keystroke)
const searchProductsCatalog = async (query = '') => {
  try {
    const res = await ProductCatalogService.getAll({
      page_size: 20,
      ordering: 'product_name',
      ...(query ? { search: query } : {}),
    })
    products.value = res.results ?? []
  } catch { toast.error('Failed to load products') }
}

// Called by ItemTable's supplier dropdown (open + keystroke), scoped per row
const searchSuppliersByProduct = async (query = '', productId?: number | string | null) => {
  // productId guard: don't fetch if no product selected
  if (!productId) return
  try {
    const res = await SupplierService.getAll({
      page_size: 20,
      ...(query ? { search: query } : {}),
    })
    suppliers.value = res.results ?? []
  } catch { toast.error('Failed to load suppliers') }
}

// ── Update tier ───────────────────────────────────────────────────────────────
const FIELD_LABELS: Record<string, string> = {
  customer:       'Customer',
  sale_date:      'Sale Date',
  inventory:      'Inventory',
  discount:       'Discount',
  payment_status: 'Payment Status',
}
const updateTier = ref<UpdateTier | null>(null)
const isLocked   = computed(() => updateTier.value?.tier === 'LOCKED')
const headerAllowedPills = computed(() =>
  (updateTier.value?.allowed_fields ?? []).filter(f => f in FIELD_LABELS).map(f => FIELD_LABELS[f])
)

function isFieldAllowed(field: string): boolean {
  if (!isEdit.value)        return true
  if (!updateTier.value)    return true
  if (updateTier.value.tier === 'FULL')   return true
  if (updateTier.value.tier === 'LOCKED') return false
  return updateTier.value.allowed_fields.includes(field)
}

function getProductName(productId: any): string {
  const found = products.value.find((p: any) => p.id === productId || p.id === Number(productId)) as any
  if (!found) return `Product #${productId}`
  const name = found.product_name ?? found.name
  return found.sku ? `${name} (${found.sku})` : name
}
function getSupplierName(supplierId: any): string {
  if (!supplierId) return '—'
  const found = suppliers.value.find((s: any) => s.id === supplierId || s.id === Number(supplierId))
  return (found as any)?.name ?? `Supplier #${supplierId}`
}

// ── Inventory-change guard ────────────────────────────────────────────────────
const showInventoryWarning = ref(false)
const pendingInventoryId   = ref<number | null>(null)
const prevInventoryId      = ref<number | null>(null)
const hasProducts = computed(() => form.items.some(i => i.product !== ''))

function handleInventoryChange(newId: number | null) {
  if (!hasProducts.value || !prevInventoryId.value) {
    prevInventoryId.value = newId
    return
  }
  pendingInventoryId.value = newId
  form.inventory_id = prevInventoryId.value   // revert visually until confirmed
  showInventoryWarning.value = true
}
function confirmInventoryChange() {
  form.items        = [EMPTY_ITEM()]
  form.inventory_id = pendingInventoryId.value
  prevInventoryId.value = pendingInventoryId.value
  showInventoryWarning.value = false
  pendingInventoryId.value = null
  suppliers.value = []
  toast.info('Products cleared. Please select products again.')
}
function cancelInventoryChange() {
  showInventoryWarning.value = false
  pendingInventoryId.value = null
}

// ── Form ──────────────────────────────────────────────────────────────────────
const form = reactive(new Form(
  {
    inventory_id:   null,
    customer_id:    null,
    sale_date:      today(),
    payment_method: 'CASH',
    payment_status: 'FULL',
    items:          [EMPTY_ITEM()],
    subtotal:       0,
    discount:       0,
    total:          0,
    paid_amount:    0,
  },
  { resetOnSuccess: false, http: api }
))
const isEdit = computed(() => props.isEdit || !!props.sales)

// ── Computed ──────────────────────────────────────────────────────────────────
const firstItemError = computed<string | null>(() => {
  const raw = form.errors.get('items') as any
  if (!Array.isArray(raw)) return null
  for (const itemErr of raw) {
    if (itemErr && typeof itemErr !== 'object') return String(itemErr)
    if (itemErr && typeof itemErr === 'object') {
      const firstField = Object.keys(itemErr)[0]
      if (firstField) {
        const msgs = itemErr[firstField]
        return Array.isArray(msgs) ? (msgs[0] ?? null) : String(msgs)
      }
    }
  }
  return null
})

const discountPercent = ref(0)
let _syncingDiscount  = false

function onDiscountPercentChange(pct: any) {
  if (_syncingDiscount) return
  _syncingDiscount = true
  form.discount = Math.round(subtotal.value * (parseFloat(String(pct)) || 0) / 100 * 100) / 100
  _syncingDiscount = false
}
function onDiscountAmountChange(amt: any) {
  if (_syncingDiscount) return
  _syncingDiscount = true
  const a = parseFloat(String(amt)) || 0
  discountPercent.value = subtotal.value > 0 ? Math.round(a / subtotal.value * 10000) / 100 : 0
  _syncingDiscount = false
}

const subtotal        = computed(() => form.items.reduce((s, i) => s + (i.quantity || 0) * (i.price || 0), 0))
const totalAmount     = computed(() => Math.max(0, subtotal.value - (parseFloat(String(form.discount)) || 0)))
const remainingBalance= computed(() => Math.max(0, totalAmount.value - (parseFloat(String(form.paid_amount)) || 0)))
const showAmountPaid  = computed(() => form.payment_status === 'PARTIAL')
const showPaymentMethod = computed(() => ['PARTIAL', 'FULL'].includes(form.payment_status))
const isSaleFormLocked  = computed(() => !form.customer_id || !form.inventory_id)
const isSubmitDisabled  = computed(() =>
  isLocked.value || loadingStock.value || !form.inventory_id || !form.customer_id || !form.sale_date ||
  form.items.every(i => !i.product) || form.items.some(i => i.quantity <= 0)
)
const fmt = (n: number) => n.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')

// ── Items ─────────────────────────────────────────────────────────────────────
const addItem    = () => form.items.push(EMPTY_ITEM())
const removeItem = (i: number) => { if (form.items.length > 1) form.items.splice(i, 1) }

// Product changed on a row → reset supplier & stock; clear suppliers list so
// the next dropdown open will fetch fresh results for the new product
const onProductSelect = async (item: any) => {
  item.available_stock = 0
  item.supplier        = null
  suppliers.value      = []
}

// ── Duplicate detection ───────────────────────────────────────────────────────
const { showDuplicateDialog, duplicatePending, checkDuplicate, mergeDuplicate, dismissDuplicate } =
  useItemDuplicates(() => form.items)

async function fetchStock(item: any) {
  loadingStock.value = true
  try {
    const res = await ProductInventoryService.getStock(
      Number(item.product),
      Number(form.inventory_id),
      Number(item.supplier)
    )
    item.available_stock = res.results?.[0]?.inventories?.[0]?.quantity ?? 0
    if (item.quantity > item.available_stock) item.quantity = item.available_stock
  } catch {
    item.available_stock = 0
  } finally {
    loadingStock.value = false
  }
}

function keepSeparate() {
  const item = duplicatePending.value ? form.items[duplicatePending.value.newIndex] : null
  dismissDuplicate(item ? () => fetchStock(item) : undefined)
}

const onSupplierChange = async (item: any, index: number) => {
  item.available_stock = 0
  if (!form.inventory_id || !item.product || !item.supplier) return

  const isDuplicate = checkDuplicate({
    index,
    productId:    item.product,
    productName:  getProductName(item.product),
    supplierId:   item.supplier,
    supplierName: getSupplierName(item.supplier),
  })
  if (isDuplicate) return

  await fetchStock(item)
}

// ── Watchers ──────────────────────────────────────────────────────────────────
watch(subtotal, v => {
  form.subtotal = v
  if (discountPercent.value > 0) {
    _syncingDiscount = true
    form.discount = Math.round(v * discountPercent.value / 100 * 100) / 100
    _syncingDiscount = false
  }
  form.total = totalAmount.value
})

watch(() => form.payment_status, s => {
  if (s === 'FULL')    form.paid_amount = totalAmount.value
  else if (s === 'PENDING') form.paid_amount = 0
})
watch(totalAmount, t => { if (!isEdit.value && form.payment_status === 'FULL') form.paid_amount = t })

watch(() => props.sales, async (s) => {
  if (s) {
    updateTier.value = (s as any).update_tier ?? null
    form.populate({
      inventory_id:   s.inventory   ?? null,
      customer_id:    s.customer    ?? null,
      sale_date:      s.sale_date   ?? today(),
      payment_method: s.payment_method ?? 'CASH',
      payment_status: s.payment_status ?? 'FULL',
      items: s.items?.map(i => ({
        product:         i.product  ?? '',
        supplier:        (i as any).supplier ?? null,
        quantity:        i.quantity ?? 1,
        price:           i.price    ?? 0,
        available_stock: 0,
      })) ?? [EMPTY_ITEM()],
      subtotal:    s.subtotal    ?? 0,
      discount:    s.discount    ?? 0,
      total:       s.total       ?? 0,
      paid_amount: s.amount_paid ?? 0,
    })
    prevInventoryId.value = s.inventory ?? null

    const disc = parseFloat(String(s.discount)) || 0
    const sub  = s.items?.reduce((acc, i) => acc + (i.quantity || 0) * (parseFloat(String(i.price)) || 0), 0) ?? 0
    discountPercent.value = sub > 0 ? Math.round(disc / sub * 10000) / 100 : 0

    // Fetch stock for all existing items
    await new Promise(r => setTimeout(r, 100))
    if (form.inventory_id && form.items.length) {
      loadingStock.value = true
      try {
        for (const item of form.items) {
          if (item.product && item.supplier) await fetchStock(item)
        }
      } finally {
        loadingStock.value = false
      }
    }
  } else {
    updateTier.value      = null
    form.reset()
    form.sale_date        = today()
    form.items            = [EMPTY_ITEM()]
    form.payment_method   = 'CASH'
    form.payment_status   = 'FULL'
    discountPercent.value = 0
    prevInventoryId.value = null
    products.value        = []
    suppliers.value       = []
  }
}, { immediate: true })

// ── Submit ────────────────────────────────────────────────────────────────────
const save = () => submit(async () => {
  const validItems = form.items.filter(i => i.product && i.quantity > 0)
  if (!validItems.length) throw new Error('Please add at least one product to the sale')

  const mapItems = (items: typeof validItems) => items.map(i => ({
    product:  i.product,
    supplier: i.supplier ?? null,
    quantity: i.quantity,
    price:    i.price,
  }))

  let payload: Record<string, any>

  if (isEdit.value && updateTier.value?.tier === 'HEADER_ONLY') {
    const allowed = updateTier.value.allowed_fields
    payload = {}
    if (allowed.includes('customer'))  payload.customer  = form.customer_id
    if (allowed.includes('sale_date')) payload.sale_date = form.sale_date
  } else {
    payload = {
      inventory: form.inventory_id,
      customer:  form.customer_id,
      sale_date: form.sale_date,
      items:     mapItems(validItems),
      subtotal:  form.subtotal,
      discount:  form.discount,
      total:     totalAmount.value,
    }
    if (!isEdit.value) {
      payload.payment_status = form.payment_status
      payload.payment_method = form.payment_method
      payload.amount_paid    =
        form.payment_status === 'FULL'    ? totalAmount.value :
        form.payment_status === 'PENDING' ? 0                 :
        form.paid_amount
    }
  }

  const result = isEdit.value && props.sales
    ? await SalesService.update(props.sales.id, payload)
    : await SalesService.create(payload)

  emit('save', result)
  close()
}, form, 'Sale')

// ── Init ──────────────────────────────────────────────────────────────────────
onMounted(async () => {
  openModal()
  // Fire all initial loads in parallel; unblock the form once products are ready
  await Promise.all([
    searchInventories(),
    searchCustomers(),
    searchProductsCatalog().finally(() => { initialLoading.value = false }),
  ])
})
</script>

<style scoped>
.tabular-nums { font-variant-numeric: tabular-nums; }
</style>
<template>
  <div class="fixed inset-0 z-[99999] flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="$emit('close')" />

    <div
      class="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">

      <!-- Header -->
      <div
        class="flex items-center justify-between px-6 py-5 border-b border-gray-200 dark:border-gray-700">
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 bg-orange-100 dark:bg-orange-900/40 rounded-xl flex items-center justify-center">
            <svg class="w-5 h-5 text-orange-600 dark:text-orange-400" fill="none"
                 stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          </div>
          <div>
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">Purchase Return (Debit
              Note)</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400">Return unsold goods to supplier</p>
          </div>
        </div>
        <button @click="$emit('close')"
                class="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Body -->
      <div class="flex-1 overflow-y-auto px-6 py-5 space-y-5">

        <!-- Loading -->
        <ModalLoader v-if="previewLoading" label="Loading returnable items..." />

        <!-- Empty -->
        <ModalEmpty v-else-if="allUnavailable" message="No items available to return"
                    sub="All purchased items have already been sold or returned." />

        <template v-else-if="preview">

          <!-- Info banner -->
          <ReturnInfoBanner color="blue" :fields="[
            { label: 'Supplier',      value: preview.supplier },
            { label: 'Purchase Date', value: formatDate(preview.purchase_date) },
            { label: 'Purchase ID',   value: `#${preview.purchase_id}` },
          ]" />

          <!-- Form -->
          <ReturnFormFields v-model:form="baseForm" note-label="Debit Note # (optional)"
                            note-placeholder="DN-2024-001" :reason-options="REASON_OPTIONS" />

          <!-- Table -->
          <ReturnItemsTable
            title="Select Items to Return"
            :items="preview.items"
            :form-items="formItems"
            :get-form-item="getFormItem"
            accent="orange"
          >
            <template #col-2="{ item }">{{ item.original_quantity }}</template>
            <template #col-2-header>Orig.</template>
            <template #col-3="{ item }">{{ item.sold_quantity }}</template>
            <template #col-3-header>Sold</template>
          </ReturnItemsTable>

          <!-- Total -->
          <div class="flex justify-end">
            <div
              class="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl px-6 py-3 text-right">
              <span
                class="text-sm text-orange-600 dark:text-orange-400 font-medium">Return Total:</span>
              <span class="ml-3 text-lg font-bold text-gray-900 dark:text-white">Rs {{ returnTotal
                }}</span>
            </div>
          </div>

          <!-- Error -->
          <p v-if="errorMessage"
             class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 text-sm text-red-700 dark:text-red-400">
            {{ errorMessage }}
          </p>
        </template>
      </div>

      <!-- Footer -->
      <div
        class="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-end gap-3">
        <BaseButton variant="secondary" @click="$emit('close')">Cancel</BaseButton>
        <BaseButton variant="primary" :loading="saving" :disabled="saving || !canSubmit"
                    class="!bg-orange-600 hover:!bg-orange-700" @click="save">
          {{ saving ? 'Creating…' : 'Create Debit Note' }}
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useReturnModal } from '@/composables/useReturnModal'
import { PurchaseReturnService } from '@/services/InventoryAdjustmentService'
import BaseButton from '@/components/common/BaseButton.vue'
import ModalLoader from '@/components/common/ModalLoader.vue'
import ModalEmpty from '@/components/common/ModalEmpty.vue'
import ReturnInfoBanner from '@/components/common/ReturnInfoBanner.vue'
import ReturnFormFields from '@/components/common/ReturnFormFields.vue'
import ReturnItemsTable from '@/components/common/ReturnItemsTable.vue'

const REASON_OPTIONS = [
  { value: 'DEFECTIVE', label: 'Defective' },
  { value: 'WRONG_ITEM', label: 'Wrong Item' },
  { value: 'EXCESS_STOCK', label: 'Excess Stock' },
  { value: 'QUALITY_ISSUE', label: 'Quality Issue' },
  { value: 'PRICE_DISPUTE', label: 'Price Dispute' },
  { value: 'OTHER', label: 'Other' }
]

const props = defineProps<{ purchaseId: number; supplierId: number; inventoryId: number }>()
const emit = defineEmits<{ close: []; saved: [] }>()

const {
  previewLoading, saving, errorMessage, preview,
  formItems, baseForm,
  getFormItem, formatDate,
  returnTotal, canSubmit, allUnavailable,
  handleSubmit
} = useReturnModal(() => PurchaseReturnService.getPreview(props.purchaseId), emit)

const save = () => handleSubmit(
  () => PurchaseReturnService.create({
    original_purchase: props.purchaseId,
    supplier: props.supplierId,
    inventory: props.inventoryId,
    return_date: baseForm.value.return_date,
    reason: baseForm.value.reason as any,
    notes: baseForm.value.notes,
    status: baseForm.value.status as any,
    debit_note_number: baseForm.value.note_number || undefined,
    items: Object.values(formItems.value).filter(i => i.quantity > 0)
      .map(i => ({ product: i.product, quantity: i.quantity, price: i.price }))
  }),
  'Debit note created successfully!',
  'Failed to create purchase return'
)
</script>

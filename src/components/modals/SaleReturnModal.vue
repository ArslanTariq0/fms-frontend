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
            class="w-10 h-10 bg-purple-100 dark:bg-purple-900/40 rounded-xl flex items-center justify-center">
            <svg class="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none"
                 stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">Sale Return (Credit
              Note)</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400">Accept returned goods from
              customer</p>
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

        <ModalLoader v-if="previewLoading" label="Loading returnable items..." />

        <ModalEmpty v-else-if="allUnavailable" message="No items available to return"
                    sub="All sold items have already been returned." />

        <template v-else-if="preview">

          <!-- Info banner -->
          <ReturnInfoBanner color="green" :fields="[
            { label: 'Customer',  value: preview.customer },
            { label: 'Sale Date', value: formatDate(preview.sale_date) },
            { label: 'Sale ID',   value: `#${preview.sale_id}` },
          ]" />

          <!-- Form -->
          <ReturnFormFields v-model:form="baseForm" note-label="Credit Note # (optional)"
                            note-placeholder="CN-2024-001" :reason-options="REASON_OPTIONS" />

          <!-- Table -->
          <ReturnItemsTable
            title="Select Items to Accept Back"
            :items="preview.items"
            :form-items="formItems"
            :get-form-item="getFormItem"
            accent="purple"
          >
            <template #col-2="{ item }">{{ item.sold_quantity }}</template>
            <template #col-2-header>Sold</template>
            <template #col-3="{ item }">{{ item.already_returned }}</template>
            <template #col-3-header>Returned</template>
          </ReturnItemsTable>

          <!-- Total -->
          <div class="flex justify-end">
            <div
              class="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl px-6 py-3 text-right">
              <span
                class="text-sm text-purple-600 dark:text-purple-400 font-medium">Credit Total:</span>
              <span class="ml-3 text-lg font-bold text-gray-900 dark:text-white">Rs {{ returnTotal
                }}</span>
            </div>
          </div>

          <!-- Error -->
          <p v-if="errorMessage"
             class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 text-sm text-red-700 dark:text-red-400 whitespace-pre-line">
            {{ errorMessage }}
          </p>
        </template>
      </div>

      <!-- Footer -->
      <div
        class="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-end gap-3">
        <BaseButton variant="secondary" @click="$emit('close')">Cancel</BaseButton>
        <BaseButton variant="primary" :loading="saving" :disabled="saving || !canSubmit"
                    class="!bg-purple-600 hover:!bg-purple-700" @click="save">
          {{ saving ? 'Creating…' : 'Create Credit Note' }}
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useReturnModal } from '@/composables/useReturnModal'
import { SaleReturnService } from '@/services/InventoryAdjustmentService'
import BaseButton from '@/components/common/BaseButton.vue'
import ModalLoader from '@/components/common/ModalLoader.vue'
import ModalEmpty from '@/components/common/ModalEmpty.vue'
import ReturnInfoBanner from '@/components/common/ReturnInfoBanner.vue'
import ReturnFormFields from '@/components/common/ReturnFormFields.vue'
import ReturnItemsTable from '@/components/common/ReturnItemsTable.vue'

const REASON_OPTIONS = [
  { value: 'DEFECTIVE', label: 'Defective' },
  { value: 'WRONG_ITEM', label: 'Wrong Item' },
  { value: 'NOT_NEEDED', label: 'Not Needed' },
  { value: 'QUALITY_ISSUE', label: 'Quality Issue' },
  { value: 'OTHER', label: 'Other' }
]

const props = defineProps<{ saleId: number; customerId: number; inventoryId: number }>()
const emit = defineEmits<{ close: []; saved: [] }>()

const {
  previewLoading, saving, errorMessage, preview,
  formItems, baseForm,
  getFormItem, formatDate,
  returnTotal, canSubmit, allUnavailable,
  handleSubmit
} = useReturnModal(() => SaleReturnService.getPreview(props.saleId), emit)

const save = () => handleSubmit(
  () => SaleReturnService.create({
    original_sale: props.saleId,
    customer: props.customerId,
    inventory: props.inventoryId,
    return_date: baseForm.value.return_date,
    reason: baseForm.value.reason as any,
    notes: baseForm.value.notes,
    status: baseForm.value.status as any,
    credit_note_number: (baseForm.value as any).note_number || undefined,
    items: Object.values(formItems.value).filter(i => i.quantity > 0)
      .map(i => ({ product: i.product, quantity: i.quantity, price: i.price, supplier: i.supplier }))
  }),
  'Credit note created successfully!',
  'Failed to create sale return'
)
</script>

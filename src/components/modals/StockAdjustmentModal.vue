<template>
  <div class="fixed inset-0 z-[99999] flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="$emit('close')" />

    <div
      class="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">

      <!-- Header -->
      <div
        class="flex items-center justify-between px-6 py-5 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/40 rounded-xl flex items-center justify-center">
            <svg class="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="none"
                 stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </div>
          <div>
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">Stock Adjustment</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400">Correct inventory quantities</p>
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

        <!-- Adjustment type toggle -->
        <div class="grid grid-cols-2 gap-3">
          <AdjTypeButton
            v-for="opt in ADJ_TYPES" :key="opt.value"
            :label="opt.value"
            :description="opt.description"
            :active="form.adjustment_type === opt.value"
            :color="opt.color"
            :icon="opt.icon"
            @click="form.adjustment_type = opt.value"
          />
        </div>

        <!-- Header fields -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Adjustment Date <span class="text-red-500">*</span>
            </label>
            <BaseDateInput v-model="form.adjustment_date" />
          </div>
          <BaseSelect label="Reason" v-model="form.reason" :options="REASON_OPTIONS"
                      placeholder="Select reason…" required />
          <BaseInput label="Reference # (optional)" v-model="form.reference_number"
                     placeholder="ADJ-2024-001" />
          <BaseInput label="Notes" v-model="form.notes" placeholder="Brief explanation…" />
        </div>

        <!-- Items -->
        <div>
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-semibold text-gray-700 dark:text-gray-300">Adjustment Items</h3>
            <button
              type="button"
              @click="addItem"
              class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-yellow-700 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition-colors"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M12 4v16m8-8H4" />
              </svg>
              Add Item
            </button>
          </div>

          <div class="space-y-3">
            <AdjItemRow
              v-for="(item, idx) in form.items"
              :key="idx"
              :item="item"
              :index="idx"
              :can-remove="form.items.length > 1"
              :inventory-id="inventoryId"
              @remove="removeItem(idx)"
            />
          </div>
        </div>

        <!-- Error -->
        <p v-if="errorMessage"
           class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 text-sm text-red-700 dark:text-red-400 whitespace-pre-line">
          {{ errorMessage }}
        </p>
      </div>

      <!-- Footer -->
      <div
        class="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-end gap-3 flex-shrink-0">
        <BaseButton variant="secondary" @click="$emit('close')">Cancel</BaseButton>
        <BaseButton
          variant="primary"
          :loading="saving"
          :disabled="saving || !canSubmit"
          :class="form.adjustment_type === 'INCREASE' ? '!bg-green-600 hover:!bg-green-700' : '!bg-red-600 hover:!bg-red-700'"
          @click="save"
        >
          {{ saving ? 'Saving…' : `Save ${form.adjustment_type} Adjustment` }}
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, defineAsyncComponent } from 'vue'
import { StockAdjustmentService } from '@/services/InventoryAdjustmentService'
import type { StockAvailability } from '@/services/InventoryAdjustmentService'
import { useToast } from '@/composables/useToast'
import BaseDateInput from '@/components/common/BaseDateInput.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import AdjTypeButton from '@/components/common/AdjTypeButton.vue'
import AdjItemRow from '@/components/common/AdjItemRow.vue'

// ── Constants ─────────────────────────────────────────────────────────────────
const ADJ_TYPES = [
  { value: 'INCREASE', color: 'green', description: 'Add stock to inventory', icon: 'plus' },
  { value: 'DECREASE', color: 'red', description: 'Remove stock from inventory', icon: 'minus' }
] as const

const REASON_OPTIONS = [
  { value: 'PURCHASE_CORRECTION', label: 'Purchase Correction' },
  { value: 'DAMAGE', label: 'Damage' },
  { value: 'THEFT', label: 'Theft / Shrinkage' },
  { value: 'EXPIRY', label: 'Expiry' },
  { value: 'COUNT', label: 'Physical Count Correction' },
  { value: 'OTHER', label: 'Other' }
]

const today = () => new Date().toISOString().split('T')[0]

// ── Props / emits ─────────────────────────────────────────────────────────────
const props = defineProps<{ inventoryId: number; referencePurchaseId?: number | null }>()
const emit = defineEmits<{ close: []; saved: [] }>()

const toast = useToast()
const saving = ref(false)
const errorMessage = ref('')

// ── Form ──────────────────────────────────────────────────────────────────────
interface AdjItem {
  product: number | null
  system_quantity: number | null
  actual_quantity: number | null
  unit_price: string
}

const EMPTY_ITEM = (): AdjItem => ({
  product: null,
  system_quantity: null,
  actual_quantity: null,
  unit_price: ''
})

const form = ref({
  adjustment_type: 'DECREASE' as 'INCREASE' | 'DECREASE',
  adjustment_date: today(),
  reason: '',
  notes: '',
  reference_number: '',
  items: [EMPTY_ITEM()]
})

// ── Computed ─────────────────────────────────────────────────────────────────
const canSubmit = computed(() =>
  form.value.adjustment_date &&
  form.value.reason &&
  form.value.items.every(i => i.product && i.system_quantity !== null && i.actual_quantity !== null && i.unit_price)
)

// ── Items ─────────────────────────────────────────────────────────────────────
const addItem = () => form.value.items.push(EMPTY_ITEM())
const removeItem = (idx: number) => form.value.items.splice(idx, 1)

// ── Submit ────────────────────────────────────────────────────────────────────
const save = async () => {
  errorMessage.value = ''
  saving.value = true
  try {
    await StockAdjustmentService.create({
      inventory: props.inventoryId,
      reference_purchase: props.referencePurchaseId ?? null,
      adjustment_date: form.value.adjustment_date,
      adjustment_type: form.value.adjustment_type,
      reason: form.value.reason as any,
      notes: form.value.notes || undefined,
      reference_number: form.value.reference_number || undefined,
      items: form.value.items.map(i => ({
        product: i.product!,
        system_quantity: i.system_quantity!,
        actual_quantity: i.actual_quantity!,
        unit_price: i.unit_price
      }))
    })
    toast.success('Stock adjustment saved successfully!')
    emit('saved')
  } catch (err: any) {
    const data = err?.response?.data
    errorMessage.value =
      Array.isArray(data?.items) ? data.items.join('\n') :
        data?.detail ? data.detail :
          typeof data === 'object' ? Object.values(data).flat().join('\n') :
            'Failed to save adjustment.'
    toast.error('Failed to save stock adjustment')
  } finally {
    saving.value = false
  }
}
</script>

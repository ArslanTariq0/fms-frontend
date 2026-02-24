<template>
  <div class="border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-3">

    <!-- Row header -->
    <div class="flex items-center justify-between">
      <span class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Item {{ index + 1
        }}</span>
      <button
        v-if="canRemove"
        type="button"
        @click="$emit('remove')"
        class="w-6 h-6 rounded-md flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
      >
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Product / Unit Price / Check Stock -->
    <div class="grid grid-cols-4 gap-3">
      <div class="col-span-2">
        <BaseInput label="Product ID" type="number" v-model="item.product" placeholder="Product ID"
                   required />
      </div>
      <BaseInput label="Unit Price" type="number" v-model="item.unit_price" placeholder="0.00"
                 step="0.01" required />
      <div>
        <label class="block text-xs text-gray-500 dark:text-gray-400 mb-1">Action</label>
        <button
          v-if="item.product && inventoryId"
          type="button"
          @click="checkStock"
          :disabled="checking"
          class="w-full px-2 py-2 text-xs font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
        >
          {{ checking ? 'Checking…' : 'Check Stock' }}
        </button>
      </div>
    </div>

    <!-- Availability result -->
    <Transition enter-active-class="transition-all duration-200 ease-out"
                enter-from-class="opacity-0 -translate-y-1"
                enter-to-class="opacity-100 translate-y-0">
      <div v-if="availability"
           class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 text-xs">
        <p class="font-semibold text-blue-700 dark:text-blue-400 mb-1">{{ availability.product_name
          }}</p>
        <div class="grid grid-cols-3 gap-2 text-gray-600 dark:text-gray-400">
          <span>System: <strong>{{ availability.system_quantity }}</strong></span>
          <span>Available: <strong
            class="text-green-600 dark:text-green-400">{{ availability.available_stock
            }}</strong></span>
          <span>Sold: <strong class="text-red-500">{{ availability.total_sold }}</strong></span>
        </div>
        <button type="button" @click="item.system_quantity = availability!.system_quantity"
                class="mt-2 text-blue-600 dark:text-blue-400 underline text-xs">
          Auto-fill system quantity
        </button>
      </div>
    </Transition>

    <!-- System & Actual Quantity -->
    <div class="grid grid-cols-2 gap-3">
      <BaseInput label="System Quantity" type="number" v-model="item.system_quantity"
                 placeholder="What system shows" :min="0" required />
      <BaseInput label="Actual Quantity" type="number" v-model="item.actual_quantity"
                 placeholder="What it should be" :min="0" required />
    </div>

    <!-- Difference badge -->
    <div v-if="item.system_quantity !== null && item.actual_quantity !== null"
         class="flex items-center gap-2">
      <span class="text-xs text-gray-500 dark:text-gray-400">Difference:</span>
      <span :class="['text-xs font-bold px-2 py-0.5 rounded-full', diffClass]">
        {{ diff > 0 ? '+' : '' }}{{ diff }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { StockAdjustmentService } from '@/services/InventoryAdjustmentService'
import type { StockAvailability } from '@/services/InventoryAdjustmentService'
import { useToast } from '@/composables/useToast'
import BaseInput from '@/components/common/BaseInput.vue'

interface AdjItem {
  product: number | null
  system_quantity: number | null
  actual_quantity: number | null
  unit_price: string
}

const props = defineProps<{
  item: AdjItem;
  index: number;
  canRemove: boolean;
  inventoryId: number
}>()
defineEmits<{ remove: [] }>()

const toast = useToast()
const checking = ref(false)
const availability = ref<StockAvailability | null>(null)

const diff = computed(() => (props.item.actual_quantity ?? 0) - (props.item.system_quantity ?? 0))
const diffClass = computed(() =>
  diff.value > 0 ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-400'
    : diff.value < 0 ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-400'
      : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
)

const checkStock = async () => {
  if (!props.item.product || !props.inventoryId) return
  checking.value = true
  try {
    availability.value = await StockAdjustmentService.checkAvailability(props.item.product, props.inventoryId)
  } catch {
    toast.error('Failed to check stock availability')
  } finally {
    checking.value = false
  }
}
</script>

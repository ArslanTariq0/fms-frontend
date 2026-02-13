<template>
  <div
    class="relative border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-white dark:bg-gray-800 shadow-sm hover:shadow-md transition-shadow duration-200"
  >
    <!-- Header -->
    <div class="flex items-center gap-3 mb-6">
      <div class="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
        <slot name="icon" />
      </div>
      <h3 class="text-xl font-bold text-gray-900 dark:text-white">
        {{ title }}
      </h3>
    </div>

    <!-- Column Headers -->
    <div
      :class="[
        'grid gap-4 mb-4 pb-3 border-b-2 border-gray-200 dark:border-gray-700',
        showStock 
          ? 'grid-cols-[2fr_1fr_1fr_1fr_1fr_auto]' 
          : 'grid-cols-[2fr_1fr_1fr_1fr_auto]'
      ]"
    >
      <span class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">
        Product *
      </span>

      <span
        class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-center"
      >
        Quantity *
      </span>

      <span
        v-if="showStock"
        class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-center"
      >
        Stock
      </span>

      <span
        class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-right"
      >
        Price *
      </span>

      <span
        class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-right"
      >
        Total
      </span>

      <span class="w-10"></span>
    </div>

    <!-- Rows -->
    <div class="space-y-3 max-h-[300px] overflow-y-auto">
      <div
        v-for="(item, index) in items"
        :key="index"
        :class="[
          'grid gap-4 items-center bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-200',
          showStock 
            ? 'grid-cols-[2fr_1fr_1fr_1fr_1fr_auto]' 
            : 'grid-cols-[2fr_1fr_1fr_1fr_auto]'
        ]"
      >
        <!-- Product -->
        <SelectableInput
          :model-value="item.product"
          @update:model-value="handleProductChange($event, item, index)"
          :options="productsForSelect"
          placeholder="Select Product"
        />

        <!-- Quantity -->
        <input
          type="number"
          min="1"
          v-model.number="item.quantity"
          class="w-full px-3 py-2 border rounded-md text-center bg-white dark:bg-gray-700 dark:text-white border-gray-300 dark:border-gray-600"
        />

        <!-- Available Stock (conditional) -->
        <input
          v-if="showStock"
          disabled
          :value="item.available_stock ?? 0"
          class="w-full px-3 py-2 border rounded-md text-center bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600 font-semibold"
          :class="{
            'text-green-600': item.available_stock > 10,
            'text-yellow-600': item.available_stock > 0 && item.available_stock <= 10,
            'text-red-600': item.available_stock === 0,
          }"
        />

        <!-- Price -->
        <input
          type="number"
          min="0.01"
          step="0.01"
          v-model.number="item.price"
          class="w-full px-3 py-2 border rounded-md text-right bg-white dark:bg-gray-700 dark:text-white border-gray-300 dark:border-gray-600"
          :class="{
            'border-red-500 bg-red-50 dark:bg-red-900/20': item.price <= 0,
          }"
        />

        <!-- Total -->
        <input
          disabled
          :value="(item.quantity || 0) * (item.price || 0)"
          class="w-full px-3 py-2 bg-blue-50 dark:bg-blue-900/30 text-right font-bold border rounded-md border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100"
        />

        <!-- Remove -->
        <button
          v-if="items.length > 1"
          type="button"
          @click="$emit('remove', index)"
          class="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200"
        >
          ✖
        </button>
      </div>
    </div>

    <!-- Add Button -->
    <button
      type="button"
      @click="$emit('add')"
      class="mt-6 w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200"
    >
      + Add Another Product
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import SelectableInput from '@/components/common/SelectableInput.vue'

const props = defineProps<{
  title: string
  items: {
    product: number | string | null
    quantity: number
    price: number
    available_stock?: number
  }[]
  products: {
    id: number
    product_name: string
  }[]
  showStock?: boolean
}>()

const emit = defineEmits<{
  (e: 'add'): void
  (e: 'remove', index: number): void
  (e: 'product-change', item: any, index: number): void
}>()

// Transform products to SelectableInput format
const productsForSelect = computed(() => {
  return props.products.map(p => ({
    id: p.id,
    name: p.product_name
  }))
})

// Handle product change
const handleProductChange = (value: any, item: any, index: number) => {
  item.product = value
  emit('product-change', item, index)
}
</script>
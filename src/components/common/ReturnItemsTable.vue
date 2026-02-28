<template>
  <div>
    <h3 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">{{ title }}</h3>
    <div class="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-gray-50 dark:bg-gray-800">
        <tr>
          <th class="px-4 py-3 text-left   text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Product</th>
          <th class="px-4 py-3 text-left   text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Supplier</th>
          <th class="px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase"><slot name="col-2-header" /></th>
          <th class="px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase"><slot name="col-3-header" /></th>
          <th class="px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Max Return</th>
          <th class="px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Qty</th>
          <th class="px-4 py-3 text-right  text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Price</th>
        </tr>
        </thead>
        <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
        <tr v-for="item in items" :key="`${item.product_id}_${item.supplier_id ?? 0}`" :class="item.max_returnable === 0 ? 'opacity-40' : ''">
          <td class="px-4 py-3 font-medium text-gray-900 dark:text-white">{{ item.product_name }}</td>
          <td class="px-4 py-3  text-gray-600 dark:text-gray-400">{{ item.supplier_name }}</td>
          <td class="px-4 py-3 text-center text-gray-600 dark:text-gray-400"><slot name="col-2" :item="item" /></td>
          <td class="px-4 py-3 text-center text-gray-600 dark:text-gray-400"><slot name="col-3" :item="item" /></td>
          <td class="px-4 py-3 text-center">
              <span :class="item.max_returnable > 0 ? 'text-green-600 dark:text-green-400 font-semibold' : 'text-gray-400'">
                {{ item.max_returnable }}
              </span>
          </td>
          <td class="px-4 py-3 text-center">
            <input
              v-if="item.max_returnable > 0"
              v-model.number="getFormItem(item.product_id, item.supplier_id).quantity"
              type="number" min="0" :max="item.max_returnable"
              :class="`w-20 text-center px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-${accent}-500 focus:outline-none`"
            />
            <span v-else class="text-gray-400">—</span>
          </td>
          <td class="px-4 py-3 text-right text-gray-600 dark:text-gray-400">Rs {{ item.unit_price }}</td>
        </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ReturnPreviewItem, ReturnFormItem } from '@/composables/useReturnModal'

defineProps<{
  title:       string
  items:       ReturnPreviewItem[]
  formItems:   Record<string, ReturnFormItem>
  getFormItem: (productId: number, supplierId?: number) => ReturnFormItem
  accent?:     string
}>()
</script>
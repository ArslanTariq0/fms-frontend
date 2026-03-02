<template>
  <Transition
    enter-active-class="transition-opacity duration-300"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-opacity duration-200"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div v-if="show && data" class="fixed inset-0 z-[60] flex items-center justify-center">
      <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="$emit('keep-separate')" />
      <div class="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full mx-4 p-6">

        <!-- Icon -->
        <div class="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-blue-100 dark:bg-blue-900/30 rounded-full">
          <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </div>

        <!-- Title + description -->
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white text-center mb-1">
          Duplicate Item Detected
        </h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 text-center mb-4">
          <span class="font-medium text-gray-800 dark:text-gray-200">{{ data.productName }}</span>
          <template v-if="data.supplierName">
            with supplier
            <span class="font-medium text-gray-800 dark:text-gray-200">{{ data.supplierName }}</span>
          </template>
          is already in row {{ data.existingIndex + 1 }}.
        </p>

        <!-- Qty breakdown -->
        <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mb-5 flex items-center justify-around text-sm">
          <div class="text-center">
            <p class="text-xs text-gray-400 dark:text-gray-500 mb-0.5">Existing qty</p>
            <p class="text-lg font-bold text-gray-800 dark:text-gray-200">{{ data.existingQty }}</p>
          </div>
          <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          <div class="text-center">
            <p class="text-xs text-gray-400 dark:text-gray-500 mb-0.5">New qty</p>
            <p class="text-lg font-bold text-gray-800 dark:text-gray-200">{{ data.newQty }}</p>
          </div>
          <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
          <div class="text-center">
            <p class="text-xs text-gray-400 dark:text-gray-500 mb-0.5">Merged qty</p>
            <p class="text-lg font-bold text-blue-600 dark:text-blue-400">
              {{ data.existingQty + data.newQty }}
            </p>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex gap-3">
          <button
            type="button"
            @click="$emit('keep-separate')"
            class="flex-1 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
          >
            Keep Separate
          </button>
          <button
            type="button"
            @click="$emit('merge')"
            class="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Merge Quantities
          </button>
        </div>

      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import type { DuplicatePending } from '@/composables/useItemDuplicates'

defineProps<{
  show: boolean
  data: DuplicatePending | null
}>()

defineEmits<{
  merge: []
  'keep-separate': []
}>()
</script>
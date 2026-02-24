<template>
  <div class="text-center py-10">
    <div
      class="w-14 h-14 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
      <svg class="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
      </svg>
    </div>
    <p class="font-medium text-gray-700 dark:text-gray-300">{{ message }}</p>
    <p v-if="sub" class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ sub }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ message: string; sub?: string }>()
</script>

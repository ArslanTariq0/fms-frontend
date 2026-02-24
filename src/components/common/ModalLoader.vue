<template>
  <div class="flex items-center justify-center py-12">
    <div class="flex items-center gap-3 text-gray-500 dark:text-gray-400">
      <svg class="animate-spin h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
      <span class="text-sm">{{ label }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label?: string }>()
</script>

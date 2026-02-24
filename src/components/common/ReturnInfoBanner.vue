<template>
  <div
    :class="`bg-${color}-50 dark:bg-${color}-900/20 border border-${color}-200 dark:border-${color}-800 rounded-xl p-4`">
    <div class="grid grid-cols-3 gap-4 text-sm">
      <div v-for="field in fields" :key="field.label">
        <span :class="`text-${color}-600 dark:text-${color}-400 font-medium`">{{ field.label
          }}:</span>
        <span class="ml-1 text-gray-800 dark:text-gray-200">{{ field.value }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  color: 'blue' | 'green' | 'orange' | 'purple'
  fields: { label: string; value: string | number }[]
}>()
</script>

<template>
  <button
    type="button"
    @click="$emit('click')"
    :class="[
      'flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left w-full',
      active
        ? `border-${color}-500 bg-${color}-50 dark:bg-${color}-900/20`
        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600',
    ]"
  >
    <div
      :class="['w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors', active ? `bg-${color}-500` : 'bg-gray-200 dark:bg-gray-700']">
      <!-- Plus icon -->
      <svg v-if="icon === 'plus'" class="w-4 h-4 text-white" fill="none" stroke="currentColor"
           viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
      </svg>
      <!-- Minus icon -->
      <svg v-else class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
      </svg>
    </div>
    <div>
      <div
        :class="['font-semibold text-sm', active ? `text-${color}-700 dark:text-${color}-400` : 'text-gray-700 dark:text-gray-300']">
        {{ label }}
      </div>
      <div class="text-xs text-gray-500 dark:text-gray-400">{{ description }}</div>
    </div>
  </button>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  description: string
  active: boolean
  color: string
  icon: 'plus' | 'minus'
}>()
defineEmits<{ click: [] }>()
</script>

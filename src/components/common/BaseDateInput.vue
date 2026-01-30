<template>
  <div>
    <!-- Label -->
    <label
      v-if="label"
      class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
    >
      {{ label }}
    </label>

    <!-- Input wrapper -->
    <div class="relative">
      <input
        ref="dateInput"
        type="date"
        :value="modelValue"
        @input="$emit('update:modelValue', $event.target.value)"
        :disabled="disabled"
        :class="[baseClasses, error ? errorClasses : normalClasses, 'pr-10 border-none h-1']"
      />

      <!-- Calendar button -->
      <button
        type="button"
        @click="openPicker"
        :disabled="disabled"
        class="absolute inset-y-0 right-0 flex items-center pr-3
               text-gray-400 hover:text-gray-600
               dark:text-gray-500 dark:hover:text-gray-300
               disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      </button>
    </div>

    <!-- Error -->
    <p v-if="error" class="mt-1 text-xs text-red-600 dark:text-red-400">
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  modelValue: string | null
  label?: string
  error?: string
  disabled?: boolean
}>()

defineEmits(['update:modelValue'])

const dateInput = ref<HTMLInputElement | null>(null)

const openPicker = () => {
  if (!dateInput.value) return

  try {
    dateInput.value.showPicker?.()
  } catch {
    dateInput.value.focus()
  }
}

const baseClasses =
  'w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:outline-none dark:bg-gray-700 dark:text-white'

const normalClasses =
  'border-gray-300 focus:border-blue-500 focus:ring-blue-500/20 dark:border-gray-600'

const errorClasses =
  'border-red-500 focus:border-red-500 focus:ring-red-500/20'
</script>

<style scoped>
input[type='date'] {
  cursor: pointer;
}

input[type='date']::-webkit-calendar-picker-indicator {
  opacity: 0;
  position: absolute;
  inset: 0;
  cursor: pointer;
}

input[type='date']::-webkit-inner-spin-button,
input[type='date']::-webkit-clear-button {
  display: none;
}
</style>

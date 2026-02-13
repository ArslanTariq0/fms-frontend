<template>
  <div class="w-full">
    <label v-if="label" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
      {{ label }}
      <span v-if="required" class="text-red-500">*</span>
    </label>

    <div class="relative">
      <select
        :value="modelValue === null ? '' : modelValue"
        @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
        :disabled="disabled || loading"
        :class="[
          'block w-full px-3 py-2 bg-white dark:bg-gray-800 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all',
          // Agar value empty hai to text color thoda light rakho (optional)
          !modelValue ? 'text-gray-500' : 'text-gray-900 dark:text-white',
          error ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300 dark:border-gray-600',
          disabled || loading ? 'opacity-60 cursor-not-allowed bg-gray-50 dark:bg-gray-700' : '',
        ]"
      >
        <option value="">{{ placeholder || (label ? `Select ${label}` : 'Select Option') }}</option>

        <option v-for="option in options" :key="option.id" :value="option.id">
          {{ option.name || option.inventory_name || option.title || option.label }}
        </option>
      </select>

      <div v-if="loading" class="absolute right-8 top-2">
        <svg class="animate-spin h-5 w-5 text-gray-400" viewBox="0 0 24 24">
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
            fill="none"
          ></circle>
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      </div>
    </div>

    <div
      v-if="error"
      class="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1 transition-all"
    >
      <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
        <path
          fill-rule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
          clip-rule="evenodd"
        />
      </svg>
      <span>{{ error }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Generic Selectable Input Component
 * Handles labels, errors, loading states and multiple object structures
 */
defineProps<{
  label?: string // Input ka label
  modelValue: any // v-model binding
  options: any[] // Array of objects (e.g. suppliers, inventories)
  placeholder?: string // Default first option text
  required?: boolean // Asterisk dikhane ke liye
  disabled?: boolean // Disable state
  loading?: boolean // Loading state (agar API se aa raha ho)
  error?: string | null // Error message string
}>()

defineEmits(['update:modelValue'])
</script>

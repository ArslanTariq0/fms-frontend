<template>
  <div class="w-full">
    <!-- Label -->
    <label
      v-if="label"
      class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
    >
      {{ label }}
      <span v-if="required" class="text-red-500">*</span>
    </label>

    <!-- Textarea -->
    <textarea
      v-if="type === 'textarea'"
      :value="modelValue"
      @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
      :rows="rows"
      :placeholder="placeholder"
      :disabled="disabled"
      :class="[baseClasses, error ? errorClasses : normalClasses]"
    />

    <!-- Input -->
    <input
      v-else
      :type="type"
      :value="modelValue"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      :placeholder="placeholder"
      :disabled="disabled"
      :min="min"
      :max="max"
      :step="step"
      :class="[baseClasses, error ? errorClasses : normalClasses]"
    />

    <!-- Error -->
    <p v-if="error" class="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
      <svg class="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clip-rule="evenodd" />
      </svg>
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: string | number | null
    label?: string
    type?: string
    placeholder?: string
    required?: boolean
    disabled?: boolean
    error?: string
    rows?: number
    min?: number | string
    max?: number | string
    step?: number | string
  }>(),
  {
    type: 'text',
    rows: 3,
  },
)

defineEmits(['update:modelValue'])

const baseClasses =
  'w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:outline-none dark:bg-gray-700 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors'

const normalClasses =
  'border-gray-300 focus:border-blue-500 focus:ring-blue-500/20 dark:border-gray-600'

const errorClasses =
  'border-red-500 focus:border-red-500 focus:ring-red-500/20 dark:border-red-600'
</script>

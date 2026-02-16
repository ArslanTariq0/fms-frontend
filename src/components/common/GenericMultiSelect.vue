<template>
  <div class="w-full">
    <!-- Label -->
    <label
      v-if="label"
      class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
    >
      {{ label }}
      <span v-if="required" class="text-red-500 ml-0.5">*</span>
    </label>

    <!-- Multi-select Container -->
    <div class="relative">
      <div
        :class="[
          'min-h-[120px] max-h-[240px] overflow-y-auto border rounded-lg bg-white dark:bg-gray-800 transition-all',
          error ? 'border-red-500 ring-2 ring-red-500/20' : 'border-gray-300 dark:border-gray-600',
          disabled || loading ? 'opacity-60 cursor-not-allowed bg-gray-50 dark:bg-gray-700' : 'hover:border-gray-400 dark:hover:border-gray-500',
          'focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500'
        ]"
      >
        <!-- Options List -->
        <div class="p-2 space-y-1">
          <label
            v-for="option in options"
            :key="option.id"
            :class="[
              'flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-colors',
              disabled || loading ? 'cursor-not-allowed' : 'hover:bg-gray-100 dark:hover:bg-gray-700',
              isSelected(option.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''
            ]"
          >
            <!-- Custom Checkbox -->
            <div class="relative flex items-center justify-center">
              <input
                type="checkbox"
                :value="option.id"
                :checked="isSelected(option.id)"
                @change="toggleOption(option.id)"
                :disabled="disabled || loading"
                class="peer sr-only"
              />
              <div
                :class="[
                  'w-5 h-5 border-2 rounded flex items-center justify-center transition-all',
                  isSelected(option.id)
                    ? 'bg-blue-600 border-blue-600 dark:bg-blue-500 dark:border-blue-500'
                    : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800',
                  disabled || loading ? '' : 'peer-focus:ring-2 peer-focus:ring-blue-500/20'
                ]"
              >
                <svg
                  v-if="isSelected(option.id)"
                  class="w-3.5 h-3.5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="3"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>

            <!-- Option Label -->
            <span
              :class="[
                'text-sm flex-1',
                isSelected(option.id)
                  ? 'text-gray-900 dark:text-gray-100 font-medium'
                  : 'text-gray-700 dark:text-gray-300'
              ]"
            >
              {{ option.name || option.inventory_name || option.title || option.label }}
            </span>
          </label>

          <!-- Empty State -->
          <div
            v-if="!options || options.length === 0"
            class="text-center py-8 text-gray-500 dark:text-gray-400 text-sm"
          >
            No options available
          </div>
        </div>
      </div>

      <!-- Loading Overlay -->
      <div
        v-if="loading"
        class="absolute inset-0 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-lg flex items-center justify-center"
      >
        <svg class="animate-spin h-6 w-6 text-blue-500" viewBox="0 0 24 24">
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
            fill="none"
          />
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      </div>
    </div>

    <!-- Selected Count & Clear -->
    <div
      v-if="modelValue.length > 0 && !disabled && !loading"
      class="mt-2 flex items-center justify-between text-xs"
    >
      <span class="text-gray-600 dark:text-gray-400">
        {{ modelValue.length }} selected
      </span>
      <button
        @click="clearAll"
        type="button"
        class="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors"
      >
        Clear all
      </button>
    </div>

    <!-- Error Message -->
    <div
      v-if="error"
      class="mt-2 text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5"
    >
      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path
          fill-rule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
          clip-rule="evenodd"
        />
      </svg>
      <span>{{ error }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  label?: string
  modelValue: any[]
  options: any[]
  required?: boolean
  disabled?: boolean
  loading?: boolean
  error?: string | null
}>()

const emit = defineEmits(['update:modelValue'])

const isSelected = (id: any) => {
  return props.modelValue.includes(id)
}

const toggleOption = (id: any) => {
  if (props.disabled || props.loading) return

  const newValue = isSelected(id)
    ? props.modelValue.filter(item => item !== id)
    : [...props.modelValue, id]

  emit('update:modelValue', newValue)
}

const clearAll = () => {
  if (props.disabled || props.loading) return
  emit('update:modelValue', [])
}
</script>
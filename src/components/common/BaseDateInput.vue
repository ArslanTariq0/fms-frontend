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

    <!-- Input wrapper -->
    <div class="relative">

      <!-- Calendar icon (left) -->
      <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
        <svg
          class="w-4 h-4 transition-colors"
          :class="error ? 'text-red-400' : 'text-gray-400 dark:text-gray-500'"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      </div>

      <!-- Native date input -->
      <input
        ref="dateInput"
        type="date"
        :value="modelValue"
        @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
        @click="openPicker"
        :disabled="disabled"
        :class="[
          'w-full pl-9 pr-3 py-2 text-sm rounded-md border transition-all duration-150',
          'bg-white dark:bg-gray-700 dark:text-white',
          'focus:outline-none focus:ring-2',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          // placeholder color when no date selected
          !modelValue ? 'text-gray-400 dark:text-gray-500' : 'text-gray-900 dark:text-white',
          error
            ? 'border-red-500 dark:border-red-600 focus:ring-red-500/20 focus:border-red-500'
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 focus:border-blue-500 focus:ring-blue-500/20',
        ]"
      />
    </div>

    <!-- Error message (matches BaseInput/BaseSelect style) -->
    <p
      v-if="error"
      class="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
    >
      <svg class="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path
          fill-rule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
          clip-rule="evenodd"
        />
      </svg>
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  modelValue:  string | null
  label?:      string
  required?:   boolean
  error?:      string
  disabled?:   boolean
}>()

defineEmits<{ 'update:modelValue': [value: string] }>()

const dateInput = ref<HTMLInputElement | null>(null)

const openPicker = () => {
  if (!dateInput.value) return
  try {
    dateInput.value.showPicker?.()
  } catch {
    dateInput.value.focus()
  }
}
</script>

<style scoped>
/* Hide the browser's native calendar icon — we use our own SVG */
input[type='date']::-webkit-calendar-picker-indicator {
  opacity: 0;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

/* Remove native spin / clear buttons */
input[type='date']::-webkit-inner-spin-button,
input[type='date']::-webkit-clear-button {
  display: none;
}

/* Firefox */
input[type='date'] {
  cursor: pointer;
}

/* Make the date text sit correctly beside the left icon */
input[type='date']:not(:disabled):hover {
  border-color: #9ca3af; /* gray-400 */
}
</style>

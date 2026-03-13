<template>
  <div ref="wrapperRef" class="relative w-full flex flex-col">
    <!-- Label -->
    <label v-if="label" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
      {{ label }}
      <span v-if="required" class="text-red-500">*</span>
    </label>

    <!-- Trigger Button -->
    <button
      type="button"
      @click="toggleDropdown"
      :disabled="disabled"
      :class="[
        'w-full flex items-center justify-between px-3 py-2 text-sm rounded-md border transition-all duration-150',
        'bg-white dark:bg-gray-700 focus:outline-none',
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        error
          ? 'border-red-500 dark:border-red-600 focus:ring-2 focus:ring-red-500/20'
          : isOpen
            ? 'border-blue-500 dark:border-blue-400 ring-2 ring-blue-500/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500',
      ]"
    >
      <!-- Selected value / placeholder -->
      <span
        v-if="!multiple"
        :class="
          selectedLabel ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'
        "
      >
        {{ selectedLabel || placeholder }}
      </span>

      <!-- Multi-select display -->
      <span v-else class="flex-1 text-left">
        <span v-if="selectedOptions.length" class="inline-flex items-center gap-1.5 flex-wrap">
          <span
            v-for="opt in selectedOptions"
            :key="opt.value"
            class="inline-flex items-center bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-medium px-2 py-0.5 rounded-full"
          >
            {{ opt.label }}
          </span>
        </span>
        <span v-else class="text-gray-400 dark:text-gray-500">{{ placeholder }}</span>
      </span>

      <!-- Chevron -->
      <svg
        class="w-4 h-4 flex-shrink-0 ml-2 transition-transform duration-200"
        :class="isOpen ? 'rotate-180 text-blue-500' : 'text-gray-400'"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    <!-- Dropdown Panel -->
    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-1 scale-[0.98]"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 -translate-y-1 scale-[0.98]"
    >
      <div
        v-if="isOpen"
        @mousedown.stop
        class="absolute left-0 right-0 z-[9999] mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-2xl overflow-hidden"
        style="top: 100%"
      >
        <!-- Search -->
        <div class="p-2 border-b border-gray-100 dark:border-gray-700">
          <div class="relative">
            <svg
              class="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              ref="searchInputRef"
              v-model="search"
              type="text"
              placeholder="Search..."
              class="w-full pl-8 pr-3 py-1.5 text-sm rounded-md border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30"
            />
          </div>
        </div>

        <!-- Options list -->
        <div class="overflow-y-auto max-h-48 py-1">
          <!-- Clear option (single, optional) -->
          <div
            v-if="!multiple && selectedLabel && !required"
            @click="clearSelection"
            class="px-3 py-2 text-sm text-gray-400 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2 italic"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
            Clear selection
          </div>

          <!-- Each option -->
          <div
            v-for="option in filteredOptions"
            :key="option.value"
            @click="selectOption(option)"
            :class="[
              'px-3 py-2 text-sm cursor-pointer flex items-center gap-2.5 transition-colors duration-100',
              isSelected(option)
                ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700',
            ]"
          >
            <!-- Multi checkbox -->
            <span
              v-if="multiple"
              :class="[
                'w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors',
                isSelected(option)
                  ? 'bg-blue-500 border-blue-500'
                  : 'border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-700',
              ]"
            >
              <svg
                v-if="isSelected(option)"
                class="w-2.5 h-2.5 text-white"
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
            </span>

            <!-- Single checkmark -->
            <svg
              v-else-if="isSelected(option)"
              class="w-3.5 h-3.5 text-blue-500 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                d="M5 13l4 4L19 7"
              />
            </svg>
            <span v-else class="w-3.5 flex-shrink-0" />

            {{ option.label }}
          </div>

          <!-- Empty state -->
          <div v-if="!filteredOptions.length" class="px-3 py-6 text-center">
            <svg
              class="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <p class="text-xs text-gray-400 dark:text-gray-500">No results for "{{ search }}"</p>
          </div>
        </div>

        <!-- Multi footer -->
        <div
          v-if="multiple && selectedOptions.length > 0"
          class="px-3 py-2 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50 dark:bg-gray-800/80"
        >
          <span class="text-xs text-gray-500 dark:text-gray-400"
            >{{ selectedOptions.length }} selected</span
          >
          <button
            type="button"
            @click.stop="clearSelection"
            class="text-xs text-red-500 hover:text-red-600 font-medium"
          >
            Clear all
          </button>
        </div>
      </div>
    </Transition>

    <!-- Error -->
    <p v-if="error" class="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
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

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick,watch } from 'vue'

const props = defineProps({
  modelValue: [Array, String, Number],
  options: {
    type: Array,
    required: true,
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  placeholder: {
    type: String,
    default: 'Select option',
  },
  label: String,
  required: Boolean,
  disabled: Boolean,
  error: String,
  searchApi: Function

})

const emit = defineEmits(['update:modelValue'])

const isOpen = ref(false)
const search = ref('')
const wrapperRef = ref(null)
const searchInputRef = ref(null)
watch(search, (value) => {
  if (props.searchApi) {
    props.searchApi(value)
  }
})
// ── Toggle ────────────────────────────────────────────────────────────────────
const toggleDropdown = () => {
  if (props.disabled) return
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    search.value = ''
    nextTick(() => searchInputRef.value?.focus())
  }
}

const closeDropdown = () => {
  isOpen.value = false
  search.value = ''
}

// ── Options ───────────────────────────────────────────────────────────────────
// const filteredOptions = computed(() =>
//   props.options.filter((o) => o.label.toLowerCase().includes(search.value.toLowerCase())),
// )
const filteredOptions = computed(() => {
  if (props.searchApi) return props.options

  return props.options.filter((o) =>
    o.label.toLowerCase().includes(search.value.toLowerCase())
  )
})

const selectOption = (option) => {
  if (props.multiple) {
    const newValue = Array.isArray(props.modelValue) ? [...props.modelValue] : []
    const idx = newValue.indexOf(option.value)
    if (idx > -1) newValue.splice(idx, 1)
    else newValue.push(option.value)
    emit('update:modelValue', newValue)
  } else {
    emit('update:modelValue', option.value)
    closeDropdown()
  }
}

const clearSelection = () => {
  emit('update:modelValue', props.multiple ? [] : null)
  if (!props.multiple) closeDropdown()
}

const isSelected = (option) => {
  if (props.multiple)
    return Array.isArray(props.modelValue) && props.modelValue.includes(option.value)
  return props.modelValue === option.value
}

const selectedOptions = computed(() => {
  if (!Array.isArray(props.modelValue)) return []
  return props.options.filter((o) => props.modelValue.includes(o.value))
})

const selectedLabel = computed(
  () => props.options.find((o) => o.value === props.modelValue)?.label ?? null,
)

// ── Outside click ─────────────────────────────────────────────────────────────
const handleClickOutside = (e) => {
  if (wrapperRef.value && !wrapperRef.value.contains(e.target)) {
    closeDropdown()
  }
}

const handleEsc = (e) => {
  if (e.key === 'Escape') closeDropdown()
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleEsc)
})

onUnmounted(() => {
  document.removeEventListener('mousedown', handleClickOutside)
  document.removeEventListener('keydown', handleEsc)
})
</script>

<style scoped>
.overflow-y-auto::-webkit-scrollbar {
  width: 4px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: transparent;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background-color: #d1d5db;
  border-radius: 4px;
}
</style>

<template>
  <div ref="dropdownRef" class="relative w-full flex flex-col">
    <!-- Label upar -->
    <label v-if="label" class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
      {{ label }}
      <span v-if="required" class="text-red-500">*</span>
    </label>

    <!-- Trigger -->
    <div
      class="border rounded-lg px-3 py-2 bg-white dark:bg-gray-800 dark:border-gray-600 cursor-pointer min-h-[30px] flex items-center"
      @click="toggleDropdown"
    >
      <!-- Single Select -->
      <span v-if="!multiple" class="text-sm">
        {{ selectedLabel || placeholder }}
      </span>

      <!-- Multi Select -->
      <div v-else class="flex flex-wrap gap-1 w-full">
        <template v-if="selectedOptions.length">
          <span class="bg-blue-100 text-blue-700 px-3 py-1 rounded text-xs font-medium">
            {{ selectedOptions.length }} Selected
          </span>
        </template>

        <span v-else class="text-gray-400 text-sm">
          {{ placeholder }}
        </span>
      </div>

      <!-- Arrow -->
      <svg
        class="absolute right-3 w-4 h-4 text-gray-400 transition-transform"
        :class="{ 'rotate-180': isOpen }"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </div>

    <!-- Dropdown -->
    <transition name="fade">
      <div
        v-if="isOpen"
        class="absolute z-50 w-full bg-white dark:bg-gray-800 border dark:border-gray-600 rounded-lg mt-1 shadow-lg max-h-64"
      >
        <!-- Search -->
        <input
          v-model="search"
          type="text"
          placeholder="Search..."
          class="w-full px-3 py-2 border-b outline-none text-sm dark:bg-gray-800 dark:text-white dark:border-gray-600"
        />

        <!-- Options -->
        <div class="max-h-40 overflow-y-auto">
          <div
            v-for="option in filteredOptions"
            :key="option.value"
            @click="selectOption(option)"
            class="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm flex items-center gap-2"
          >
            <input v-if="multiple" type="checkbox" :checked="isSelected(option)" readonly />
            {{ option.label }}
          </div>

          <div v-if="!filteredOptions.length" class="px-3 py-2 text-gray-400 text-sm">
            No results found
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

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
})

const emit = defineEmits(['update:modelValue'])

const isOpen = ref(false)
const search = ref('')
const dropdownRef = ref(null)

const toggleDropdown = () => {
  isOpen.value = !isOpen.value
}

const filteredOptions = computed(() =>
  props.options.filter((option) =>
    option.label.toLowerCase().includes(search.value.toLowerCase()),
  ),
)

const selectOption = (option) => {
  if (props.multiple) {
    let newValue = Array.isArray(props.modelValue) ? [...props.modelValue] : []

    const index = newValue.indexOf(option.value)
    if (index > -1) newValue.splice(index, 1)
    else newValue.push(option.value)

    emit('update:modelValue', newValue)
  } else {
    emit('update:modelValue', option.value)
    isOpen.value = false
  }
}

const isSelected = (option) => {
  if (props.multiple) return props.modelValue?.includes(option.value)
  return props.modelValue === option.value
}

const selectedOptions = computed(() => {
  if (!Array.isArray(props.modelValue)) return []
  return props.options.filter((option) => props.modelValue.includes(option.value))
})

const selectedLabel = computed(() => {
  const selected = props.options.find((option) => option.value === props.modelValue)
  return selected?.label
})

/* Outside Click */
const handleClickOutside = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

/* ESC key close */
const handleEsc = (event) => {
  if (event.key === 'Escape') {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleEsc)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleEsc)
})
</script>

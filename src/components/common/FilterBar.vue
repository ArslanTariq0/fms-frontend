<template>
  <div
    class="bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-gray-800 rounded-lg p-4 mb-4"
  >
    <div class="flex items-center justify-between mb-4">
      <h4 class="text-sm font-medium text-gray-700 dark:text-gray-300 pt-3">Filters</h4>
      <div class="flex items-center gap-2">
        <button
          v-if="hasActiveFilters"
          @click="clearAllFilters"
          class="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 pt-3"
        >
          Clear All
        </button>
        <button
          @click="toggleFilters"
          class="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 pt-3"
        >
          {{ showFilters ? 'Hide' : 'Show' }} Filters
        </button>
      </div>
    </div>

    <transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 max-h-0"
      enter-to-class="opacity-100 max-h-96"
      leave-active-class="transition-all duration-200 ease-in"
      leave-from-class="opacity-100 max-h-96"
      leave-to-class="opacity-0 max-h-0"
    >
      <div v-show="showFilters" class="overflow-hidden">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <!-- Quick Date Filters -->
          <div v-if="hasQuickDateFilters" class="col-span-full">
            <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
              Quick Filters
            </label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="quickFilter in quickDateFilters"
                :key="quickFilter.key"
                @click="applyQuickFilter(quickFilter)"
                :class="[
                  'px-3 py-1.5 text-xs font-medium rounded-md transition-colors border',
                  isQuickFilterActive(quickFilter)
                    ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:bg-gray-700',
                ]"
              >
                {{ quickFilter.label }}
              </button>
            </div>
          </div>

          <!-- Dynamic Filter Fields -->
          <template v-for="filter in filterConfig" :key="filter.key">
            <!-- Text Input -->
            <div v-if="filter.type === 'text'" class="flex flex-col">
              <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                {{ filter.label }}
              </label>
              <input
                :value="filters[filter.key]"
                @input="updateFilter(filter.key, ($event.target as HTMLInputElement).value)"
                :placeholder="filter.placeholder"
                type="text"
                class="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
              />
            </div>

            <!-- Select Dropdown -->
            <div v-else-if="filter.type === 'select'" class="flex flex-col">
              <!-- <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                {{ filter.label }}
              </label>  
              <select
                :value="filters[filter.key]"
                @change="updateFilter(filter.key, ($event.target as HTMLSelectElement).value)"
                class="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
              >
                <option value="">{{ filter.placeholder || 'All' }}</option>
                <option
                  v-for="option in filter.options"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </option>
              </select> -->
              <SelectableInput
                :label="filter.label"
                :model-value="filters[filter.key]"
                @update:model-value="updateFilter(filter.key, $event)"
                :options="transformOptionsForSelectableInput(filter.options || [])"
                :placeholder="filter.placeholder"
              />
            </div>

            <!-- Date Input -->
            <div v-else-if="filter.type === 'date'" class="flex flex-col">
              <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                {{ filter.label }}
              </label>
              <div class="relative">
                <input
                  :ref="(el) => setDateInputRef(el as HTMLInputElement, filter.key + 'Input')"
                  :value="filters[filter.key]"
                  @input="updateFilter(filter.key, ($event.target as HTMLInputElement).value)"
                  type="date"
                  class="px-3 py-2 pr-10 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white w-full"
                />
                <button
                  type="button"
                  @click="openDatePicker(filter.key + 'Input')"
                  class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors calendar-icon-btn"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2z"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Date Range -->
            <div v-else-if="filter.type === 'dateRange'" class="flex flex-col sm:col-span-2">
              <div style="display: flex">
                <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                  {{ filter.label }}
                </label>
                <div style="display: flex; justify-content: space-around; width: 70%">
                  <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    from
                  </label>
                  <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    to
                  </label>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <!-- From Date -->
                <div class="relative">
                  <input
                    :ref="(el) => setDateInputRef(el as HTMLInputElement, filter.fromKey + 'Input')"
                    :value="filters[filter.fromKey!]"
                    @input="
                      updateFilter(filter.fromKey!, ($event.target as HTMLInputElement).value)
                    "
                    type="date"
                    placeholder="From"
                    class="px-3 py-2 pr-10 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white w-full"
                  />
                  <button
                    type="button"
                    @click="openDatePicker(filter.fromKey + 'Input')"
                    class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors calendar-icon-btn"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2z"
                      />
                    </svg>
                  </button>
                </div>

                <!-- To Date -->
                <div class="relative">
                  <input
                    :ref="(el) => setDateInputRef(el as HTMLInputElement, filter.toKey + 'Input')"
                    :value="filters[filter.toKey!]"
                    @input="updateFilter(filter.toKey!, ($event.target as HTMLInputElement).value)"
                    type="date"
                    placeholder="To"
                    class="px-3 py-2 pr-10 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white w-full"
                  />
                  <button
                    type="button"
                    @click="openDatePicker(filter.toKey + 'Input')"
                    class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors calendar-icon-btn"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2z"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Boolean/Checkbox -->
            <div v-else-if="filter.type === 'boolean'" class="flex flex-col">
              <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                {{ filter.label }}
              </label>
              <select
                :value="filters[filter.key]"
                @change="updateFilter(filter.key, ($event.target as HTMLSelectElement).value)"
                class="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
              >
                <option value="">All</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>

            <!-- Multi-Select -->
            <div v-else-if="filter.type === 'multiSelect'" class="flex flex-col">
              <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                {{ filter.label }}
              </label>
              <div class="relative">
                <button
                  @click="toggleMultiSelect(filter.key)"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md text-left bg-white dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <span v-if="!getSelectedMultiOptions(filter.key).length" class="text-gray-400">
                    {{ filter.placeholder || 'Select options' }}
                  </span>
                  <span v-else class="truncate">
                    {{ getSelectedMultiOptions(filter.key).join(', ') }}
                  </span>
                  <svg
                    class="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
                <div
                  v-if="openMultiSelects.includes(filter.key)"
                  class="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg dark:bg-gray-800 dark:border-gray-600 max-h-60 overflow-auto"
                >
                  <label
                    v-for="option in filter.options"
                    :key="option.value"
                    class="flex items-center px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      :checked="isMultiOptionSelected(filter.key, option.value)"
                      @change="toggleMultiOption(filter.key, option.value, option.label)"
                      class="mr-2 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span class="text-sm text-gray-700 dark:text-gray-300">{{ option.label }}</span>
                  </label>
                </div>
              </div>
            </div>
          </template>
        </div>

        <!-- Active Filters Display -->
        <div
          v-if="activeFilterTags.length > 0"
          class="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
        >
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-medium text-gray-600 dark:text-gray-400"
              >Active filters:</span
            >
            <span
              v-for="tag in activeFilterTags"
              :key="tag.key"
              class="inline-flex items-center px-1 py-1 text-xs bg-blue-100 text-blue-800 rounded-full dark:bg-blue-900/20 dark:text-blue-400"
            >
              {{ tag.label }}: {{ tag.value }}
              <button
                @click="removeFilter(tag.key)"
                class="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              >
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </span>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import SelectableInput from '../common/SelectableInput.vue'

export interface FilterOption {
  value: string | number
  label: string
}

export interface QuickDateFilter {
  key: string
  label: string
  value: any
}

export interface FilterField {
  key: string
  label: string
  type: 'text' | 'select' | 'date' | 'dateRange' | 'boolean' | 'multiSelect'
  placeholder?: string
  options?: FilterOption[]
  fromKey?: string
  toKey?: string
}

interface Props {
  filterConfig: FilterField[]
  quickDateFilters?: QuickDateFilter[]
  initialFilters?: Record<string, any>
  persistFilters?: boolean
  storageKey?: string
}

const props = withDefaults(defineProps<Props>(), {
  quickDateFilters: () => [],
  initialFilters: () => ({}),
  persistFilters: false,
  storageKey: 'table-filters',
})

const emit = defineEmits<{
  'filters-changed': [filters: Record<string, any>]
  'clear-filters': []
}>()

const showFilters = ref(false)
const filters = ref<Record<string, any>>({})
const openMultiSelects = ref<string[]>([])
const activeQuickFilter = ref<string | null>(null)
// Transform FilterOption[] to SelectableInput format
const transformOptionsForSelectableInput = (options: FilterOption[]) => {
  return options.map((opt) => ({
    id: opt.value,
    name: opt.label,
  }))
}
// List of quick filter keys to track
const QUICK_FILTER_KEYS = ['today', 'this_week', 'this_month']

const loadPersistedFilters = () => {
  if (props.persistFilters && typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(props.storageKey)
      if (saved) {
        return JSON.parse(saved)
      }
    } catch (e) {
      console.warn('Failed to load persisted filters:', e)
    }
  }
  return {}
}

const saveFilters = () => {
  if (props.persistFilters && typeof window !== 'undefined') {
    try {
      localStorage.setItem(props.storageKey, JSON.stringify(filters.value))
    } catch (e) {
      console.warn('Failed to save filters:', e)
    }
  }
}

onMounted(() => {
  const persistedFilters = loadPersistedFilters()
  filters.value = { ...props.initialFilters }

  if (hasActiveFilters.value) {
    showFilters.value = true
  }
})

const hasQuickDateFilters = computed(() => props.quickDateFilters.length > 0)

const hasActiveFilters = computed(() => {
  return Object.values(filters.value).some(
    (value) =>
      value !== null &&
      value !== undefined &&
      value !== '' &&
      !(Array.isArray(value) && value.length === 0),
  )
})

const activeFilterTags = computed(() => {
  const tags: Array<{ key: string; label: string; value: string }> = []

  props.filterConfig.forEach((config) => {
    const value = filters.value[config.key]
    if (value !== null && value !== undefined && value !== '') {
      let displayValue = value

      if (config.type === 'select' && config.options) {
        const option = config.options.find((opt) => opt.value == value)
        displayValue = option ? option.label : value
      } else if (config.type === 'boolean') {
        displayValue = value === 'true' ? 'Yes' : 'No'
      } else if (config.type === 'multiSelect' && Array.isArray(value)) {
        displayValue = value.join(', ')
      }

      tags.push({
        key: config.key,
        label: config.label,
        value: String(displayValue),
      })
    }
  })

  props.filterConfig.forEach((config) => {
    if (config.type === 'dateRange' && config.fromKey && config.toKey) {
      const fromValue = filters.value[config.fromKey]
      const toValue = filters.value[config.toKey]
      if (fromValue || toValue) {
        tags.push({
          key: `${config.fromKey}-${config.toKey}`,
          label: config.label,
          value: `${fromValue || ''} - ${toValue || ''}`,
        })
      }
    }
  })

  return tags
})

const toggleFilters = () => {
  showFilters.value = !showFilters.value
}

const updateFilter = (key: string, value: any) => {
  // Agar date field update ho raha hai, toh quick filter clear karo
  // Agar koi aur field (employee, email, etc.) update ho raha hai, quick filter preserve rakho
  if (isDateRelatedKey(key)) {
    QUICK_FILTER_KEYS.forEach((quickKey) => {
      delete filters.value[quickKey]
    })
    activeQuickFilter.value = null
  }
  // Agar koi aur filter update ho raha hai, toh quick filter preserve rakho
  // (No need to clear quick filters)

  if (value === '' || value === null) {
    delete filters.value[key]
  } else {
    filters.value[key] = value
  }

  filters.value = { ...filters.value }
  saveFilters()
  emit('filters-changed', filters.value)
}

// Helper function: Check if key is date-related
const isDateRelatedKey = (key: string): boolean => {
  // Direct date keys
  if (key === 'date_from' || key === 'date_to' || key.includes('date') || key.includes('Date')) {
    return true
  }

  // Check if it's a date field from filter config
  const field = props.filterConfig.find(
    (f) => f.key === key || f.fromKey === key || f.toKey === key,
  )

  if (field) {
    return field.type === 'date' || field.type === 'dateRange'
  }

  return false
}

const removeFilter = (key: string) => {
  if (key.includes('-')) {
    const [fromKey, toKey] = key.split('-')
    delete filters.value[fromKey]
    delete filters.value[toKey]
  } else {
    delete filters.value[key]
  }

  filters.value = { ...filters.value }
  saveFilters()
  emit('filters-changed', filters.value)
}

const clearAllFilters = () => {
  filters.value = {}
  activeQuickFilter.value = null
  saveFilters()
  emit('clear-filters')
  emit('filters-changed', {})
}

const applyQuickFilter = (quickFilter: QuickDateFilter) => {
  if (activeQuickFilter.value === quickFilter.key) {
    // Same quick filter clicked again - toggle it off
    clearQuickFilterOnly()
    return
  }

  // Clear only quick filter related fields, not all filters
  QUICK_FILTER_KEYS.forEach((key) => {
    delete filters.value[key]
  })

  // Clear date range filters specifically
  props.filterConfig.forEach((config) => {
    if (config.type === 'dateRange') {
      if (config.fromKey) delete filters.value[config.fromKey]
      if (config.toKey) delete filters.value[config.toKey]
    }
  })

  // Apply new quick filter
  if (typeof quickFilter.value === 'object' && !Array.isArray(quickFilter.value)) {
    // Example: { today: true } for attendance
    Object.keys(quickFilter.value).forEach((key) => {
      filters.value[key] = quickFilter.value[key]
    })
  } else {
    filters.value[quickFilter.key] = true
  }

  activeQuickFilter.value = quickFilter.key

  // Emit and save
  filters.value = { ...filters.value }
  saveFilters()
  emit('filters-changed', filters.value)
}

// Helper function: Sirf quick filter clear kare
const clearQuickFilterOnly = () => {
  // Sirf quick filter and date-related fields clear karo
  QUICK_FILTER_KEYS.forEach((key) => {
    delete filters.value[key]
  })

  // Clear date range filters
  props.filterConfig.forEach((config) => {
    if (config.type === 'dateRange') {
      if (config.fromKey) delete filters.value[config.fromKey]
      if (config.toKey) delete filters.value[config.toKey]
    }
  })

  activeQuickFilter.value = null

  // Emit updated filters (baaki filters preserve rahenge)
  filters.value = { ...filters.value }
  saveFilters()
  emit('filters-changed', filters.value)
}
const isQuickFilterActive = (quickFilter: QuickDateFilter) => {
  return activeQuickFilter.value === quickFilter.key
}

const toggleMultiSelect = (key: string) => {
  const index = openMultiSelects.value.indexOf(key)
  if (index > -1) {
    openMultiSelects.value.splice(index, 1)
  } else {
    openMultiSelects.value.push(key)
  }
}

const getSelectedMultiOptions = (key: string): string[] => {
  const value = filters.value[key]
  return Array.isArray(value) ? value : []
}

const isMultiOptionSelected = (key: string, optionValue: any): boolean => {
  const selectedValues = filters.value[key] || []
  return selectedValues.includes(optionValue)
}

const toggleMultiOption = (key: string, optionValue: any, optionLabel: string) => {
  let selectedValues = filters.value[key] || []
  const index = selectedValues.indexOf(optionValue)

  if (index > -1) {
    selectedValues = selectedValues.filter((v: any) => v !== optionValue)
  } else {
    selectedValues = [...selectedValues, optionValue]
  }

  updateFilter(key, selectedValues.length > 0 ? selectedValues : null)
}

const closeMultiSelects = (event: Event) => {
  const target = event.target as Element
  if (!target.closest('.relative')) {
    openMultiSelects.value = []
  }
}

const dateInputRefs = ref<Record<string, HTMLInputElement>>({})

const setDateInputRef = (el: HTMLInputElement | null, key: string) => {
  if (el) {
    dateInputRefs.value[key] = el
  }
}

const openDatePicker = (refName: string) => {
  const input = dateInputRefs.value[refName]

  if (input) {
    if ('showPicker' in input && typeof input.showPicker === 'function') {
      try {
        input.showPicker()
        return
      } catch (error) {
        console.log('showPicker failed, trying alternatives')
      }
    }

    input.focus()

    setTimeout(() => {
      input.click()

      const events = ['mousedown', 'click', 'mouseup']
      events.forEach((eventType) => {
        const event = new MouseEvent(eventType, {
          view: window,
          bubbles: true,
          cancelable: true,
          buttons: 1,
        })
        input.dispatchEvent(event)
      })
    }, 10)
  }
}

onMounted(() => {
  document.addEventListener('click', closeMultiSelects)
})

onUnmounted(() => {
  document.removeEventListener('click', closeMultiSelects)
})

watch(
  () => props.initialFilters,
  (newFilters) => {
    filters.value = { ...filters.value, ...newFilters }
  },
  { deep: true },
)
</script>

<style>
input[type='date'] {
  cursor: pointer;
}

input[type='date']::-webkit-calendar-picker-indicator {
  opacity: 0;
  position: absolute;
  right: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

input[type='date']::-webkit-inner-spin-button {
  display: none;
}

input[type='date']::-webkit-clear-button {
  display: none;
}

.calendar-icon-btn:hover svg {
  transform: scale(1.1);
  transition: transform 0.2s ease;
}

.relative {
  position: relative;
}
</style>

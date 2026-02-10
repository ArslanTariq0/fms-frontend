<template>
  <div class="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
    <!-- Header -->
    <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-800 dark:text-white/90">{{ title }}</h3>
        <div class="flex items-center gap-3">
          <!-- Search -->
          <div v-if="searchable" class="relative">
            <input
              v-model="searchQuery"
              @input="emit('search', searchQuery)"
              type="text"
              placeholder="Search..."
              class="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
            >
            <svg class="absolute inset-y-0 left-3 my-auto h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <slot name="actions"></slot>

          <!-- Refresh Button -->
          <button
            @click="emit('refresh')"
            :disabled="loading"
            class="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"
          >
            <svg class="h-5 w-5 text-gray-500 dark:text-gray-400" :class="{ 'animate-spin': loading }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="overflow-x-auto custom-scrollbar">
      <table class="min-w-full">
        <thead>
        <tr class="border-b border-gray-200 dark:border-gray-700">
          <th
            v-for="col in columns"
            :key="col.key"
            :class="['px-5 py-3 text-left sm:px-6', col.width, getAlignClass(col.align)]"
          >
            <div class="flex items-center gap-2">
              <p class="font-medium text-gray-500 text-xs dark:text-gray-400">{{ col.label }}</p>
              <button v-if="col.sortable" class="flex flex-col items-center text-gray-400 hover:text-gray-600">
                <svg @click="handleSort(col.key, 'asc')" class="w-4 h-4 cursor-pointer" :class="{ 'text-blue-500': isSorted(col.key, 'asc') }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
                </svg>
                <svg @click="handleSort(col.key, 'desc')" class="w-4 h-4 cursor-pointer" :class="{ 'text-blue-500': isSorted(col.key, 'desc') }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </th>
          <th v-if="hasActions" class="px-5 py-3 text-left sm:px-6">
            <p class="font-medium text-gray-500 text-xs dark:text-gray-400">Actions</p>
          </th>
        </tr>
        </thead>

        <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
        <!-- Loading -->
        <tr v-if="loading">
          <td :colspan="totalColumns" class="px-5 py-8 text-center">
            <div class="flex items-center justify-center gap-2">
              <svg class="animate-spin h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span class="text-gray-500 dark:text-gray-400">Loading...</span>
            </div>
          </td>
        </tr>

        <!-- Empty -->
        <tr v-else-if="isEmpty">
          <td :colspan="totalColumns" class="px-5 py-8 text-center">
            <svg class="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p class="mt-2 text-gray-500 dark:text-gray-400">No data available</p>
          </td>
        </tr>

        <!-- Data Rows -->
        <template v-else v-for="(row, idx) in data" :key="getKey(row, idx)">
          <tr class="hover:bg-gray-50/50 dark:hover:bg-gray-800/50">
            <td
              v-for="col in columns"
              :key="col.key"
              :class="['px-5 py-4 sm:px-6', getAlignClass(col.align)]"
            >
              <component v-if="isComponent(col, row)" :is="renderComponent(col, row).component" v-bind="renderComponent(col, row).props" />
              <span v-else-if="col.render" v-html="col.render(getCellValue(row, col.key), row)"></span>
              <span v-else class="text-gray-600 text-sm dark:text-gray-300">{{ formatValue(getCellValue(row, col.key)) }}</span>
            </td>

            <!-- Actions -->
            <td v-if="hasActions" class="px-5 py-4 sm:px-6">
              <div class="flex items-center gap-2">
                <button
                  v-for="action in visibleActions(row)"
                  :key="action.label"
                  @click="action.onClick(row)"
                  :class="['px-3 py-1.5 text-xs font-medium rounded-md transition-colors', getActionClass(action.variant)]"
                >
                  <span v-if="action.icon" class="mr-1">{{ action.icon }}</span>
                  {{ action.label }}
                </button>
              </div>
            </td>
          </tr>

          <!-- Expanded Row -->
          <tr v-if="expandedRowId === row.id" class="bg-gray-50 dark:bg-gray-800/40">
            <td :colspan="totalColumns" class="p-4">
              <div class="relative w-[95%] mx-auto bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                <button @click="expandedRowId = null" class="absolute  right-5 top-1 text-gray-500 hover:text-red-500">✖</button>
                <div class="p-6 max-h-[350px] overflow-y-auto">
                  <slot name="expanded-row" :row="row" />
                </div>
              </div>
            </td>
          </tr>
        </template>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="showPagination" class="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
      <div class="flex items-center justify-between">
        <div class="text-sm text-gray-500 dark:text-gray-400">
          Showing {{ startRecord }} to {{ endRecord }} of {{ pagination.total }} results
        </div>

        <div class="flex items-center gap-2">
          <select
            :value="pagination.pageSize"
            @change="emit('page-size-change', parseInt(($event.target as HTMLSelectElement).value))"
            class="px-3 py-1 text-sm border border-gray-300 rounded-md dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          >
            <option v-for="size in [10, 25, 50, 100]" :key="size" :value="size">{{ size }}</option>
          </select>

          <div class="flex items-center gap-1">
            <button @click="pagination.onPageChange(pagination.currentPage - 1)" :disabled="pagination.currentPage <= 1" class="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-800 dark:border-gray-600">
              Previous
            </button>

            <template v-for="page in visiblePages" :key="page">
              <button v-if="typeof page === 'number'" @click="pagination.onPageChange(page)" :class="['px-3 py-1 text-sm font-medium border rounded-md', page === pagination.currentPage ? 'bg-blue-500 text-white border-blue-500' : 'text-gray-500 bg-white border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-600']">
                {{ page }}
              </button>
              <span v-else class="px-3 py-1 text-sm text-gray-500">{{ page }}</span>
            </template>

            <button @click="pagination.onPageChange(pagination.currentPage + 1)" :disabled="pagination.currentPage >= pagination.totalPages" class="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-800 dark:border-gray-600">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

interface Column {
  key: string
  label: string
  width?: string
  align?: 'left' | 'center' | 'right'
  sortable?: boolean
  render?: (value: any, row: any) => any
}

interface Action {
  label: string
  variant?: 'primary' | 'secondary' | 'danger'
  icon?: string
  onClick: (row: any) => void
  show?: (row: any) => boolean
}

interface Props {
  title?: string
  columns: Column[]
  data: any[]
  loading?: boolean
  pagination?: {
    currentPage: number
    totalPages: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
  }
  actions?: Action[]
  searchable?: boolean
  sort?: { field: string | null; direction: 'asc' | 'desc' | null } | null
  rowKey?: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  search: [query: string]
  sort: [sort: { field: string; direction: 'asc' | 'desc' }]
  refresh: []
  'page-size-change': [size: number]
}>()

const searchQuery = ref('')
const expandedRowId = ref<number | null>(null)

// Computed
const hasActions = computed(() => props.actions && props.actions.length > 0)
const totalColumns = computed(() => props.columns.length + (hasActions.value ? 1 : 0))
const isEmpty = computed(() => !props.data || props.data.length === 0)
const showPagination = computed(() => props.pagination && props.pagination.totalPages > 1)
const startRecord = computed(() => props.pagination ? ((props.pagination.currentPage - 1) * props.pagination.pageSize) + 1 : 0)
const endRecord = computed(() => props.pagination ? Math.min(props.pagination.currentPage * props.pagination.pageSize, props.pagination.total) : 0)

const visiblePages = computed(() => {
  if (!props.pagination) return []
  const { currentPage, totalPages } = props.pagination
  const pages: (number | string)[] = []

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (currentPage > 3) pages.push('...')

    const start = Math.max(2, currentPage - 1)
    const end = Math.min(totalPages - 1, currentPage + 1)
    for (let i = start; i <= end; i++) pages.push(i)

    if (currentPage < totalPages - 2) pages.push('...')
    pages.push(totalPages)
  }
  return pages
})

// Methods
const getKey = (row: any, index: number) => props.rowKey ? row[props.rowKey] : row.id || index
const getCellValue = (row: any, key: string) => key.split('.').reduce((obj, k) => obj?.[k], row)

const formatValue = (value: any): string => {
  if (value == null) return '-'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (value instanceof Date) return value.toLocaleDateString()
  return String(value)
}

const getAlignClass = (align?: string) => ({
  'text-center': align === 'center',
  'text-right': align === 'right'
})

const getActionClass = (variant?: string) => ({
  'bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900/20 dark:text-blue-400': variant === 'primary' || !variant,
  'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300': variant === 'secondary',
  'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/20 dark:text-red-400': variant === 'danger'
})

const visibleActions = (row: any) => props.actions?.filter(a => !a.show || a.show(row)) || []

const handleSort = (field: string, direction: 'asc' | 'desc') => {
  emit('sort', { field, direction })
}

const isSorted = (field: string, direction: 'asc' | 'desc') =>
  props.sort?.field === field && props.sort?.direction === direction

const isComponent = (col: Column, row: any) =>
  col.render && typeof col.render(getCellValue(row, col.key), row) === 'object'

const renderComponent = (col: Column, row: any) =>
  col.render!(getCellValue(row, col.key), row)

const toggleRow = (rowId: number) => {
  expandedRowId.value = expandedRowId.value === rowId ? null : rowId
}

onMounted(() => {
  window.addEventListener('toggle-row', (e: any) => toggleRow(e.detail))
})

onUnmounted(() => {
  window.removeEventListener('toggle-row', (e: any) => toggleRow(e.detail))
})
</script>

<style scoped>
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: #cbd5e0 #f7fafc;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #f7fafc;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e0;
  border-radius: 4px;
}

.dark .custom-scrollbar {
  scrollbar-color: #4a5568 #2d3748;
}

.dark .custom-scrollbar::-webkit-scrollbar-track {
  background: #2d3748;
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #4a5568;
}
</style>

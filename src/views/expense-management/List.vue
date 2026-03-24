<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />

    <div class="space-y-5 sm:space-y-6">

      <!-- ── Summary Stats ─────────────────────────────────────────────────── -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center flex-shrink-0">
            <svg class="w-6 h-6 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                d="M9 7H15M9 11H15M9 15H12M5 3H19C19.5523 3 20 3.44772 20 4V21L17.5 19.5L15 21L12 19.5L9 21L6.5 19.5L4 21V4C4 3.44772 4.44772 3 5 3Z" />
            </svg>
          </div>
          <div>
            <p class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Total Expenses</p>
            <p class="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">
              <span v-if="statsLoading" class="inline-block w-16 h-7 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
              <span v-else>{{ stats?.total_expenses ?? 0 }}</span>
            </p>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/40 flex items-center justify-center flex-shrink-0">
            <svg class="w-6 h-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Total Amount</p>
            <p class="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">
              <span v-if="statsLoading" class="inline-block w-28 h-7 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
              <span v-else>
                Rs. {{ parseFloat(stats?.total_amount ?? '0').toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
              </span>
            </p>
          </div>
        </div>
      </div>

      <!-- ── Filters ────────────────────────────────────────────────────────── -->
      <FilterBar
        :filter-config="filterConfig"
        :quick-date-filters="quickDateFilters"
        @filters-changed="handleFiltersChanged"
        @clear-filters="handleClearFilters"
      />

      <!-- ── Data Table ─────────────────────────────────────────────────────── -->
      <DataTable
        title="Expense Records"
        :columns="columns"
        :data="tableData.data.value"
        :loading="tableData.loading.value"
        :pagination="{
          currentPage: tableData.pagination.currentPage,
          totalPages: tableData.pagination.totalPages,
          pageSize: tableData.pagination.pageSize,
          total: tableData.pagination.total,
          onPageChange: tableData.goToPage,
        }"
        :actions="actions"
        searchable
        @search="tableData.handleSearch"
        @sort="(sort) => sort.field && sort.direction && tableData.handleSort(sort)"
        @refresh="tableData.refresh"
        @page-size-change="tableData.changePageSize"
      >
        <template #actions>
          <BaseButton variant="primary" type="button" @click="openCreateModal">
            <span class="mr-2">+</span>
            Add Expense
          </BaseButton>
        </template>
      </DataTable>

      <!-- Create / Edit Modal -->
      <ExpenseModal
        v-if="showModal"
        :expense="selectedExpense"
        :is-edit="isEditMode"
        @close="closeModal"
        @save="handleSave"
      />

      <!-- ── Two-step Delete Confirm ──────────────────────────────────────── -->
      <div v-if="deleteState.step === 'confirm'" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50" @click="resetDelete" />
        <div class="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 w-full max-w-sm">
          <h3 class="text-base font-semibold text-gray-900 dark:text-white mb-2">Delete Expense</h3>
          <p class="text-sm text-gray-700 dark:text-gray-300 mb-1">
            Are you sure you want to delete
            <strong>{{ deleteState.info?.title }}</strong>
            (Rs. {{ parseFloat(deleteState.info?.amount ?? '0').toLocaleString('en-PK', { minimumFractionDigits: 2 }) }}
            — {{ deleteState.info?.category }})?
          </p>
          <p v-if="deleteState.info?.attachment_count" class="text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-lg px-3 py-2 mt-3 mb-1">
            This will also remove
            <strong>{{ deleteState.info.attachment_count }} attachment(s)</strong>.
          </p>
          <p class="text-xs text-red-600 dark:text-red-400 mt-2 mb-4">This action cannot be undone.</p>
          <div class="flex gap-3 justify-end">
            <button
              @click="resetDelete"
              class="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              @click="confirmDelete"
              :disabled="deleteState.loading"
              class="px-4 py-2 text-sm text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              <svg v-if="deleteState.loading" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Delete Permanently
            </button>
          </div>
        </div>
      </div>

    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, watch, reactive } from 'vue'
import { useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import DataTable from '@/components/common/DataTable.vue'
import FilterBar from '@/components/common/FilterBar.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import ExpenseModal from '@/components/modals/ExpenseModal.vue'
import { useDataTable } from '@/composables/useDataTable'
import { useExpenseFilters } from '@/composables/useExpenseFilters'
import { useToast } from '@/composables/useToast'
import { ExpenseService } from '@/services/ExpenseService'
import type { Expense, ExpenseStatistics, TableColumn } from '@/types/api'
import { formatDate } from '@/utils/form/util/date'

const router = useRouter()
const toast = useToast()
const currentPageTitle = ref('Expenses')
const currentFilters = ref<Record<string, any>>({})

const { filterConfig, quickDateFilters, transformFiltersForAPI } = useExpenseFilters()

// ── Statistics ──────────────────────────────────────────────────────────────
const stats = ref<ExpenseStatistics | null>(null)
const statsLoading = ref(false)

const fetchStats = async () => {
  statsLoading.value = true
  try {
    stats.value = await ExpenseService.getStatistics(transformFiltersForAPI(currentFilters.value))
  } catch {
    // silently fail
  } finally {
    statsLoading.value = false
  }
}

// ── Data Table ──────────────────────────────────────────────────────────────
const {
  data,
  loading,
  pagination,
  sort,
  goToPage,
  handleSearch,
  handleSort,
  refresh,
  changePageSize,
} = useDataTable<Expense>({
  fetchData: async (params) => {
    try {
      const response = await ExpenseService.getAll({
        ...params,
        ...transformFiltersForAPI(currentFilters.value),
      })
      return { results: response.results, count: response.count, total_pages: response.total_pages }
    } catch (error) {
      toast.error('Failed to load expenses.')
      throw error
    }
  },
})

const tableData = { data, loading, pagination, sort, goToPage, handleSearch, handleSort, refresh, changePageSize }

watch(data, fetchStats, { immediate: true })

// ── Filters ─────────────────────────────────────────────────────────────────
const handleFiltersChanged = (filters: Record<string, any>) => {
  currentFilters.value = filters
  tableData.goToPage(1)
  tableData.refresh()
  fetchStats()
}
const handleClearFilters = () => {
  currentFilters.value = {}
  tableData.goToPage(1)
  tableData.refresh()
  fetchStats()
}

// ── Modal state ─────────────────────────────────────────────────────────────
const showModal = ref(false)
const selectedExpense = ref<Expense | null>(null)
const isEditMode = computed(() => selectedExpense.value !== null)

// ── Two-step Delete ─────────────────────────────────────────────────────────
const deleteState = reactive<{
  step: 'idle' | 'confirm'
  id: number | null
  info: { title: string; amount: string; category: string; attachment_count: number } | null
  loading: boolean
}>({ step: 'idle', id: null, info: null, loading: false })

const resetDelete = () => {
  deleteState.step = 'idle'
  deleteState.id = null
  deleteState.info = null
  deleteState.loading = false
}

const initiateDelete = async (row: Expense) => {
  try {
    const result = await ExpenseService.delete(row.id)
    deleteState.id = row.id
    deleteState.info = {
      title: result?.expense?.title ?? row.title,
      amount: result?.expense?.amount ?? row.amount,
      category: result?.expense?.category ?? row.category_name,
      attachment_count: result?.expense?.attachment_count ?? 0,
    }
    deleteState.step = 'confirm'
  } catch (error: any) {
    toast.error(error?.response?.data?.detail ?? 'Failed to initiate delete.')
  }
}

const confirmDelete = async () => {
  if (!deleteState.id) return
  deleteState.loading = true
  try {
    await ExpenseService.delete(deleteState.id, true)
    toast.success('Expense deleted successfully.')
    resetDelete()
    refresh()
    fetchStats()
  } catch (error: any) {
    toast.error(error?.response?.data?.detail ?? 'Failed to delete expense.')
  } finally {
    deleteState.loading = false
  }
}

// ── Columns ─────────────────────────────────────────────────────────────────
const PAYMENT_COLORS: Record<string, string> = {
  CASH: 'text-green-600 bg-green-50 dark:bg-green-900/20',
  CHEQUE: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
  CARD: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20',
  ONLINE: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20',
  OTHER: 'text-gray-600 bg-gray-100 dark:bg-gray-700',
}
const PAYMENT_LABELS: Record<string, string> = {
  CASH: 'Cash', CHEQUE: 'Cheque', CARD: 'Card', ONLINE: 'Online', OTHER: 'Other',
}

const columns: TableColumn[] = [
  {
    key: 'expense_date',
    label: 'Date',
    width: 'w-2/12',
    sortable: true,
    render: (value: string) => formatDate(value),
  },
  {
    key: 'title',
    label: 'Title',
    sortable: true,
  },
  {
    key: 'category_name',
    label: 'Category',
    width: 'w-2/12',
    render: (value: string) =>
      value
        ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300">${value}</span>`
        : '-',
  },
  {
    key: 'amount',
    label: 'Amount',
    width: 'w-2/12',
    sortable: true,
    render: (value: string) =>
      `Rs. ${parseFloat(value || '0').toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  },
  {
    key: 'payment_method',
    label: 'Payment',
    width: 'w-2/12',
    render: (value: string) => {
      const color = PAYMENT_COLORS[value] || 'text-gray-600 bg-gray-100'
      return `<span class="px-2 py-1 rounded-full text-xs font-medium ${color}">${PAYMENT_LABELS[value] || value}</span>`
    },
  },
  {
    key: 'reference_number',
    label: 'Ref No.',
    width: 'w-2/12',
    render: (value: string) => value || '<span class="text-gray-400 text-xs">—</span>',
  },
  {
    key: 'attachments',
    label: 'Files',
    width: 'w-1/12',
    render: (_value: any, row: Expense) => {
      const count = row.attachments?.length ?? row.attachment_count ?? 0
      if (!count) return '<span class="text-gray-400 text-xs">—</span>'
      return `<span class="inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">📎 ${count}</span>`
    },
  },
]

// ── Actions ──────────────────────────────────────────────────────────────────
const actions = [
  {
    label: 'View',
    icon: '👁️',
    variant: 'secondary',
    onClick: (row: Expense) => router.push(`/expenses/${row.id}`),
  },
  {
    label: 'Edit',
    icon: '✏️',
    variant: 'secondary',
    onClick: (row: Expense) => openEditModal(row),
  },
  {
    label: 'Delete',
    icon: '🗑️',
    variant: 'danger',
    onClick: (row: Expense) => initiateDelete(row),
  },
]

// ── Modal methods ────────────────────────────────────────────────────────────
const openCreateModal = () => {
  selectedExpense.value = null
  showModal.value = true
}
const openEditModal = (expense: Expense) => {
  selectedExpense.value = expense
  showModal.value = true
}
const closeModal = () => {
  showModal.value = false
  selectedExpense.value = null
}
const handleSave = (saved: Expense) => {
  if (isEditMode.value) {
    toast.success('Expense updated successfully!')
    closeModal()
    refresh()
    fetchStats()
  } else {
    // Navigate to detail page on create
    closeModal()
    router.push(`/expenses/${saved.id}`)
  }
}
</script>

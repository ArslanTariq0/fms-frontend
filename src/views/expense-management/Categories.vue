<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />

    <div class="space-y-5 sm:space-y-6">
      <DataTable
        title="Expense Categories"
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
            Add Category
          </BaseButton>
        </template>
      </DataTable>

      <!-- Create / Edit Modal -->
      <ExpenseCategoryModal
        v-if="showModal"
        :category="selectedCategory"
        :is-edit="isEditMode"
        @close="closeModal"
        @save="handleSave"
      />

      <!-- Delete Confirm Dialog -->
      <div v-if="showDeleteConfirm" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50" @click="showDeleteConfirm = false; deleteError = null" />
        <div class="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 w-full max-w-sm">
          <h3 class="text-base font-semibold text-gray-900 dark:text-white mb-2">Delete Category</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Are you sure you want to delete <strong>{{ deletingCategory?.name }}</strong>?
          </p>
          <p class="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 mb-3">
            If this category has linked expenses, the deletion will be blocked. You can deactivate it instead.
          </p>

          <!-- API error shown verbatim -->
          <div
            v-if="deleteError"
            class="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-3 text-sm text-red-800 dark:text-red-200"
          >
            {{ deleteError }}
          </div>

          <div class="flex gap-3 justify-end">
            <button
              @click="showDeleteConfirm = false; deleteError = null"
              class="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              v-if="deleteError"
              @click="deactivateInstead"
              :disabled="deleteLoading"
              class="px-4 py-2 text-sm text-white bg-amber-600 hover:bg-amber-700 rounded-md disabled:opacity-50 transition-colors"
            >
              Deactivate Instead
            </button>
            <button
              v-else
              @click="confirmDelete"
              :disabled="deleteLoading"
              class="px-4 py-2 text-sm text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              <svg v-if="deleteLoading" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import DataTable from '@/components/common/DataTable.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import ExpenseCategoryModal from '@/components/modals/ExpenseCategoryModal.vue'
import { useDataTable } from '@/composables/useDataTable'
import { useToast } from '@/composables/useToast'
import { ExpenseCategoryService } from '@/services/ExpenseService'
import type { ExpenseCategory, TableColumn } from '@/types/api'

const toast = useToast()
const currentPageTitle = ref('Expense Categories')

const { data, loading, pagination, sort, goToPage, handleSearch, handleSort, refresh, changePageSize } =
  useDataTable<ExpenseCategory>({
    fetchData: async (params: any) => {
      try {
        const response = await ExpenseCategoryService.getAll(params)
        return { results: response.results, count: response.count, total_pages: response.total_pages }
      } catch (error) {
        toast.error('Failed to load expense categories.')
        throw error
      }
    },
  })

const tableData = { data, loading, pagination, sort, goToPage, handleSearch, handleSort, refresh, changePageSize }

// ── Modal state ─────────────────────────────────────────────────────────────
const showModal = ref(false)
const selectedCategory = ref<ExpenseCategory | null>(null)
const isEditMode = computed(() => selectedCategory.value !== null)

// ── Active toggle ────────────────────────────────────────────────────────────
const togglingId = ref<number | null>(null)

const toggleActive = async (category: ExpenseCategory) => {
  togglingId.value = category.id
  try {
    await ExpenseCategoryService.update(category.id, { is_active: !category.is_active })
    toast.success(`Category ${!category.is_active ? 'activated' : 'deactivated'}.`)
    refresh()
  } catch {
    toast.error('Failed to update category status.')
  } finally {
    togglingId.value = null
  }
}

// ── Delete state ─────────────────────────────────────────────────────────────
const showDeleteConfirm = ref(false)
const deletingCategory = ref<ExpenseCategory | null>(null)
const deleteLoading = ref(false)
const deleteError = ref<string | null>(null)

// ── Columns ──────────────────────────────────────────────────────────────────
const columns: TableColumn[] = [
  { key: 'name', label: 'Name', sortable: true },
  {
    key: 'description',
    label: 'Description',
    render: (value: string) => value || '<span class="text-gray-400 text-xs">—</span>',
  },
  {
    key: 'is_active',
    label: 'Status',
    width: 'w-2/12',
    render: (value: boolean) =>
      value
        ? `<span class="px-2 py-1 rounded-full text-xs font-medium text-green-600 bg-green-50 dark:bg-green-900/20">Active</span>`
        : `<span class="px-2 py-1 rounded-full text-xs font-medium text-gray-500 bg-gray-100 dark:bg-gray-700">Inactive</span>`,
  },
  {
    key: 'created_at',
    label: 'Created',
    width: 'w-2/12',
    render: (value: string) => {
      if (!value) return '-'
      return new Date(value).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })
    },
  },
]

// ── Actions ──────────────────────────────────────────────────────────────────
const actions = [
  {
    label: 'Deactivate',
    icon: '⏸',
    variant: 'secondary',
    onClick: (row: ExpenseCategory) => toggleActive(row),
    show: (row: ExpenseCategory) => row.is_active,
  },
  {
    label: 'Activate',
    icon: '▶',
    variant: 'secondary',
    onClick: (row: ExpenseCategory) => toggleActive(row),
    show: (row: ExpenseCategory) => !row.is_active,
  },
  {
    label: 'Edit',
    icon: '✏️',
    variant: 'secondary',
    onClick: (row: ExpenseCategory) => openEditModal(row),
  },
  {
    label: 'Delete',
    icon: '🗑️',
    variant: 'danger',
    onClick: (row: ExpenseCategory) => openDeleteConfirm(row),
  },
]

// ── Methods ───────────────────────────────────────────────────────────────────
const openCreateModal = () => { selectedCategory.value = null; showModal.value = true }
const openEditModal = (category: ExpenseCategory) => { selectedCategory.value = category; showModal.value = true }
const closeModal = () => { showModal.value = false; selectedCategory.value = null }

const handleSave = () => {
  toast.success(isEditMode.value ? 'Category updated successfully!' : 'Category created successfully!')
  closeModal()
  refresh()
}

const openDeleteConfirm = (category: ExpenseCategory) => {
  deletingCategory.value = category
  deleteError.value = null
  showDeleteConfirm.value = true
}

const confirmDelete = async () => {
  if (!deletingCategory.value) return
  deleteLoading.value = true
  deleteError.value = null
  try {
    await ExpenseCategoryService.delete(deletingCategory.value.id)
    toast.success('Category deleted successfully.')
    showDeleteConfirm.value = false
    refresh()
  } catch (error: any) {
    // Show API error verbatim — 400 means linked expenses exist
    const data = error?.response?.data
    deleteError.value =
      data?.detail ||
      data?.non_field_errors?.[0] ||
      (typeof data === 'string' ? data : null) ||
      'Cannot delete this category.'
  } finally {
    deleteLoading.value = false
  }
}

const deactivateInstead = async () => {
  if (!deletingCategory.value) return
  deleteLoading.value = true
  try {
    await ExpenseCategoryService.update(deletingCategory.value.id, { is_active: false })
    toast.success('Category deactivated.')
    showDeleteConfirm.value = false
    deleteError.value = null
    refresh()
  } catch {
    toast.error('Failed to deactivate category.')
  } finally {
    deleteLoading.value = false
    deletingCategory.value = null
  }
}
</script>

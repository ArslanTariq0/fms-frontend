<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />
    <div class="space-y-5 sm:space-y-6">
      <DataTable
        title="Suppliers"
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
        :actions="filteredActions"
        searchable
        @search="tableData.handleSearch"
        @sort="(sort) => sort.field && sort.direction && tableData.handleSort(sort)"
        @refresh="tableData.refresh"
        @page-size-change="tableData.changePageSize"
      >
        <template #actions>
          <button
            @click="openCreateModal"
            class="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors"
          >
            <span class="mr-2">+</span>
            Add Supplier
          </button>
        </template>
      </DataTable>

      <!-- Create/Edit Modal -->
      <SupplierModal
        v-if="showModal"
        :supplier="selectedSupplier"
        :is-edit="isEditMode"
        @close="closeModal"
        @save="handleSave"
      />

      <!-- Permission denied modal -->
      <div v-if="showPermissionDenied" class="fixed inset-0 z-50 overflow-y-auto">
        <ModelPermissionDenied @close="closeModal"></ModelPermissionDenied>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import DataTable from '@/components/common/DataTable.vue'
import { useDataTable } from '@/composables/useDataTable'
import type { TableColumn, TableAction } from '@/types/table'
import type { Supplier } from '@/types/api'
import SupplierModal from '@/components/modals/SupplierModal.vue'
import ModelPermissionDenied from '@/components/common/ModelPermissionDenied.vue'
import { useToast } from '@/composables/useToast'
import { SupplierService } from '../../services/SupplierManagmentService'
import { useRouter } from 'vue-router'

const router = useRouter()
const toast = useToast()

const currentPageTitle = ref('Suppliers')
const showPermissionDenied = ref(false)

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
} = useDataTable<Supplier>({
  fetchData: async (params) => {
    try {
      const response = await SupplierService.getAll(params)
      return {
        results: response.results,
        count: response.count,
        total_pages: response.total_pages,
      }
    } catch (error) {
      toast.error('Failed to load suppliers')
      throw error
    }
  },
})

const tableData = {
  data,
  loading,
  pagination,
  sort,
  goToPage,
  handleSearch,
  handleSort,
  refresh,
  changePageSize,
}

// Modal state
const showModal = ref(false)
const selectedSupplier = ref<Supplier | null>(null)
const isEditMode = computed(() => selectedSupplier.value !== null)

// Table columns
const columns: TableColumn[] = [
  {
    key: 'name',
    label: 'Supplier Name',
    width: 'w-2/10',
  },
  {
    key: 'phone',
    label: 'Phone',
    width: 'w-2/10',
    render: (value: string) => (value ? value : '<span class="text-gray-400 italic">-</span>'),
  },
  {
    key: 'email',
    label: 'Email',
    width: 'w-2/10',
    render: (value: string) => (value ? value : '<span class="text-gray-400 italic">-</span>'),
  },
  {
    key: 'address',
    label: 'Address',
    width: 'w-3/10',
    render: (value: string) => (value ? value : '<span class="text-gray-400 italic">-</span>'),
  },
  {
    key: 'is_active',
    label: 'Status',
    width: 'w-1/10',
    render: (value: boolean) =>
      value
        ? '<span class="text-green-600 font-medium">Active</span>'
        : '<span class="text-red-500 font-medium">Inactive</span>',
  },
]

// Actions
const baseActions: TableAction[] = [
  { label: 'Edit', icon: '✏️', variant: 'primary', onClick: (row: Supplier) => openEditModal(row) },
  {
    label: 'View',
    icon: '👁️',
    variant: 'secondary',
    onClick: (row: Supplier) => viewSupplier(row),
  },
]

const filteredActions = computed(() => [...baseActions])
const viewSupplier = (supplier: Supplier) => {
  router.push({
    name: 'SupplierDetail',
    params: { id: supplier.id },
  })
}

// Modal methods
const openCreateModal = () => {
  selectedSupplier.value = null
  showModal.value = true
}

const openEditModal = (supplier: Supplier) => {
  selectedSupplier.value = supplier
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  selectedSupplier.value = null
  showPermissionDenied.value = false
}

const handleSave = async (supplierData: Partial<Supplier>) => {
  try {
    if (supplierData) {
      if (isEditMode.value) toast.success('Supplier updated successfully!')
      else toast.success('Supplier created successfully!')
    }
    closeModal()
    refresh()
  } catch (error) {
    toast.error('Failed to save supplier. Please try again.')
  }
}
</script>

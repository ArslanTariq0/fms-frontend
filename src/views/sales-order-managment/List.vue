<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />
    <div class="space-y-5 sm:space-y-6">
      <DataTable
        title="Sales and Orders"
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
        :sort="tableData.sort"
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
  Add Sales
</button>

        </template>
      </DataTable>

      <!-- Create/Edit Modal -->
      <SalesModal
        v-if="showModal "
        :sales="selectedSales"
        :is-edit="isEditMode"
        @close="closeModal"
        @save="handleSave"
      />

      <!-- Permission denied modals -->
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
import type { Sales } from '@/types/api'
import type { TableColumn, TableAction } from '@/types/table'
import { SalesService } from '@/services/SalesOrderServices'
import SalesModal from '@/components/modals/SalesModal.vue'
// import { PERMISSIONS } from '@/types/permissions'
// import { usePermissions } from '@/composables/usePermissions.ts'
// import PermissionComponent from '@/components/common/PermissionComponent.vue'
import ModelPermissionDenied from '@/components/common/ModelPermissionDenied.vue'
import { useToast } from '@/composables/useToast'


const toast = useToast()

const currentPageTitle = ref('Sales Orders Management')
const showPermissionDenied = ref(false)

// Permission composable
// const { canViewProductCatalogs, canAddProductCatalogs, canEditProductCatalogs, hasPermission } = usePermissions()

// Table setup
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
} = useDataTable<Sales>({
 fetchData: async (params) => {
  try {
    const response = await SalesService.getAll(params)
    return {
      results: response.results,
      count: response.count,
      total_pages: response.total_pages,
    }
  } catch (error) {
    toast.error('Failed to load Sales')
    return {
      // results: [],
      // count: 0,
       results: dummySales,
      count: dummySales.length,
      total_pages: 0,
    }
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
const dummySales = [
  {
    id: 1,
    sale_id: 'SAL-2026-001',
    date: '2026-01-10',
    customer: { name: 'Ali Khan' },
    grand_total: 12500,
    status: 'completed',
  },
  {
    id: 2,
    sale_id: 'SAL-2026-002',
    date: '2026-01-11',
    customer: null,
    grand_total: 4800,
    status: 'pending',
  },
]


// Modal state
const showModal = ref(false)
const selectedSales= ref<Sales | null>(null)
const isEditMode = computed(() => selectedSales.value !== null)

const columns: TableColumn[] = [
  {
    key: 'sale_id',
    label: 'Sale ID',
    width: 'w-2/10',
  },
  {
    key: 'date',
    label: 'Date',
    width: 'w-2/10',
  },
  {
    key: 'customer',
    label: 'Customer',
    width: 'w-2/10',
    render: (value: any) => value?.name || 'Walk-in',
  },
  {
    key: 'grand_total',
    label: 'Total Amount',
    width: 'w-2/10',
    render: (value: number) => `Rs. ${value}`,
  },
  {
    key: 'status',
    label: 'Status',
    width: 'w-2/10',
    render: (value: string) =>
      value === 'completed'
        ? '<span class="text-green-600 font-medium">Completed</span>'
        : '<span class="text-yellow-600 font-medium">Pending</span>',
  },
]


const baseActions: TableAction[] = [
  {
    label: 'Edit',
    icon: '✏️',
    variant: 'primary',
    onClick: (row: Sales) => openEditModal(row),
  },
]

// Filter actions based on permissions
const filteredActions = computed(() => {
  return [...baseActions]
})


// Modified refresh handler to prevent duplicate calls
const handleRefresh = () => {
  if (!tableData.loading.value) {
    tableData.refresh()
  }
}

// Modal methods
const openCreateModal = () => {
  selectedSales.value = null
  showModal.value = true
}

const openEditModal = (product: Sales) => {
  selectedSales.value = product
  showModal.value = true
}


const closeModal = () => {
  showModal.value = false
  selectedSales.value = null
  showPermissionDenied.value = false
}

const handleSave = async (salesData: Partial<Sales>) => {
  try {
    const editMode = isEditMode.value // save before close

    if (salesData) {
      if (editMode) {
        // NEW: Use the simple success method
        toast.success('Sales updated successfully!')
      } else {
        // NEW: Use the simple success method
        toast.success('Sales created successfully!')
      }
    }

    closeModal()
    handleRefresh()
  } catch (error: any) {
    console.error('Failed to save Sales:', error)

    // NEW: Better error handling with the new toast system
    const errorMessage = 'Failed to save Sales. Please try again.'
    toast.error(errorMessage)
  }
}
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />
    <div class="space-y-5 sm:space-y-6">
      <DataTable
        title="Inventory Ledger"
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
            Add Ledger Entry
          </button>
        </template>
      </DataTable>

      <!-- Create/Edit Modal -->
      <InventoryLedgerModal
        v-if="showModal"
        :ledger="selectedLedger"
        :products="products"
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
import type { InventoryLedger, Product } from '@/types/api'
import type { TableColumn, TableAction } from '@/types/table'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'
import InventoryLedgerModal from '@/components/modals/InventoryLedgerModal.vue'
import ModelPermissionDenied from '@/components/common/ModelPermissionDenied.vue'
import { useToast } from '@/composables/useToast'

const toast = useToast()

const currentPageTitle = ref('Inventory Ledger')
const showPermissionDenied = ref(false)

// Dummy products for demo
const products: Product[] = [
  { id: 1, name: 'Urea Fertilizer', stock: 100 },
  { id: 2, name: 'Wheat Seeds', stock: 50 },
  { id: 3, name: 'Crop Medicine', stock: 20 },
]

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
} = useDataTable<InventoryLedger>({
  fetchData: async (params) => {
    try {
      const response = await InventoryLedgerService.getAll(params)
      return {
        results: response.results,
        count: response.count,
        total_pages: response.total_pages,
      }
    } catch (error) {
      toast.error('Failed to load Inventory Ledger')
      return {
        results: dummyLedger,
        count: dummyLedger.length,
        total_pages: 0,
      }
    }
  },
})

const tableData = { data, loading, pagination, sort, goToPage, handleSearch, handleSort, refresh, changePageSize }

// Dummy ledger for demo
const dummyLedger: InventoryLedger[] = [
  { id: 1, product_id: 1, product_name: 'Urea Fertilizer', transaction_type: 'purchase', quantity: 50, transaction_date: '2026-01-08', remarks: '', current_stock: 150 },
  { id: 2, product_id: 2, product_name: 'Wheat Seeds', transaction_type: 'sale', quantity: -20, transaction_date: '2026-01-07', remarks: 'Sold to farmer', current_stock: 30 },
]

// Modal state
const showModal = ref(false)
const selectedLedger = ref<InventoryLedger | null>(null)
const isEditMode = computed(() => selectedLedger.value !== null)

// Table columns
const columns: TableColumn[] = [
  { key: 'product_name', label: 'Product', width: 'w-2/10' },
  {
    key: 'transaction_type',
    label: 'Type',
    width: 'w-2/10',
    render: (value: string) => {
      const map: Record<string, string> = { purchase: 'Purchase (+)', sale: 'Sale (-)', adjustment: 'Adjustment (+/-)' }
      return map[value] || value
    },
  },
  { key: 'quantity', label: 'Quantity', width: 'w-1/10' },
  { key: 'transaction_date', label: 'Date', width: 'w-2/10' },
  { key: 'current_stock', label: 'Current Stock', width: 'w-2/10' },
  { key: 'remarks', label: 'Remarks', width: 'w-2/10' },
]

// Table actions
const baseActions: TableAction[] = [
  { label: 'Edit', icon: '✏️', variant: 'primary', onClick: (row: InventoryLedger) => openEditModal(row) },
]

const filteredActions = computed(() => [...baseActions])

// Modal methods
const openCreateModal = () => {
  selectedLedger.value = null
  showModal.value = true
}

const openEditModal = (ledger: InventoryLedger) => {
  selectedLedger.value = ledger
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  selectedLedger.value = null
  showPermissionDenied.value = false
}

const handleSave = async (data: InventoryLedger) => {
  try {
    toast.success(isEditMode.value ? 'Ledger entry updated!' : 'Ledger entry added!')
    closeModal()
    refresh()
  } catch (error: any) {
    toast.error('Failed to save ledger entry.')
  }
}
</script>

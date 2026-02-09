<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />
    <div class="space-y-5 sm:space-y-6">
      <DataTable
        title="Inventory"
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
            Add Inventory
          </button>
        </template>
      </DataTable>

      <!-- Create/Edit Modal -->
      <InventoryLedgerModal
        v-if="showModal"
        :ledger="selectedLedger"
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
import { useRouter } from 'vue-router'
const router = useRouter()
const toast = useToast()

const currentPageTitle = ref('Inventory ')
const showPermissionDenied = ref(false)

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

// Modal state
const showModal = ref(false)
const selectedLedger = ref<InventoryLedger | null>(null)
const isEditMode = computed(() => selectedLedger.value !== null)

// Table columns
const columns: TableColumn[] = [
  {
    key: 'inventory_name',
    label: 'Name',
    width: 'w-2/10',
    render: (value: string) => (value ? value : '<span class="text-gray-400 italic">_</span>'),
  },
  {
    key: 'description',
    label: 'Description',
    width: 'w-4/10',
    render: (value: string) => (value ? value : '<span class="text-gray-400 italic">_</span>'),
  },
  {
    key: 'location',
    label: 'Location',
    width: 'w-2/10',
    render: (value: string) => (value ? value : '<span class="text-gray-400 italic">_</span>'),
  },
]

// Table actions
const baseActions: TableAction[] = [
  {
    label: 'Edit',
    icon: '✏️',
    variant: 'primary',
    onClick: (row: InventoryLedger) => openEditModal(row),
  },
  {
    label: 'View',
    icon: '👁️',
    variant: 'secondary',
    onClick: (row: InventoryLedger) => viewLedger(row),
  },
]

const filteredActions = computed(() => [...baseActions])
const viewLedger = (ledger: InventoryLedger) => {
  router.push({
    name: 'InventoryLedgerDetail',
    params: { id: ledger.id },
  })
}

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

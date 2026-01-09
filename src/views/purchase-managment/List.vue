<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />

    <div class="space-y-5 sm:space-y-6">
      <DataTable
        title="Purchase Records"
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
            class="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600"
          >
            <span class="mr-2">+</span>
            Add Purchase
          </button>
        </template>
      </DataTable>

      <!-- Create/Edit Modal -->
      <PurchaseModal
        v-if="showModal"
        :purchase="selectedPurchase"
        :is-edit="isEditMode"
        @close="closeModal"
        @save="handleSave"
      />
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import DataTable from '@/components/common/DataTable.vue'
import PurchaseModal from '@/components/modals/PurchaseModal.vue'
import { useDataTable } from '@/composables/useDataTable'
import { useToast } from '@/composables/useToast'

interface Purchase {
  id: number
  purchaseNo: string
  supplier: string
  date: string
  totalItems: number
  totalAmount: number
}

const toast = useToast()
const currentPageTitle = ref('Purchase Management')

// Dummy purchase data
const dummyPurchases: Purchase[] = [
  {
    id: 1,
    purchaseNo: 'PUR-2026-001',
    supplier: 'Agro Suppliers Ltd.',
    date: '2026-01-05',
    totalItems: 5,
    totalAmount: 45000,
  },
  {
    id: 2,
    purchaseNo: 'PUR-2026-002',
    supplier: 'Green Fields Co.',
    date: '2026-01-07',
    totalItems: 3,
    totalAmount: 28000,
  },
]

// DataTable composable
const { data, loading, pagination, sort, goToPage, handleSearch, handleSort, refresh, changePageSize } =
  useDataTable<Purchase>({
    fetchData: async () => {
      return {
        results: dummyPurchases,
        count: dummyPurchases.length,
        total_pages: 1,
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
const selectedPurchase = ref<Purchase | null>(null)
const isEditMode = computed(() => selectedPurchase.value !== null)

// Columns
const columns = [
  { key: 'purchaseNo', label: 'Purchase ID', width: 'w-2/10' },
  { key: 'supplier', label: 'Supplier', width: 'w-2/10' },
  { key: 'date', label: 'Date', width: 'w-2/10' },
  { key: 'totalItems', label: 'Items', width: 'w-1/10' },
  {
    key: 'totalAmount',
    label: 'Total Amount',
    width: 'w-2/10',
    render: (value: number) => `Rs. ${value.toLocaleString()}`,
  },
]

// Actions
const baseActions = [
  {
    label: 'Edit',
    icon: '✏️',
    variant: 'secondary',
    onClick: (row: Purchase) => openEditModal(row),
  },
]

const filteredActions = computed(() => [...baseActions])

// Modal methods
const openCreateModal = () => {
  selectedPurchase.value = null
  showModal.value = true
}

const openEditModal = (purchase: Purchase) => {
  selectedPurchase.value = purchase
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  selectedPurchase.value = null
}

// Save handler (dummy logic)
const handleSave = async () => {
  toast.success(
    isEditMode.value
      ? 'Purchase updated successfully!'
      : 'Purchase recorded & inventory updated!'
  )
  closeModal()
  refresh()
}
</script>

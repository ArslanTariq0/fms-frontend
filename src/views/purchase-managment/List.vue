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
import { PurchaseService } from '@/services/PurchaseService'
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



// DataTable composable
const { data, loading, pagination, sort, goToPage, handleSearch, handleSort, refresh, changePageSize } =
  useDataTable<Purchase>({
    fetchData: async (params) => {
    try {
      const response = await PurchaseService.getAll(params)
      return {
        results: response.results,
        count: response.count,
        total_pages: response.total_pages,
      }
    } catch (error) {
      toast.error('Failed to load purchase records. Please try again.')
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
const selectedPurchase = ref<Purchase | null>(null)
const isEditMode = computed(() => selectedPurchase.value !== null)


// Table columns for purchases
const columns: TableColumn[] = [
  {
    key: 'supplier_name',
    label: 'Supplier',
    width: 'w-2/10',
  },
  {
    key: 'purchase_date',
    label: 'Date',
    width: 'w-2/10',
  },
  {
    key: 'items',
    label: 'Items',
    width: 'w-1/10',
    render: (items: any[]) => items?.length || 0,
  },
  {
    key: 'total',
    label: 'Total Amount',
    width: 'w-2/10',
    render: (value: string) => `Rs. ${Number(value).toLocaleString()}`,
  },
  {
    key: 'payment_status',
    label: 'Payment Status',
    width: 'w-2/10',
    render: (value: string) =>
      value === 'FULL'
        ? '<span class="text-green-600 font-medium">Full</span>'
        : value === 'PARTIAL'
        ? '<span class="text-yellow-600 font-medium">Partial</span>'
        : '<span class="text-red-500 font-medium">Pending/Due</span>',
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

const handleSave = async (purchaseData: Partial<Purchase>) => {
  try {
    if (purchaseData) {
      if (isEditMode.value) toast.success('Purchase updated successfully!')
      else toast.success('Purchase created successfully!')
    }
    closeModal()
    refresh()
  } catch (error) {
    toast.error('Failed to save purchase. Please try again.')
  }
}
</script>

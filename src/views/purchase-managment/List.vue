<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />

    <div class="space-y-5 sm:space-y-6">
       <FilterBar
        :filter-config="filterConfig"
        :quick-date-filters="quickDateFilters"
        @filters-changed="handleFiltersChanged"
        @clear-filters="handleClearFilters"
      />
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
          <BaseButton variant="primary" type="button" @click="openCreateModal">
            <span class="mr-2">+</span>
            Add Purchase
          </BaseButton>
        </template>
        <!-- History Expanded Row -->
        <template #expanded-row="{ row }">
          <div
            v-if="activePurchaseId === row.id"
            class="relative bg-gradient-to-b from-gray-50 to-white dark:from-gray-900/50 dark:to-gray-900/30 min-h-[400px]"
          >
            <!-- Timeline Content -->
            <div class="px-8 py-6">
              <HistoryTimeline
                :history-items="historyData"
                :loading="historyLoading"
                type="purchase"
              />
            </div>
          </div>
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
import HistoryTimeline from '@/components/common/HistoryTimeline.vue'
import PurchaseModal from '@/components/modals/PurchaseModal.vue'
import { useDataTable } from '@/composables/useDataTable'
import { useToast } from '@/composables/useToast'
import { PurchaseService } from '@/services/PurchaseService'
import { PurchaseHistoryService } from '../../services/PurchaseHistoryService'
import FilterBar from '@/components/common/FilterBar.vue'
import { usePurchaseFilters } from '@/composables/usePurchaseFilters.ts'
import { useRouter } from 'vue-router'
import { formatDate } from '@/utils/form/util/date'
import BaseButton from '../../components/common/BaseButton.vue'
import type { TableColumn } from '@/types/api.ts'

const router = useRouter()
const currentFilters = ref<Record<string, any>>({})

const { filterConfig, quickDateFilters, transformFiltersForAPI } = usePurchaseFilters()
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
} = useDataTable<Purchase>({
  fetchData: async (params) => {
    try {
     const response = await PurchaseService.getAll({
  ...params,
  ...transformFiltersForAPI(currentFilters.value),
})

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

const columns: TableColumn[] = [
  {
    key: 'supplier_name',
    label: 'Supplier',
    render: (value: string, row: any) => {
      const lockBadge = row.is_consumed
        ? `<span class="ml-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
           🔒 Sold
         </span>`
        : ''
      return `<span>${value || '-'}</span>${lockBadge}`
    }
  },
  {
    key: 'inventory_name',
    label: 'Inventory',
    width: 'w-2/12',
    render: (value: string, row: any) => {
      if (!value && row.inventory) {
        return row.inventory?.name || '-'
      }
      return value || '-'
    },
  },

  {
    key: 'payment_status',
    label: 'Payment Status',
    width: 'w-2/12',
    render: (value: string) => {
      const map: Record<string, string> = {
        FULL: 'Full Paid',
        PARTIAL: 'Partial',
        PENDING: 'Pending',
        DUE: 'Due',
      }
      const colorMap: Record<string, string> = {
        FULL: 'text-green-600 bg-green-50 dark:bg-green-900/20',
        PARTIAL: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20',
        PENDING: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20',
        DUE: 'text-red-600 bg-red-50 dark:bg-red-900/20',
      }
      return `<span class="px-2 py-1 rounded-full text-xs font-medium ${colorMap[value] || 'bg-gray-100'}">${map[value] || value}</span>`
    },
  },
  {
    key: 'total',
    label: 'Total Amount',
    width: 'w-2/12',
    render: (value: number) => {
      return `Rs. ${value?.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}`
    },
  },
  {
    key: 'items_count',
    label: 'Items',
    width: 'w-1/12',
    render: (value: number, row: any) => {
      const count = row.items?.length || value || 0
      return `<span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 text-xs">${count}</span>`
    },
  },
  {
    key: 'invoice_number',
    label: 'Invoice Number',
    width: 'w-1/12',
  },
  {
  key: 'purchase_date',
  label: 'Purchase Date',
  width: 'w-2/12',
  render: (value: string) => formatDate(value),
}

]
const handleFiltersChanged = (filters: Record<string, any>) => {
  currentFilters.value = filters
  tableData.goToPage(1) // reset page
  tableData.refresh()
}

const handleClearFilters = () => {
  currentFilters.value = {}
  tableData.goToPage(1)
  tableData.refresh()
}
// History state
const historyLoading = ref(false)
const historyData = ref<any[]>([])
const activePurchaseId = ref<number | null>(null)

// Fetch history
const fetchHistory = async (purchaseId: number) => {
  historyLoading.value = true
  try {
    const res = await PurchaseHistoryService.getAll({
      purchase_id: purchaseId,
      page: 1,
      page_size: 10,
    })
    historyData.value = res.results
  } catch {
    toast.error('Failed to load history')
  } finally {
    historyLoading.value = false
  }
}

// Actions
const baseActions = [
  {
    label: 'Edit',
    icon: '✏️',
    variant: 'secondary',
    onClick: (row: Purchase) => openEditModal(row),
    show: (row: Purchase) => true, // always show
    disabled: (row: Purchase) => row.is_partially_consumed, // disable if consumed
    tooltip: (row: Purchase) => row.is_partially_consumed
      ? 'Cannot edit — stock from this purchase has been sold'
      : 'Edit purchase',
  },
  {
    label: 'History',
    icon: '📜',
    variant: 'primary',
    onClick: (row: Purchase) => openHistory(row),
  },
  {
    label: 'View',
    icon: '👁️',
    variant: 'secondary',
    onClick: (row: Purchase) => viewPurchase(row),
  },
]
const viewPurchase = (purchase: Purchase) => {
  router.push(`/purchases/${purchase.id}`)
}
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

const openHistory = async (row: Purchase) => {
  window.dispatchEvent(new CustomEvent('toggle-row', { detail: row.id }))
  if (activePurchaseId.value === row.id) return
  activePurchaseId.value = row.id
  await fetchHistory(row.id)
}

const closeHistory = () => {
  activePurchaseId.value = null
  historyData.value = []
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

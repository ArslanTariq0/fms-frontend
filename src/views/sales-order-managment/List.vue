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
          <BaseButton variant="primary" type="button" @click="openCreateModal">
            <span class="mr-2">+</span>
            Add Sales
          </BaseButton>
        </template>

        <!-- History Expanded Row -->
        <template #expanded-row="{ row }">
          <div
            v-if="activeSaleId === row.id"
            class="relative bg-gradient-to-b from-gray-50 to-white dark:from-gray-900/50 dark:to-gray-900/30 min-h-[600px]"
          >
            <!-- Timeline Content -->
            <div class="px-8 py-6">
              <HistoryTimeline :history-items="historyData" :loading="historyLoading" type="sale" />
            </div>
          </div>
        </template>
      </DataTable>

      <!-- Create/Edit Modal -->
      <SalesModal
        v-if="showModal"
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
import HistoryTimeline from '@/components/common/HistoryTimeline.vue'
import { useDataTable } from '@/composables/useDataTable'
import type { Sales } from '@/types/api'
import type { TableColumn, TableAction } from '@/types/table'
import { SalesService } from '@/services/SalesOrderServices'
import SalesModal from '@/components/modals/SalesModal.vue'
import ModelPermissionDenied from '@/components/common/ModelPermissionDenied.vue'
import { useToast } from '@/composables/useToast'
import { SalesHistoryService } from '@/services/SaleHistoryService'
import FilterBar from '@/components/common/FilterBar.vue'
import { useSalesFilters } from '@/composables/useSaleFilters'
import { formatDate } from '@/utils/form/util/date'
import BaseButton from '../../components/common/BaseButton.vue'
import { useRouter } from 'vue-router'
const router = useRouter()

const toast = useToast()
const { filterConfig, quickDateFilters, transformFiltersForAPI } = useSalesFilters()
const currentPageTitle = ref('Sales Orders Management')
const showPermissionDenied = ref(false)
const currentFilters = ref<Record<string, any>>({})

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
      // Transform filters before merging
      const apiFilters = transformFiltersForAPI(currentFilters.value)

      // Merge params with filters
      const requestParams = {
        ...params,
        ...apiFilters,
      }

      console.log('🚀 API Request Params:', requestParams)

      const response = await SalesService.getAll(requestParams)

      return {
        results: response.results,
        count: response.count,
        total_pages: response.total_pages,
      }
    } catch (error) {
      toast.error('Failed to load Sales')
      return {
        results: [],
        count: 0,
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

// Modal state
const showModal = ref(false)
const selectedSales = ref<Sales | null>(null)
const isEditMode = computed(() => selectedSales.value !== null)

// History state
const historyData = ref<any[]>([])
const historyLoading = ref(false)
const activeSaleId = ref<number | null>(null)

// Fetch history
const fetchSaleHistory = async (saleId: number) => {
  historyLoading.value = true
  try {
    const res = await SalesHistoryService.getAll({
      sale_id: saleId,
      page: 1,
      page_size: 10,
    })
    historyData.value = res.results
  } catch {
    toast.error('Failed to load sale history')
  } finally {
    historyLoading.value = false
  }
}

const columns: TableColumn[] = [
  {
    key: 'customer_name',
    label: 'Customer',
    width: 'w-3/12',
    render: (value: string, row: any) => {
      if (!value && row.customer) {
        return row.customer?.name || 'Walk-in Customer'
      }
      return value || 'Walk-in Customer'
    },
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
    key: 'sale_date',
    label: 'Sale Date',
    width: 'w-2/12',
    render: (value: string) => formatDate(value),
  },
]

const baseActions: TableAction[] = [
  {
    label: 'Edit',
    icon: '✏️',
    variant: 'secondary',
    onClick: (row: Sales) => openEditModal(row),
  },
  {
    label: 'History',
    icon: '📜',
    variant: 'primary',
    onClick: (row: Sales) => openHistory(row),
  },
  {
    label: 'View',
    icon: '👁️',
    variant: 'secondary',
    onClick: (row: Sales) => viewSale(row),
  },
]
const viewSale = (sale: Sales) => {
  router.push({ name: 'SaleDetail', params: { id: sale.id } })
}
const filteredActions = computed(() => [...baseActions])

// Modified refresh handler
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

const openEditModal = (sale: Sales) => {
  selectedSales.value = sale
  showModal.value = true
}

const openHistory = async (row: Sales) => {
  window.dispatchEvent(new CustomEvent('toggle-row', { detail: row.id }))
  if (activeSaleId.value === row.id) return
  activeSaleId.value = row.id
  await fetchSaleHistory(row.id)
}

const closeHistory = () => {
  activeSaleId.value = null
  historyData.value = []
}

const closeModal = () => {
  showModal.value = false
  selectedSales.value = null
  showPermissionDenied.value = false
}

const handleSave = async (salesData: Partial<Sales>) => {
  try {
    const editMode = isEditMode.value

    if (salesData) {
      if (editMode) {
        toast.success('Sales updated successfully!')
        closeModal()
        handleRefresh()
      } else {
        toast.success('Sales created successfully!')
        closeModal()
        handleRefresh()
        const invoiceUrl = SalesService.getInvoiceUrl((salesData as any).id)
        window.open(invoiceUrl, '_blank', 'noopener,noreferrer')
      }
    }
  } catch (error: any) {
    console.error('Failed to save Sales:', error)
    const errorMessage = 'Failed to save Sales. Please try again.'
    toast.error(errorMessage)
  }
}
</script>

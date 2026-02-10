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
          <button
            @click="openCreateModal"
            class="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Sales
          </button>
        </template>

        <!-- History Expanded Row -->
        <template #expanded-row="{ row }">
          <div v-if="activeSaleId === row.id" class="p-4 bg-gray-50 dark:bg-gray-900/50">
            <!-- Loading -->
            <div v-if="historyLoading" class="flex items-center gap-2 text-sm text-gray-500">
              <svg
                class="animate-spin h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Loading history...
            </div>

            <!-- Empty State -->
            <div v-else-if="!historyData.length" class="text-center py-6">
              <svg
                class="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">No history found</p>
            </div>

            <!-- History Timeline -->
            <div v-else class="space-y-4">
              <div
                v-for="item in historyData"
                :key="item.id"
                class="relative pl-8 pb-4 border-l-2 border-gray-300 dark:border-gray-700 last:border-0"
              >
                <!-- Timeline Dot -->
                <div
                  class="absolute left-0 top-0 -translate-x-1/2 w-4 h-4 rounded-full bg-blue-500 border-2 border-white dark:border-gray-800"
                ></div>

                <!-- Card -->
                <div
                  class="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <!-- header -->
                  <div class="flex justify-between items-start mb-3">
                    <div>
                      <h4 class="font-semibold text-gray-900 dark:text-white">
                        {{ item.action }}
                      </h4>

                      <p
                        class="text-xs text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1"
                      >
                        👤
                        <span>
                          {{ item.action === 'CREATED' ? 'Created by' : 'Changed by' }}
                        </span>
                        <span class="font-medium text-gray-700 dark:text-gray-300">
                          {{ item.performed_by_name || 'System' }}
                        </span>
                      </p>
                    </div>

                    <span class="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap ml-2">
                      {{ new Date(item.created_at).toLocaleString() }}
                    </span>
                  </div>

                  <!-- Description -->
                  <p class="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    {{ item.change_description }}
                  </p>

                  <!-- Changes -->
                  <div
                    v-if="hasChanges(item)"
                    class="space-y-2 text-sm border-t border-gray-100 dark:border-gray-700 pt-3"
                  >
                    <!-- Customer -->
                    <div
                      v-if="item.old_customer_name !== item.new_customer_name"
                      class="flex items-center gap-2"
                    >
                      <span class="text-gray-500 dark:text-gray-400 min-w-[100px]">Customer:</span>
                      <span class="text-red-600 dark:text-red-400 line-through">{{
                        item.old_customer_name
                      }}</span>
                      <span class="text-gray-400">→</span>
                      <span class="text-green-600 dark:text-green-400 font-medium">{{
                        item.new_customer_name
                      }}</span>
                    </div>

                    <!-- Inventory -->
                    <div
                      v-if="item.old_inventory_name !== item.new_inventory_name"
                      class="flex items-center gap-2"
                    >
                      <span class="text-gray-500 dark:text-gray-400 min-w-[100px]">Inventory:</span>
                      <span class="text-red-600 dark:text-red-400 line-through">{{
                        item.old_inventory_name
                      }}</span>
                      <span class="text-gray-400">→</span>
                      <span class="text-green-600 dark:text-green-400 font-medium">{{
                        item.new_inventory_name
                      }}</span>
                    </div>

                    <!-- Sale Date -->
                    <div
                      v-if="item.old_sale_date !== item.new_sale_date"
                      class="flex items-center gap-2"
                    >
                      <span class="text-gray-500 dark:text-gray-400 min-w-[100px]">Date:</span>
                      <span class="text-red-600 dark:text-red-400 line-through">{{
                        item.old_sale_date
                      }}</span>
                      <span class="text-gray-400">→</span>
                      <span class="text-green-600 dark:text-green-400 font-medium">{{
                        item.new_sale_date
                      }}</span>
                    </div>

                    <!-- Payment Method -->
                    <div
                      v-if="item.old_payment_method !== item.new_payment_method"
                      class="flex items-center gap-2"
                    >
                      <span class="text-gray-500 dark:text-gray-400 min-w-[100px]"
                        >Payment Method:</span
                      >
                      <span class="text-red-600 dark:text-red-400 line-through">{{
                        item.old_payment_method
                      }}</span>
                      <span class="text-gray-400">→</span>
                      <span class="text-green-600 dark:text-green-400 font-medium">{{
                        item.new_payment_method
                      }}</span>
                    </div>

                    <!-- Payment Status -->
                    <div
                      v-if="item.old_payment_status !== item.new_payment_status"
                      class="flex items-center gap-2"
                    >
                      <span class="text-gray-500 dark:text-gray-400 min-w-[100px]"
                        >Payment Status:</span
                      >
                      <span class="text-red-600 dark:text-red-400 line-through">{{
                        item.old_payment_status
                      }}</span>
                      <span class="text-gray-400">→</span>
                      <span class="text-green-600 dark:text-green-400 font-medium">{{
                        item.new_payment_status
                      }}</span>
                    </div>

                    <!-- Subtotal -->
                    <div
                      v-if="item.old_subtotal !== item.new_subtotal"
                      class="flex items-center gap-2"
                    >
                      <span class="text-gray-500 dark:text-gray-400 min-w-[100px]">Subtotal:</span>
                      <span class="text-red-600 dark:text-red-400 line-through">
                        {{ item.old_subtotal }}</span
                      >
                      <span class="text-gray-400">→</span>
                      <span class="text-green-600 dark:text-green-400 font-medium"
                        >Rs. {{ item.new_subtotal }}</span
                      >
                    </div>

                    <!-- Discount -->
                    <div
                      v-if="item.old_discount !== item.new_discount"
                      class="flex items-center gap-2"
                    >
                      <span class="text-gray-500 dark:text-gray-400 min-w-[100px]">Discount:</span>
                      <span class="text-red-600 dark:text-red-400 line-through">
                        {{ item.old_discount }}</span
                      >
                      <span class="text-gray-400">→</span>
                      <span class="text-green-600 dark:text-green-400 font-medium"
                        >Rs. {{ item.new_discount }}</span
                      >
                    </div>

                    <!-- Total -->
                    <div v-if="item.old_total !== item.new_total" class="flex items-center gap-2">
                      <span class="text-gray-500 dark:text-gray-400 min-w-[100px]">Total:</span>
                      <span class="text-red-600 dark:text-red-400 line-through">
                        {{ item.old_total }}</span
                      >
                      <span class="text-gray-400">→</span>
                      <span class="text-green-600 dark:text-green-400 font-medium"
                        >Rs. {{ item.new_total }}</span
                      >
                    </div>

                    <!-- Items Changed -->
                    <div
                      v-if="item.old_items && item.new_items"
                      class="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700"
                    >
                      <p class="font-medium text-gray-700 dark:text-gray-300 mb-2">
                        📦 Items Changed:
                      </p>
                      <div class="space-y-3 ml-4">
                        <div
                          v-for="(newItem, index) in item.new_items"
                          :key="index"
                          class="bg-gray-50 dark:bg-gray-900 rounded p-3"
                        >
                          <div class="font-medium text-gray-800 dark:text-gray-200 mb-2">
                            {{ newItem.product_name }}
                          </div>

                          <div
                            v-if="item.old_items?.[index]?.quantity !== newItem.quantity"
                            class="flex items-center gap-2 text-sm"
                          >
                            <span class="text-gray-500 dark:text-gray-400 min-w-[60px]">Qty:</span>
                            <span class="text-red-600 dark:text-red-400 line-through">
                              {{ item.old_items?.[index]?.quantity }}
                            </span>
                            <span class="text-gray-400">→</span>
                            <span class="text-green-600 dark:text-green-400 font-medium">{{
                              newItem.quantity
                            }}</span>
                          </div>

                          <div
                            v-if="item.old_items?.[index]?.price !== newItem.price"
                            class="flex items-center gap-2 text-sm"
                          >
                            <span class="text-gray-500 dark:text-gray-400 min-w-[60px]"
                              >Price:</span
                            >
                            <span class="text-red-600 dark:text-red-400 line-through"
                              >Rs. {{ item.old_items?.[index]?.price }}</span
                            >
                            <span class="text-gray-400">→</span>
                            <span class="text-green-600 dark:text-green-400 font-medium"
                              >Rs. {{ newItem.price }}</span
                            >
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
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

// Helper function to check if item has changes
const hasChanges = (item: any) => {
  return (
    item.old_customer !== item.new_customer ||
    item.old_inventory !== item.new_inventory ||
    item.old_sale_date !== item.new_sale_date ||
    item.old_payment_method !== item.new_payment_method ||
    item.old_payment_status !== item.new_payment_status ||
    item.old_subtotal !== item.new_subtotal ||
    item.old_discount !== item.new_discount ||
    item.old_total !== item.new_total ||
    (item.old_items && item.new_items)
  )
}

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
    key: 'payment_method',
    label: 'Payment Method',
    width: 'w-2/12',
    render: (value: string) => {
      const map: Record<string, string> = {
        CASH: 'Cash',
        CARD: 'Card',
        BANK_TRANSFER: 'Bank Transfer',
        CHEQUE: 'Cheque',
        OTHER: 'Other',
      }
      return map[value] || value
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
    sortable: true,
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
    render: (value: string) => {
      if (!value) return '-'
      return new Date(value).toLocaleDateString('en-PK', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    },
    sortable: true,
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
      } else {
        toast.success('Sales created successfully!')
      }
    }

    closeModal()
    handleRefresh()
  } catch (error: any) {
    console.error('Failed to save Sales:', error)
    const errorMessage = 'Failed to save Sales. Please try again.'
    toast.error(errorMessage)
  }
}
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="`Inventory: ${inventoryName}`" />

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center min-h-[400px]">
      <div class="text-center">
        <svg
          class="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4"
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
        <p class="text-gray-500 dark:text-gray-400">Loading inventory details...</p>
      </div>
    </div>

    <!-- Main Content -->
    <div v-else class="space-y-6">
      <!-- Inventory Header -->
      <div
        class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
      >
        <div class="flex items-start justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {{ inventoryName }}
            </h1>
            <p class="text-gray-500 dark:text-gray-400 mb-1">Inventory ID: #{{ inventoryId }}</p>

            <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400 mt-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span>{{ inventoryLocation || 'N/A' }}</span>
            </div>

            <p v-if="inventoryDescription" class="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Discription: {{ inventoryDescription }}
            </p>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div
        class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700"
      >
        <div class="border-b border-gray-200 dark:border-gray-700">
          <nav class="flex justify-center gap-26 -mb-px">
            <button
              @click="onTabClick('sales')"
              :class="[
                'px-6 py-4 text-sm font-medium border-b-2 transition-colors',
                activeTab === 'sales'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300',
              ]"
            >
              Sales
            </button>
            <button
              @click="onTabClick('purchases')"
              :class="[
                'px-6 py-4 text-sm font-medium border-b-2 transition-colors',
                activeTab === 'purchases'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300',
              ]"
            >
              Purchases
            </button>
          </nav>
        </div>

        <!-- Sales Tab Content -->
        <div v-show="activeTab === 'sales'" class="p-6">
          <DataTable
            v-if="!salesLoading"
            :title="`Sales for ${inventoryName}`"
            :columns="salesColumns"
            :data="sales"
            :loading="salesLoading"
            :pagination="{
              currentPage: salesPagination.currentPage,
              totalPages: salesPagination.totalPages,
              pageSize: salesPagination.pageSize,
              total: salesPagination.total,
              onPageChange: salesPagination.goToPage,
            }"
            :actions="salesActions"
            searchable
            @search="handleSalesSearch"
            @refresh="handleSalesRefresh"
            @page-size-change="handleSalesPageSizeChange"
          />

          <div v-else class="text-center py-8">
            <svg
              class="animate-spin h-8 w-8 text-blue-600 mx-auto mb-2"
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
            <p class="text-gray-500 dark:text-gray-400 text-sm">Loading sales...</p>
          </div>
        </div>

        <!-- Purchases Tab Content -->
        <div v-show="activeTab === 'purchases'" class="p-6">
          <DataTable
            v-if="!purchasesLoading"
            :title="`Purchases for ${inventoryName}`"
            :columns="purchasesColumns"
            :data="purchases"
            :loading="purchasesLoading"
            :pagination="{
              currentPage: purchasesPagination.currentPage,
              totalPages: purchasesPagination.totalPages,
              pageSize: purchasesPagination.pageSize,
              total: purchasesPagination.total,
              onPageChange: purchasesPagination.goToPage,
            }"
            :actions="purchasesActions"
            searchable
            @search="handlePurchasesSearch"
            @refresh="handlePurchasesRefresh"
            @page-size-change="handlePurchasesPageSizeChange"
          />

          <div v-else class="text-center py-8">
            <svg
              class="animate-spin h-8 w-8 text-blue-600 mx-auto mb-2"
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
            <p class="text-gray-500 dark:text-gray-400 text-sm">Loading purchases...</p>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import DataTable from '@/components/common/DataTable.vue'
import { SalesService } from '@/services/SalesOrderServices'
import { PurchaseService } from '@/services/PurchaseService'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'
import { useToast } from '@/composables/useToast'
import { useDataTable } from '@/composables/useDataTable'
import type { TableColumn, TableAction } from '@/types/table'

const toast = useToast()
const route = useRoute()
const router = useRouter()

const inventoryId = ref<number | null>(null)
const inventoryName = ref('')
const inventoryLocation = ref('')
const inventoryDescription = ref('')

const loading = ref(true)
const activeTab = ref<'sales' | 'purchases'>('sales')

// Sales DataTable setup
const salesColumns: TableColumn[] = [
  {
    key: 'id',
    label: 'Sale ID',
    width: 'w-1/12',
    render: (value: number) => `#${value}`,
  },
  {
    key: 'sale_date',
    label: 'Date',
    width: 'w-2/12',
    render: (value: string) => formatDate(value),
  },
  {
    key: 'customer_name',
    label: 'Customer',
    width: 'w-3/12',
    render: (value: string) => value || 'Walk-in',
  },
  {
    key: 'total',
    label: 'Total',
    width: 'w-2/12',
    render: (value: number) => `Rs ${formatCurrency(value)}`,
    align: 'right',
  },
  {
    key: 'payment_status',
    label: 'Payment Status',
    width: 'w-2/12',
    render: (value: string) => `
      <span class="${getStatusBadgeClass(value)} px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full">
        ${formatPaymentStatus(value)}
      </span>
    `,
    align: 'center',
  },
]

const salesActions: TableAction[] = [
  {
    label: 'View Details',
    icon: '👁️',
    variant: 'primary',
    onClick: (row: any) => viewSaleDetail(row.id),
  },
]

const salesDataTable = useDataTable({
  fetchData: async (params) => {
    if (!inventoryId.value) return { results: [], count: 0, total_pages: 1 }

    try {
      const response = await SalesService.getAll({
        ...params,
        inventory: inventoryId.value,
      })
      return {
        results: response.results || [],
        count: response.count || 0,
        total_pages: response.total_pages || 1,
      }
    } catch (error) {
      toast.error('Failed to load sales data')
      throw error // Error properly handle karein
    }
  },
})

const sales = computed(() => salesDataTable.data.value)
const salesLoading = computed(() => salesDataTable.loading.value)
const salesPagination = {
  currentPage: computed(() => salesDataTable.pagination.currentPage),
  totalPages: computed(() => salesDataTable.pagination.totalPages),
  pageSize: computed(() => salesDataTable.pagination.pageSize),
  total: computed(() => salesDataTable.pagination.total),
  goToPage: salesDataTable.goToPage,
}

const handleSalesSearch = (searchTerm: string) => {
  salesDataTable.handleSearch(searchTerm)
}

const handleSalesRefresh = () => {
  salesDataTable.refresh()
}

const handleSalesPageSizeChange = (size: number) => {
  salesDataTable.changePageSize(size)
}

// Purchases DataTable setup
const purchasesColumns: TableColumn[] = [
  {
    key: 'id',
    label: 'Purchase ID',
    width: 'w-1/12',
    render: (value: number) => `#${value}`,
  },
  {
    key: 'purchase_date',
    label: 'Date',
    width: 'w-2/12',
    render: (value: string) => formatDate(value),
  },
  {
    key: 'supplier_name',
    label: 'Supplier',
    width: 'w-3/12',
    render: (value: string) => value || '-',
  },
  {
    key: 'total',
    label: 'Total',
    width: 'w-2/12',
    render: (value: number) => `Rs ${formatCurrency(value)}`,
    align: 'right',
  },
  {
    key: 'payment_status',
    label: 'Payment Status',
    width: 'w-2/12',
    render: (value: string) => `
      <span class="${getStatusBadgeClass(value)} px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full">
        ${formatPaymentStatus(value)}
      </span>
    `,
    align: 'center',
  },
]

const purchasesActions: TableAction[] = [
  {
    label: 'View Details',
    icon: '👁️',
    variant: 'primary',
    onClick: (row: any) => viewPurchaseDetail(row.id),
  },
]

const purchasesDataTable = useDataTable({
  fetchData: async (params) => {
    // 1. Extra request fix: Jab tak active tab 'purchases' na ho, request na jaye
    // Ya phir simply inventoryId ka check lagayein
    if (!inventoryId.value || activeTab.value !== 'purchases') {
      return { results: [], count: 0, total_pages: 1 }
    }

    try {
      const response = await PurchaseService.getAll({
        ...params,
        inventory: inventoryId.value,
      })
      return {
        results: response.results || [],
        count: response.count || 0,
        total_pages: response.total_pages || 1,
      }
    } catch (error) {
      toast.error('Failed to load purchases data')
      throw error
    }
  },
})

const purchases = computed(() => purchasesDataTable.data.value)
const purchasesLoading = computed(() => purchasesDataTable.loading.value)
const purchasesPagination = {
  currentPage: computed(() => purchasesDataTable.pagination.currentPage),
  totalPages: computed(() => purchasesDataTable.pagination.totalPages),
  pageSize: computed(() => purchasesDataTable.pagination.pageSize),
  total: computed(() => purchasesDataTable.pagination.total),
  goToPage: purchasesDataTable.goToPage,
}

const handlePurchasesSearch = (searchTerm: string) => {
  purchasesDataTable.handleSearch(searchTerm)
}

const handlePurchasesRefresh = () => {
  purchasesDataTable.refresh()
}

const handlePurchasesPageSizeChange = (size: number) => {
  purchasesDataTable.changePageSize(size)
}

onMounted(async () => {
  const id = route.params.id
  if (!id) {
    toast.error('Inventory ID is required')
    router.back()
    return
  }

  inventoryId.value = Number(id)
  await loadInventoryData()
  await salesDataTable.refresh() // Load initial sales data
})

const loadInventoryData = async () => {
  try {
    loading.value = true
    const inventory = await InventoryLedgerService.getById(inventoryId.value!)
    inventoryName.value = inventory.inventory_name || `Inventory #${inventoryId.value}`
    inventoryLocation.value = inventory.location || '-'
    inventoryDescription.value = inventory.description || ''
  } catch (error) {
    console.error('Error loading inventory:', error)
    toast.error('Failed to load inventory details')
  } finally {
    loading.value = false
  }
}

// Watch tab changes to load data on demand
const onTabClick = (tab: 'sales' | 'purchases') => {
  activeTab.value = tab

  // Condition hata kar direct refresh call karo
  if (tab === 'sales') {
    salesDataTable.refresh()
  } else if (tab === 'purchases') {
    purchasesDataTable.refresh()
  }
}

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const formatCurrency = (amount: number) => {
  if (!amount) return '0.00'
  return amount.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const formatPaymentStatus = (status: string) => {
  const statuses: Record<string, string> = {
    FULL: 'Fully Paid',
    PARTIAL: 'Partially Paid',
    PENDING: 'Pending',
    DUE: 'Due',
  }
  return statuses[status] || status
}

const getStatusBadgeClass = (status: string) => {
  const classes: Record<string, string> = {
    FULL: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    PARTIAL: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    PENDING: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    DUE: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  }
  return classes[status] || classes.PENDING
}

const viewSaleDetail = (saleId: number) => {
  router.push(`/sales/${saleId}`)
}

const viewPurchaseDetail = (purchaseId: number) => {
  router.push(`/purchases/${purchaseId}`)
}
</script>

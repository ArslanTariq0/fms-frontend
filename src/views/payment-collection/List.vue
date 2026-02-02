<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />
    <div class="space-y-5 sm:space-y-6">
      <DataTable
        title="Payment Collections"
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
            Add Payment
          </button>
        </template>
      </DataTable>

      <!-- Create/Edit Modal -->
      <ProductCatalogsModal
        v-if="showModal"
        :payment="selectedpayment"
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
import { useDataTable } from '@/composables/useDataTable.ts'
import type { Payment } from '@/types/api.ts'
import type { TableColumn, TableAction } from '@/types/table.ts'
import { PaymentService } from '@/services/PaymentService.ts'
import ProductCatalogsModal from '@/components/modals/ProductCatalogModal.vue'
import ModelPermissionDenied from '@/components/common/ModelPermissionDenied.vue'
import { useToast } from '@/composables/useToast'

const toast = useToast()

const currentPageTitle = ref('Payment Collections')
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
} = useDataTable<Payment>({
  fetchData: async (params) => {
    try {
      const response = await PaymentService.getAll(params)
      return {
        results: response.results,
        count: response.count,
        total_pages: response.total_pages,
      }
    } catch (error) {
      toast.error('Failed to load Payments')
      return {
        // results: [],
        // count: 0,
        results: dummyPayments,
        count: dummyPayments.length,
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
// Dummy Payment Data for Testing
const dummyPayments = [
  {
    id: 1,
    sale_code: 'SAL-2026-001',
    customer_name: 'Ali Khan',
    total_amount: 12500,
    paid_amount: 5000,
    remaining_balance: 7500,
    payment_date: '2026-01-10',
    status: 'pending',
  },
  {
    id: 2,
    sale_code: 'SAL-2026-002',
    customer_name: 'Usman Traders',
    total_amount: 8000,
    paid_amount: 8000,
    remaining_balance: 0,
    payment_date: '2026-01-11',
    status: 'paid',
  },
]
// Modal state
const showModal = ref(false)
const selectedpayment = ref<Payment | null>(null)
const isEditMode = computed(() => selectedpayment.value !== null)

// Payment Collection Table Columns
const paymentColumns: TableColumn[] = [
  {
    key: 'sale_code',
    label: 'Sale Invoice',
    width: 'w-2/10',
  },
  {
    key: 'customer_name',
    label: 'Customer',
    width: 'w-2/10',
    render: (value: string) => value || 'Walk-in',
  },
  {
    key: 'total_amount',
    label: 'Total Amount',
    width: 'w-1/10',
    render: (value: number) => `Rs. ${value}`,
  },
  {
    key: 'paid_amount',
    label: 'Paid Amount',
    width: 'w-1/10',
    render: (value: number) => `Rs. ${value}`,
  },
  {
    key: 'remaining_balance',
    label: 'Remaining Balance',
    width: 'w-1/10',
    render: (value: number) => `Rs. ${value}`,
  },
  {
    key: 'payment_date',
    label: 'Last Payment Date',
    width: 'w-2/10',
    render: (value: string) => new Date(value).toLocaleDateString(),
  },
  {
    key: 'status',
    label: 'Status',
    width: 'w-1/10',
    render: (value: string) =>
      value === 'paid'
        ? '<span class="text-green-600 font-medium">Paid</span>'
        : '<span class="text-red-500 font-medium">Pending</span>',
  },
]

const baseActions: TableAction[] = [
  {
    label: 'Edit',
    icon: '✏️',
    variant: 'primary',
    onClick: (row: Payment) => openEditModal(row),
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
  selectedPayment.value = null
  showModal.value = true
}

const openEditModal = (payment: Payment) => {
  selectedPayment.value = payment
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  selectedPayment.value = null
  showPermissionDenied.value = false
}

const handleSave = async (teamData: Partial<Payment>) => {
  try {
    const editMode = isEditMode.value // save before close

    if (teamData) {
      if (editMode) {
        // NEW: Use the simple success method
        toast.success('Payment updated successfully!')
      } else {
        // NEW: Use the simple success method
        toast.success('Payment created successfully!')
      }
    }

    closeModal()
    handleRefresh()
  } catch (error: any) {
    console.error('Failed to save Payment:', error)

    // NEW: Better error handling with the new toast system
    const errorMessage = 'Failed to save Payment. Please try again.'
    toast.error(errorMessage)
  }
}
</script>

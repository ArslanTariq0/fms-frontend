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
            class="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors"
          >
            <span class="mr-2">+</span>
            Add Purchase Record
          </button>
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
import { useRouter } from 'vue-router'
const router = useRouter()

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

// Table columns
const columns: TableColumn[] = [
  {
    key: 'supplier_name',
    label: 'Supplier',
    width: 'w-2/10',
  },

  {
    key: 'items',
    label: 'Product',
    width: 'w-2/10',
    render: (items: any[]) => {
      if (!items || !items.length) return '-'
      return items.map((item) => item.product_name).join(', ')
    },
  },
  {
    key: 'items',
    label: 'Quantity',
    width: 'w-1/10',
    render: (items: any[]) => {
      if (!items || !items.length) return '-'
      return items.map((item) => item.quantity).join(', ')
    },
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
  {
    key: 'purchase_date',
    label: 'Date',
    width: 'w-2/10',
  },
]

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

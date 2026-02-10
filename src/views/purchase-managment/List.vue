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
          <div v-if="activePurchaseId === row.id" class="p-4 bg-gray-50 dark:bg-gray-900/50">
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
                  <!-- Header -->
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
                    <!-- Simple Fields -->
                    <div
                      v-if="item.old_supplier !== item.new_supplier"
                      class="flex items-center gap-2"
                    >
                      <span class="text-gray-500 dark:text-gray-400 min-w-[100px]">Supplier:</span>
                      <span class="text-red-600 dark:text-red-400 line-through">{{
                        item.old_supplier_name
                      }}</span>
                      <span class="text-gray-400">→</span>
                      <span class="text-green-600 dark:text-green-400 font-medium">{{
                        item.new_supplier_name
                      }}</span>
                    </div>

                    <div
                      v-if="item.old_inventory !== item.new_inventory"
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

                    <div
                      v-if="item.old_purchase_date !== item.new_purchase_date"
                      class="flex items-center gap-2"
                    >
                      <span class="text-gray-500 dark:text-gray-400 min-w-[100px]">Date:</span>
                      <span class="text-red-600 dark:text-red-400 line-through">{{
                        item.old_purchase_date
                      }}</span>
                      <span class="text-gray-400">→</span>
                      <span class="text-green-600 dark:text-green-400 font-medium">{{
                        item.new_purchase_date
                      }}</span>
                    </div>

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

                    <div
                      v-if="item.old_subtotal !== item.new_subtotal"
                      class="flex items-center gap-2"
                    >
                      <span class="text-gray-500 dark:text-gray-400 min-w-[100px]">Subtotal:</span>
                      <span class="text-red-600 dark:text-red-400 line-through"
                        > {{ item.old_subtotal }}</span
                      >
                      <span class="text-gray-400">→</span>
                      <span class="text-green-600 dark:text-green-400 font-medium"
                        >Rs. {{ item.new_subtotal }}</span
                      >
                    </div>

                    <div
                      v-if="item.old_discount !== item.new_discount"
                      class="flex items-center gap-2"
                    >
                      <span class="text-gray-500 dark:text-gray-400 min-w-[100px]">Discount:</span>
                      <span class="text-red-600 dark:text-red-400 line-through"
                        > {{ item.old_discount }}</span
                      >
                      <span class="text-gray-400">→</span>
                      <span class="text-green-600 dark:text-green-400 font-medium"
                        > {{ item.new_discount }}</span
                      >
                    </div>

                    <div v-if="item.old_total !== item.new_total" class="flex items-center gap-2">
                      <span class="text-gray-500 dark:text-gray-400 min-w-[100px]">Total:</span>
                      <span class="text-red-600 dark:text-red-400 line-through"
                        > {{ item.old_total }}</span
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

// Helper function to check if item has changes
const hasChanges = (item: any) => {
  return (
    item.old_supplier !== item.new_supplier ||
    item.old_inventory !== item.new_inventory ||
    item.old_purchase_date !== item.new_purchase_date ||
    item.old_payment_method !== item.new_payment_method ||
    item.old_payment_status !== item.new_payment_status ||
    item.old_subtotal !== item.new_subtotal ||
    item.old_discount !== item.new_discount ||
    item.old_total !== item.new_total ||
    (item.old_items && item.new_items)
  )
}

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

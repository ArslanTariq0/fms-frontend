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
          <nav class="flex -mb-px">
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
          <div v-if="salesLoading" class="text-center py-8">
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

          <div v-else-if="sales.length === 0" class="text-center py-12">
            <svg
              class="w-16 h-16 text-gray-400 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
            </svg>
            <p class="text-gray-500 dark:text-gray-400">No sales found for this inventory</p>
          </div>

          <div v-else class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th
                    class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Sale ID
                  </th>
                  <th
                    class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Date
                  </th>
                  <th
                    class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Customer
                  </th>
                  <th
                    class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Total
                  </th>
                  <th
                    class="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Payment Status
                  </th>
                  <th
                    class="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody
                class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700"
              >
                <tr
                  v-for="sale in sales"
                  :key="sale.id"
                  class="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <td
                    class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white"
                  >
                    #{{ sale.id }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {{ formatDate(sale.sale_date) }}
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">
                    {{ sale.customer_name || 'Walk-in' }}
                  </td>
                  <td
                    class="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-gray-900 dark:text-white"
                  >
                    Rs {{ formatCurrency(sale.total) }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-center">
                    <span
                      :class="[
                        'px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full',
                        getStatusBadgeClass(sale.payment_status),
                      ]"
                    >
                      {{ formatPaymentStatus(sale.payment_status) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-center text-sm">
                    <button
                      @click="viewSaleDetail(sale.id)"
                      class="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Purchases Tab Content -->
        <div v-show="activeTab === 'purchases'" class="p-6">
          <div v-if="purchasesLoading" class="text-center py-8">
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

          <div v-else-if="purchases.length === 0" class="text-center py-12">
            <svg
              class="w-16 h-16 text-gray-400 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <p class="text-gray-500 dark:text-gray-400">No purchases found for this inventory</p>
          </div>

          <div v-else class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th
                    class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Purchase ID
                  </th>
                  <th
                    class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Date
                  </th>
                  <th
                    class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Supplier
                  </th>
                  <th
                    class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Total
                  </th>
                  <th
                    class="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Payment Status
                  </th>
                  <th
                    class="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody
                class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700"
              >
                <tr
                  v-for="purchase in purchases"
                  :key="purchase.id"
                  class="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <td
                    class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white"
                  >
                    #{{ purchase.id }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {{ formatDate(purchase.purchase_date) }}
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">
                    {{ purchase.supplier_name || '-' }}
                  </td>
                  <td
                    class="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-gray-900 dark:text-white"
                  >
                    Rs {{ formatCurrency(purchase.total) }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-center">
                    <span
                      :class="[
                        'px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full',
                        getStatusBadgeClass(purchase.payment_status),
                      ]"
                    >
                      {{ formatPaymentStatus(purchase.payment_status) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-center text-sm">
                    <button
                      @click="viewPurchaseDetail(purchase.id)"
                      class="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { SalesService } from '@/services/SalesOrderServices'
import { PurchaseService } from '@/services/PurchaseService'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'
import { useToast } from '@/composables/useToast'

const toast = useToast()
const route = useRoute()
const router = useRouter()

const inventoryId = ref<number | null>(null)
const inventoryName = ref('')
const inventoryLocation = ref('')
const inventoryDescription = ref('')

const loading = ref(true)
const activeTab = ref<'sales' | 'purchases'>('sales')

const sales = ref<any[]>([])
const salesLoading = ref(false)

const purchases = ref<any[]>([])
const purchasesLoading = ref(false)

onMounted(async () => {
  const id = route.params.id
  if (!id) {
    toast.error('Inventory ID is required')
    router.back()
    return
  }

  inventoryId.value = Number(id)
  await loadInventoryData()
  await loadSales()
})

const loadInventoryData = async () => {
  try {
    loading.value = true
    // Fetch inventory details to get the name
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

const loadSales = async () => {
  try {
    salesLoading.value = true

    const response = await SalesService.getAll({
      inventory_id: inventoryId.value,
    })

    sales.value = response.results || []
  } catch (error) {
    toast.error('Failed to load sales data')
    sales.value = []
  } finally {
    salesLoading.value = false
  }
}

const loadPurchases = async () => {
  try {
    purchasesLoading.value = true
    console.log('Loading purchases for inventory ID:', inventoryId.value)
    const response = await PurchaseService.getAll({
      inventory_id: inventoryId.value,
    })

    purchases.value = response.results || []
  } catch (error) {
    toast.error('Failed to load purchases data')
    purchases.value = []
  } finally {
    purchasesLoading.value = false
  }
}

// Watch tab changes to load data on demand
const switchTab = (tab: 'sales' | 'purchases') => {
  activeTab.value = tab
  if (tab === 'purchases' && purchases.value.length === 0) {
    loadPurchases()
  }
}

// Update the button click handlers
const onTabClick = (tab: 'sales' | 'purchases') => {
  switchTab(tab)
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

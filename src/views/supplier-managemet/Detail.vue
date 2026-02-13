<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="'Supplier Details'" />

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
        <p class="text-gray-500 dark:text-gray-400">Loading supplier details...</p>
      </div>
    </div>

    <!-- Main Content -->
    <div v-else class="space-y-6">
      <!-- Supplier Header -->
      <div
        class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
      >
        <div class="flex items-start justify-between mb-6">
          <div class="flex-1">
            <div class="flex items-center gap-3 mb-3">
              <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ supplier.name }}</h1>
              <span
                class="px-3 py-1 text-xs font-semibold rounded-full"
                :class="
                  supplier.is_active
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                "
              >
                {{ supplier.is_active ? 'Active' : 'Inactive' }}
              </span>
            </div>

            <div class="space-y-2">
              <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                <span>{{ supplier.phone || 'N/A' }}</span>
              </div>

              <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400">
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
                <span>{{ supplier.address || 'N/A' }}</span>
              </div>
            </div>
          </div>

          <div class="text-right">
            <div class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Purchases</div>
            <div class="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {{ supplier.purchases?.length || 0 }}
            </div>
          </div>
        </div>
      </div>

      <!-- Summary Statistics -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div
          class="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 rounded-lg p-5 border border-blue-200 dark:border-blue-700"
        >
          <div class="flex items-center justify-between mb-2">
            <div class="text-sm font-medium text-blue-700 dark:text-blue-300">Total Amount</div>
            <svg
              class="w-8 h-8 text-blue-600 dark:text-blue-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div class="text-2xl font-bold text-blue-900 dark:text-blue-100">
            Rs {{ formatCurrency(calculateTotalAmount()) }}
          </div>
        </div>

        <div
          class="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 rounded-lg p-5 border border-green-200 dark:border-green-700"
        >
          <div class="flex items-center justify-between mb-2">
            <div class="text-sm font-medium text-green-700 dark:text-green-300">Total Discount</div>
            <svg
              class="w-8 h-8 text-green-600 dark:text-green-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
              />
            </svg>
          </div>
          <div class="text-2xl font-bold text-green-900 dark:text-green-100">
            Rs {{ formatCurrency(calculateTotalDiscount()) }}
          </div>
        </div>

        <div
          class="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900 dark:to-purple-800 rounded-lg p-5 border border-purple-200 dark:border-purple-700"
        >
          <div class="flex items-center justify-between mb-2">
            <div class="text-sm font-medium text-purple-700 dark:text-purple-300">Total Items</div>
            <svg
              class="w-8 h-8 text-purple-600 dark:text-purple-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
          </div>
          <div class="text-2xl font-bold text-purple-900 dark:text-purple-100">
            {{ calculateTotalItems() }}
          </div>
        </div>

        <div
          class="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900 dark:to-orange-800 rounded-lg p-5 border border-orange-200 dark:border-orange-700"
        >
          <div class="flex items-center justify-between mb-2">
            <div class="text-sm font-medium text-orange-700 dark:text-orange-300">
              Last Purchase
            </div>
            <svg
              class="w-8 h-8 text-orange-600 dark:text-orange-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <div class="text-lg font-bold text-orange-900 dark:text-orange-100">
            {{ lastPurchaseDate }}
          </div>
        </div>
      </div>

      <!-- Purchase History -->
      <div
        class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
      >
        <h2
          class="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2"
        >
          <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
          Purchase History
        </h2>

        <div
          v-if="!supplier.purchases || supplier.purchases.length === 0"
          class="text-center py-12"
        >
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
          <p class="text-gray-500 dark:text-gray-400 text-lg">No purchases found</p>
        </div>

        <div v-else class="space-y-4">
          <div
            v-for="purchase in supplier.purchases"
            :key="purchase.id"
            class="bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow overflow-hidden"
          >
            <!-- Purchase Header -->
            <div
              class="p-5 bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 border-b border-gray-200 dark:border-gray-700"
            >
              <div class="flex items-center justify-between flex-wrap gap-4">
                <div class="flex items-center gap-4">
                  <div class="bg-blue-600 text-white rounded-lg px-4 py-2 font-bold text-lg">
                    #{{ purchase.id }}
                  </div>
                  <div>
                    <div class="text-sm text-gray-500 dark:text-gray-400">Purchase Date</div>
                    <div class="font-semibold text-gray-900 dark:text-white">
                      {{ formatDate(purchase.purchase_date) }}
                    </div>
                  </div>
                  <div>
                    <div class="text-sm text-gray-500 dark:text-gray-400">Inventory</div>
                    <div class="font-semibold text-gray-900 dark:text-white">
                      {{ purchase.inventory_name }}
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-6">
                  <div class="text-right">
                    <div class="text-sm text-gray-500 dark:text-gray-400">Total Amount</div>
                    <div class="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      Rs {{ formatCurrency(purchase.total) }}
                    </div>
                  </div>
                  <button
                    @click="togglePurchaseDetails(purchase.id)"
                    class="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <svg
                      class="w-6 h-6 text-gray-600 dark:text-gray-400 transition-transform"
                      :class="{ 'rotate-180': expandedPurchases.includes(purchase.id) }"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Purchase Details (Expandable) -->
            <div v-if="expandedPurchases.includes(purchase.id)" class="p-5">
              <!-- Payment Info -->
              <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-5">
                <div
                  class="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                >
                  <div class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase mb-1">
                    Subtotal
                  </div>
                  <div class="text-lg font-bold text-gray-900 dark:text-white">
                    Rs {{ formatCurrency(purchase.subtotal) }}
                  </div>
                </div>
                <div
                  class="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                >
                  <div class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase mb-1">
                    Discount
                  </div>
                  <div class="text-lg font-bold text-red-600 dark:text-red-400">
                    Rs {{ formatCurrency(purchase.discount) }}
                  </div>
                </div>
                <div
                  class="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                >
                  <div class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase mb-1">
                    Payment Method
                  </div>
                  <div class="text-base font-semibold text-gray-900 dark:text-white">
                    {{ formatPaymentMethod(purchase.payment_method) }}
                  </div>
                </div>
                <div
                  class="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                >
                  <div class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase mb-1">
                    Payment Status
                  </div>
                  <div
                    class="text-base font-semibold"
                    :class="getStatusTextClass(purchase.payment_status)"
                  >
                    {{ formatPaymentStatus(purchase.payment_status) }}
                  </div>
                </div>
              </div>

              <!-- Items Table -->
              <div class="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                <table class="w-full">
                  <thead class="bg-gray-100 dark:bg-gray-800">
                    <tr>
                      <th
                        class="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase"
                      >
                        #
                      </th>
                      <th
                        class="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase"
                      >
                        Product
                      </th>
                      <th
                        class="px-4 py-3 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase"
                      >
                        Quantity
                      </th>
                      <th
                        class="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase"
                      >
                        Unit Price
                      </th>
                      <th
                        class="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase"
                      >
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody
                    class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700"
                  >
                    <tr
                      v-for="(item, index) in purchase.items"
                      :key="item.id"
                      class="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <td class="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                        {{ index + 1 }}
                      </td>
                      <td class="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">
                        {{ item.product_name }}
                      </td>
                      <td class="px-4 py-3 text-center text-sm text-gray-900 dark:text-white">
                        {{ item.quantity }}
                      </td>
                      <td class="px-4 py-3 text-right text-sm text-gray-900 dark:text-white">
                        Rs {{ formatCurrency(item.price) }}
                      </td>
                      <td
                        class="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-white"
                      >
                        Rs {{ formatCurrency(item.quantity * item.price) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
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
import { SupplierService } from '@/services/SupplierManagmentService'
import { useToast } from '@/composables/useToast'
import { formatDate } from '@/utils/form/util/date'
const route = useRoute()
const router = useRouter()
const toast = useToast()
const supplier = ref<any>({})
const loading = ref(true)
const expandedPurchases = ref<number[]>([])

onMounted(async () => {
  const supplierId = route.params.id
  if (supplierId) {
    try {
      loading.value = true
      const res = await SupplierService.getDetail(Number(supplierId))
      supplier.value = res
    } catch (error) {
      console.error('Error loading supplier:', error)
      toast.error('Failed to load supplier details')
      router.push({ name: 'Suppliers' })
    } finally {
      loading.value = false
    }
  }
})

const togglePurchaseDetails = (purchaseId: number) => {
  const index = expandedPurchases.value.indexOf(purchaseId)
  if (index > -1) {
    expandedPurchases.value.splice(index, 1)
  } else {
    expandedPurchases.value.push(purchaseId)
  }
}

const calculateTotalAmount = () => {
  if (!supplier.value.purchases) return 0
  return supplier.value.purchases.reduce(
    (sum: number, purchase: any) => sum + parseFloat(purchase.total),
    0,
  )
}

const calculateTotalDiscount = () => {
  if (!supplier.value.purchases) return 0
  return supplier.value.purchases.reduce(
    (sum: number, purchase: any) => sum + parseFloat(purchase.discount || 0),
    0,
  )
}

const calculateTotalItems = () => {
  if (!supplier.value.purchases) return 0
  return supplier.value.purchases.reduce((sum: number, purchase: any) => {
    return sum + purchase.items.reduce((itemSum: number, item: any) => itemSum + item.quantity, 0)
  }, 0)
}

const lastPurchaseDate = computed(() => {
  const purchases = supplier.value?.purchases

  if (!purchases?.length) return 'N/A'

  const latest = purchases.reduce((prev, current) =>
    new Date(current.purchase_date) > new Date(prev.purchase_date) ? current : prev,
  )

  return formatDate(latest.purchase_date)
})
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const formatCurrency = (amount: number | string) => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  if (!num) return '0.00'
  return num.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const formatPaymentMethod = (method: string) => {
  const methods: Record<string, string> = {
    CASH: 'Cash',
    CARD: 'Card',
    BANK_TRANSFER: 'Bank Transfer',
    CHEQUE: 'Cheque',
    OTHER: 'Other',
  }
  return methods[method] || method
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

const getStatusTextClass = (status: string) => {
  const classes: Record<string, string> = {
    FULL: 'text-green-600 dark:text-green-400',
    PARTIAL: 'text-yellow-600 dark:text-yellow-400',
    PENDING: 'text-orange-600 dark:text-orange-400',
    DUE: 'text-red-600 dark:text-red-400',
  }
  return classes[status] || classes.PENDING
}
</script>

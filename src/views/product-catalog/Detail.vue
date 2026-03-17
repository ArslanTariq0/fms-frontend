<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="product?.name || 'Product Details'" />

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center min-h-[400px]">
      <div class="text-center">
        <svg
          class="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <p class="text-gray-500 dark:text-gray-400">Loading product details...</p>
      </div>
    </div>

    <div v-else class="space-y-6">

      <!-- Section 1: Product Header -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div class="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div class="flex items-center gap-3 flex-wrap mb-3">
              <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ product.name }}</h1>

              <!-- Status badge -->
              <span
                class="px-3 py-1 text-xs font-semibold rounded-full"
                :class="product.is_active
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'"
              >
                {{ product.is_active ? 'Active' : 'Inactive' }}
              </span>

              <!-- SKU badge -->
              <span class="px-3 py-1 text-xs font-mono font-semibold rounded-full bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                {{ product.sku || '—' }}
              </span>
            </div>

            <div class="flex items-center gap-6 flex-wrap text-sm text-gray-600 dark:text-gray-400">
              <div class="flex items-center gap-1">
                <span class="font-medium">Category:</span>
                <span class="capitalize">{{ product.category }}</span>
              </div>
              <div class="flex items-center gap-1">
                <span class="font-medium">Unit:</span>
                <span>{{ product.unit }}</span>
              </div>
              <div class="flex items-center gap-1">
                <span class="font-medium">Base Price:</span>
                <span>Rs. {{ formatCurrency(product.price) }}</span>
              </div>
              <div class="flex items-center gap-1">
                <span class="font-medium">Created:</span>
                <span>{{ formatDate(product.created_at) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Section 2: Stats Cards -->
      <div class="mb-2 flex items-center gap-2">
        <span class="text-sm font-medium text-gray-500 dark:text-gray-400">Performance Summary</span>
        <div class="relative group">
          <svg class="w-4 h-4 text-gray-400 cursor-pointer" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div class="absolute left-6 top-0 z-10 hidden group-hover:block w-64 px-3 py-2 text-xs text-white bg-gray-800 dark:bg-gray-700 rounded-lg shadow-lg">
            All figures are net of approved purchase and sale returns.
          </div>
        </div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div class="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
          <div class="text-xs font-medium text-blue-700 dark:text-blue-300 mb-1">Net Purchased</div>
          <div class="text-2xl font-bold text-blue-900 dark:text-blue-100">{{ product.stats.total_purchased_qty }}</div>
          <div class="text-xs text-blue-600 dark:text-blue-400">{{ product.unit }}</div>
        </div>

        <div class="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900 dark:to-purple-800 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
          <div class="text-xs font-medium text-purple-700 dark:text-purple-300 mb-1">Net Sold</div>
          <div class="text-2xl font-bold text-purple-900 dark:text-purple-100">{{ product.stats.total_sold_qty }}</div>
          <div class="text-xs text-purple-600 dark:text-purple-400">{{ product.unit }}</div>
        </div>

        <div
          class="rounded-lg p-4 border"
          :class="product.stats.current_stock < 10
            ? 'bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900 dark:to-red-800 border-red-200 dark:border-red-700'
            : 'bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 border-green-200 dark:border-green-700'"
        >
          <div
            class="text-xs font-medium mb-1"
            :class="product.stats.current_stock < 10
              ? 'text-red-700 dark:text-red-300'
              : 'text-green-700 dark:text-green-300'"
          >
            Current Stock {{ product.stats.current_stock < 10 ? '⚠ Low' : '' }}
          </div>
          <div
            class="text-2xl font-bold"
            :class="product.stats.current_stock < 10
              ? 'text-red-900 dark:text-red-100'
              : 'text-green-900 dark:text-green-100'"
          >
            {{ product.stats.current_stock }}
          </div>
          <div
            class="text-xs"
            :class="product.stats.current_stock < 10
              ? 'text-red-600 dark:text-red-400'
              : 'text-green-600 dark:text-green-400'"
          >
            {{ product.unit }}
          </div>
        </div>

        <div
          class="rounded-lg p-4 border"
          :class="product.stats.gross_profit > 0
            ? 'bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900 dark:to-emerald-800 border-emerald-200 dark:border-emerald-700'
            : product.stats.gross_profit < 0
              ? 'bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900 dark:to-red-800 border-red-200 dark:border-red-700'
              : 'bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-gray-200 dark:border-gray-600'"
        >
          <div
            class="text-xs font-medium mb-1"
            :class="product.stats.gross_profit > 0
              ? 'text-emerald-700 dark:text-emerald-300'
              : product.stats.gross_profit < 0
                ? 'text-red-700 dark:text-red-300'
                : 'text-gray-500 dark:text-gray-400'"
          >
            Gross Profit
          </div>
          <div
            class="text-xl font-bold"
            :class="product.stats.gross_profit > 0
              ? 'text-emerald-900 dark:text-emerald-100'
              : product.stats.gross_profit < 0
                ? 'text-red-700 dark:text-red-300'
                : 'text-gray-600 dark:text-gray-300'"
          >
            Rs. {{ formatCurrency(product.stats.gross_profit) }}
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Avg Purchase Price</div>
          <div class="text-xl font-bold text-gray-900 dark:text-white">Rs. {{ formatCurrency(product.stats.avg_purchase_price) }}</div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Avg Sale Price</div>
          <div class="text-xl font-bold text-gray-900 dark:text-white">Rs. {{ formatCurrency(product.stats.avg_sale_price) }}</div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Net Revenue</div>
          <div class="text-xl font-bold text-gray-900 dark:text-white">Rs. {{ formatCurrency(product.stats.total_revenue) }}</div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Net Cost</div>
          <div class="text-xl font-bold text-gray-900 dark:text-white">Rs. {{ formatCurrency(product.stats.total_cost) }}</div>
        </div>
      </div>

      <!-- Section 3: Stock by Inventory -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 class="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          Stock by Inventory
        </h2>

        <div v-if="!product.stock_by_inventory?.length" class="text-center py-6 text-gray-400">No stock data available</div>

        <div v-else class="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
          <table class="w-full">
            <thead class="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Inventory</th>
                <th class="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Current Stock</th>
              </tr>
            </thead>
            <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
              <tr
                v-for="inv in product.stock_by_inventory"
                :key="inv.inventory_id"
                class="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <td class="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{{ inv.inventory_name }}</td>
                <td class="px-4 py-3 text-right text-sm">
                  <span
                    class="font-semibold"
                    :class="inv.current_stock < 10 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'"
                  >
                    {{ inv.current_stock }} {{ product.unit }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Section 4 & 5: Tabs for Purchases and Sales -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <!-- Tab Headers -->
        <div class="border-b border-gray-200 dark:border-gray-700 px-6 pt-4">
          <div class="flex gap-0">
            <button
              @click="activeTab = 'purchases'"
              class="px-5 py-3 text-sm font-medium border-b-2 transition-colors"
              :class="activeTab === 'purchases'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'"
            >
              Purchases
              <span class="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                {{ product.purchases?.length || 0 }}
              </span>
            </button>
            <button
              @click="activeTab = 'sales'"
              class="px-5 py-3 text-sm font-medium border-b-2 transition-colors"
              :class="activeTab === 'sales'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'"
            >
              Sales
              <span class="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                {{ product.sales?.length || 0 }}
              </span>
            </button>
          </div>
        </div>

        <div class="p-6">
          <!-- Purchase History Table -->
          <div v-if="activeTab === 'purchases'">
            <div v-if="!sortedPurchases.length" class="text-center py-12">
              <svg class="w-14 h-14 text-gray-300 dark:text-gray-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <p class="text-gray-400">No purchases found</p>
            </div>

            <div v-else class="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
              <table class="w-full">
                <thead class="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Purchase #</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase cursor-pointer select-none" @click="toggleSort('purchase_date')">
                      Date <span class="ml-1">{{ sortIndicator('purchase_date') }}</span>
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Supplier</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Qty</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Price/Unit</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Total</th>
                    <th class="px-4 py-3 text-center text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Expiry</th>
                    <th class="px-4 py-3 text-center text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Payment</th>
                  </tr>
                </thead>
                <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                  <tr
                    v-for="p in sortedPurchases"
                    :key="p.purchase_id"
                    class="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <td class="px-4 py-3 text-sm">
                      <RouterLink
                        :to="`/purchases/${p.purchase_id}`"
                        class="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        #{{ p.purchase_id }}
                      </RouterLink>
                    </td>
                    <td class="px-4 py-3 text-sm text-gray-900 dark:text-white">{{ formatDate(p.purchase_date) }}</td>
                    <td class="px-4 py-3 text-sm text-gray-900 dark:text-white">{{ p.supplier_name }}</td>
                    <td class="px-4 py-3 text-right text-sm text-gray-900 dark:text-white">{{ p.quantity }}</td>
                    <td class="px-4 py-3 text-right text-sm text-gray-900 dark:text-white">Rs. {{ formatCurrency(p.price_per_unit) }}</td>
                    <td class="px-4 py-3 text-right text-sm font-semibold text-gray-900 dark:text-white">Rs. {{ formatCurrency(p.total_amount) }}</td>
                    <td class="px-4 py-3 text-center text-sm">
                      <span v-if="!p.expiry_date" class="text-gray-400">—</span>
                      <span
                        v-else
                        :class="isExpired(p.expiry_date) ? 'text-red-600 dark:text-red-400 font-medium' : 'text-gray-900 dark:text-white'"
                      >
                        {{ formatDate(p.expiry_date) }}
                        <span v-if="isExpired(p.expiry_date)" class="ml-1 text-xs">(Expired)</span>
                      </span>
                    </td>
                    <td class="px-4 py-3 text-center">
                      <span class="px-2 py-1 text-xs font-semibold rounded-full" :class="paymentStatusClass(p.payment_status)">
                        {{ p.payment_status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Sales History Table -->
          <div v-if="activeTab === 'sales'">
            <div v-if="!sortedSales.length" class="text-center py-12">
              <svg class="w-14 h-14 text-gray-300 dark:text-gray-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p class="text-gray-400">No sales found</p>
            </div>

            <div v-else class="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
              <table class="w-full">
                <thead class="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Sale Code</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase cursor-pointer select-none" @click="toggleSort('sale_date')">
                      Date <span class="ml-1">{{ sortIndicator('sale_date') }}</span>
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Customer</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Qty</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Price/Unit</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Total</th>
                    <th class="px-4 py-3 text-center text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Type</th>
                  </tr>
                </thead>
                <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                  <tr
                    v-for="s in sortedSales"
                    :key="s.sale_id"
                    class="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <td class="px-4 py-3 text-sm">
                      <RouterLink
                        :to="`/sales/${s.sale_id}`"
                        class="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {{ s.sale_code }}
                      </RouterLink>
                    </td>
                    <td class="px-4 py-3 text-sm text-gray-900 dark:text-white">{{ formatDate(s.sale_date) }}</td>
                    <td class="px-4 py-3 text-sm text-gray-900 dark:text-white">{{ s.customer_name || 'Walk-in' }}</td>
                    <td class="px-4 py-3 text-right text-sm text-gray-900 dark:text-white">{{ s.quantity }}</td>
                    <td class="px-4 py-3 text-right text-sm text-gray-900 dark:text-white">Rs. {{ formatCurrency(s.price_per_unit) }}</td>
                    <td class="px-4 py-3 text-right text-sm font-semibold text-gray-900 dark:text-white">Rs. {{ formatCurrency(s.total_amount) }}</td>
                    <td class="px-4 py-3 text-center">
                      <span
                        class="px-2 py-1 text-xs font-semibold rounded-full capitalize"
                        :class="s.sale_type === 'cash'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'"
                      >
                        {{ s.sale_type }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { ProductCatalogService } from '@/services/ProductCatalogService'
import { useToast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const product = ref<any>(null)
const loading = ref(true)
const activeTab = ref<'purchases' | 'sales'>('purchases')

// Sort state: field + direction (default: newest first)
const sortField = ref<'purchase_date' | 'sale_date'>('purchase_date')
const sortDir = ref<'asc' | 'desc'>('desc')

onMounted(async () => {
  const id = route.params.id
  if (id) {
    try {
      loading.value = true
      product.value = await ProductCatalogService.getDetail(Number(id))
    } catch {
      toast.error('Failed to load product details')
      router.push({ name: 'Product' })
    } finally {
      loading.value = false
    }
  }
})

const toggleSort = (field: 'purchase_date' | 'sale_date') => {
  if (sortField.value === field) {
    sortDir.value = sortDir.value === 'desc' ? 'asc' : 'desc'
  } else {
    sortField.value = field
    sortDir.value = 'desc'
  }
}

const sortIndicator = (field: string) => {
  if (sortField.value !== field) return '↕'
  return sortDir.value === 'desc' ? '↓' : '↑'
}

const sortedPurchases = computed(() => {
  if (!product.value?.purchases) return []
  return [...product.value.purchases].sort((a, b) => {
    const aTime = new Date(a.purchase_date).getTime()
    const bTime = new Date(b.purchase_date).getTime()
    return sortDir.value === 'desc' ? bTime - aTime : aTime - bTime
  })
})

const sortedSales = computed(() => {
  if (!product.value?.sales) return []
  return [...product.value.sales].sort((a, b) => {
    const aTime = new Date(a.sale_date).getTime()
    const bTime = new Date(b.sale_date).getTime()
    return sortDir.value === 'desc' ? bTime - aTime : aTime - bTime
  })
})

const formatDate = (dateString: string) => {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const formatCurrency = (amount: number | string) => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  if (isNaN(num)) return '0.00'
  return num.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const isExpired = (dateString: string) => {
  return new Date(dateString) < new Date()
}

const paymentStatusClass = (status: string) => {
  const map: Record<string, string> = {
    FULL: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    PARTIAL: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    PENDING: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  }
  return map[status] || map.PENDING
}
</script>

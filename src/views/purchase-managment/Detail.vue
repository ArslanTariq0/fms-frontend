<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="'Purchase Details'" />

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center min-h-[400px]">
      <div class="text-center">
        <svg class="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p class="text-gray-500 dark:text-gray-400">Loading purchase details...</p>
      </div>
    </div>

    <!-- Main Content -->
    <div v-else class="space-y-6">

      <!-- Purchase Header -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div class="flex items-start justify-between mb-6">
          <div>
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">Purchase #{{ purchase.id }}</h1>
            <div class="flex items-center gap-2 text-gray-500 dark:text-gray-400">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span class="text-sm">{{ formatDate(purchase.purchase_date) }}</span>
            </div>
          </div>
          <div class="text-right">
            <div class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Amount</div>
            <div class="text-3xl font-bold text-blue-600 dark:text-blue-400">Rs {{ formatCurrency(purchase.total) }}</div>
          </div>
        </div>
      </div>
<!-- Other Info -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase mb-1">Supplier</div>
          <div class="text-base font-semibold text-gray-900 dark:text-white">{{ purchase.supplier_name || '-' }}</div>
        </div>
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase mb-1">Inventory</div>
          <div class="text-base font-semibold text-gray-900 dark:text-white">{{ purchase.inventory_name || '-' }}</div>
        </div>
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase mb-1">Payment Method</div>
          <div class="text-base font-semibold text-gray-900 dark:text-white">{{ formatPaymentMethod(purchase.payment_method) }}</div>
        </div>
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase mb-1">Payment Status</div>
          <div class="text-base font-semibold" :class="getStatusTextClass(purchase.payment_status)">{{ formatPaymentStatus(purchase.payment_status) }}</div>
        </div>
      </div>
      <!-- Subtotal, Discount, Total -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-sm text-gray-600 dark:text-gray-400 mb-1">Subtotal</div>
          <div class="text-xl font-bold text-gray-900 dark:text-white">Rs {{ formatCurrency(purchase.subtotal || purchase.total) }}</div>
        </div>
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-sm text-gray-600 dark:text-gray-400 mb-1">Discount</div>
          <div class="text-xl font-bold text-red-600 dark:text-red-400">Rs {{ formatCurrency(purchase.discount || 0) }}</div>
        </div>
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Amount</div>
          <div class="text-xl font-bold text-blue-600 dark:text-blue-400">Rs {{ formatCurrency(purchase.total) }}</div>
        </div>
      </div>

      <!-- Purchase Items Table -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 overflow-x-auto">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Purchase Items</h2>
        <table class="w-full">
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">#</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Product</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Quantity</th>

              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Unit Price</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Remaining Qty</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total</th>
            </tr>
          </thead>
          <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            <tr v-for="(item, index) in purchase.items" :key="item.id" class="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{{ index + 1 }}</td>
              <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">{{ item.product_name }}</td>
              <td class="px-6 py-4 text-center text-sm text-gray-900 dark:text-white">{{ item.quantity }}</td>

              <td class="px-6 py-4 text-right text-sm text-gray-900 dark:text-white">Rs {{ formatCurrency(item.price) }}</td>
              <td class="px-6 py-4 text-right text-sm text-gray-900 dark:text-white">{{ item.remaining_quantity }}</td>
              <td class="px-6 py-4 text-right text-sm font-bold text-gray-900 dark:text-white">Rs {{ formatCurrency(item.quantity * item.price) }}</td>
            </tr>
          </tbody>
          <tfoot class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <td colspan="5" class="px-6 py-4 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">Grand Total:</td>
              <td class="px-6 py-4 text-right text-lg font-bold text-blue-600 dark:text-blue-400">Rs {{ formatCurrency(purchase.total) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- Purchase Payments -->
<div
  v-if="purchase.payments && purchase.payments.length"
  class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 overflow-x-auto"
>
  <div class="flex items-center justify-between mb-4">
    <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
      Payments History
    </h2>

    <!-- Add Payment Button -->
    <button
      v-if="remainingAmount > 0"
      @click="addPayment"
      class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition"
    >
      + Add Payment
    </button>
  </div>

  <table class="w-full">
    <thead class="bg-gray-50 dark:bg-gray-900">
      <tr>
        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">#</th>
        <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
        <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
          Paid
        </th>
        <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
          Remaining
        </th>
        <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
          Method
        </th>
        <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
          Status
        </th>
      </tr>
    </thead>

    <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
      <tr
        v-for="(payment, index) in purchase.payments"
        :key="payment.id"
        class="hover:bg-gray-50 dark:hover:bg-gray-700"
      >
        <td class="px-4 py-3 text-sm">{{ index + 1 }}</td>
        <td class="px-4 py-3 text-sm">
          {{ formatDate(payment.payment_date) }}
        </td>
        <td class="px-4 py-3 text-sm text-right text-green-600">
          Rs {{ formatCurrency(Number(payment.amount_paid)) }}
        </td>
        <td class="px-4 py-3 text-sm text-right text-red-600">
          Rs {{ formatCurrency(Number(payment.remaining_amount)) }}
        </td>
        <td class="px-4 py-3 text-sm text-center">
          {{ formatPaymentMethod(payment.payment_method) }}
        </td>
        <td
          class="px-4 py-3 text-sm text-center font-semibold"
          :class="getStatusTextClass(payment.payment_status)"
        >
          {{ formatPaymentStatus(payment.payment_status) }}
        </td>
      </tr>
    </tbody>
  </table>
</div>




    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { PurchaseService } from '@/services/PurchaseService'

const route = useRoute()
const router = useRouter()
const purchase = ref<any>({})
const loading = ref(true)

onMounted(async () => {
  const purchaseId = route.params.id
  if (purchaseId) {
    try {
      loading.value = true
      const res = await PurchaseService.getById(Number(purchaseId))
      purchase.value = res
    } catch (error) {
      console.error('Error loading purchase:', error)
    } finally {
      loading.value = false
    }
  }
})

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })
}
import { computed } from 'vue'

const remainingAmount = computed(() => {
  // agar backend remaining_amount bhejta hai
  if (purchase.value?.reaming_amount?.length) {
    return Number(purchase.value.reaming_amount[0])
  }

  // agar payments hain, last payment se remaining lo
  if (purchase.value?.payments?.length) {
    const lastPayment =
      purchase.value.payments[purchase.value.payments.length - 1]
    return Number(lastPayment.remaining_amount || 0)
  }

  // FULL payment ho
  if (purchase.value?.payment_status === 'FULL') {
    return 0
  }

  return 0
})

const formatCurrency = (amount: number) => {
  if (!amount) return '0.00'
  return amount.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const formatPaymentMethod = (method: string) => {
  const methods: Record<string, string> = { CASH:'Cash', CARD:'Card', BANK_TRANSFER:'Bank Transfer', CHEQUE:'Cheque', OTHER:'Other' }
  return methods[method] || method
}

const formatPaymentStatus = (status: string) => {
  const statuses: Record<string, string> = { FULL:'Fully Paid', PARTIAL:'Partially Paid', PENDING:'Pending', DUE:'Due' }
  return statuses[status] || status
}

const getStatusTextClass = (status: string) => {
  const classes: Record<string, string> = { FULL:'text-green-600 dark:text-green-400', PARTIAL:'text-yellow-600 dark:text-yellow-400', PENDING:'text-orange-600 dark:text-orange-400', DUE:'text-red-600 dark:text-red-400' }
  return classes[status] || classes.PENDING
}

const goBack = () => router.back()
</script>

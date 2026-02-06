<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="'Sale Details'" />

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
        <p class="text-gray-500 dark:text-gray-400">Loading sale details...</p>
      </div>
    </div>

    <!-- Main Content -->
    <div v-else class="space-y-6">
      <!-- Sale Header -->
      <div
        class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
      >
        <div class="flex items-start justify-between mb-6">
          <div>
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Sale #{{ sale.id }}
            </h1>
            <div class="flex items-center gap-2 text-gray-500 dark:text-gray-400">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span class="text-sm">{{ formatDate(sale.sale_date) }}</span>
            </div>
            <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
              <div class="text-sm text-gray-600 dark:text-gray-400 mb-1">Available Balance</div>
              <div class="text-xl font-bold text-red-600 dark:text-red-400">
                Rs {{ formatCurrency(customerBalance || 0) }}
              </div>
            </div>
          </div>
          <div class="text-right">
            <div class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Amount</div>
            <div class="text-3xl font-bold text-blue-600 dark:text-blue-400">
              Rs {{ formatCurrency(sale.total) }}
            </div>
          </div>
        </div>
      </div>

      <!-- Other Info -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase mb-1">
            Customer
          </div>
          <div class="text-base font-semibold text-gray-900 dark:text-white">
            {{ sale.customer_name || 'Walk-in' }}
          </div>
        </div>
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase mb-1">
            Inventory
          </div>
          <div class="text-base font-semibold text-gray-900 dark:text-white">
            {{ sale.inventory_name || '-' }}
          </div>
        </div>
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase mb-1">
            Payment Method
          </div>
          <div class="text-base font-semibold text-gray-900 dark:text-white">
            {{ formatPaymentMethod(sale.payment_method) }}
          </div>
        </div>
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase mb-1">
            Payment Status
          </div>
          <div class="text-base font-semibold" :class="getStatusTextClass(sale.payment_status)">
            {{ formatPaymentStatus(sale.payment_status) }}
          </div>
        </div>
      </div>

      <!-- Subtotal & Discount -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-sm text-gray-600 dark:text-gray-400 mb-1">Subtotal</div>
          <div class="text-xl font-bold text-gray-900 dark:text-white">
            Rs {{ formatCurrency(sale.subtotal || sale.total) }}
          </div>
        </div>
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-sm text-gray-600 dark:text-gray-400 mb-1">Discount</div>
          <div class="text-xl font-bold text-red-600 dark:text-red-400">
            Rs {{ formatCurrency(sale.discount || 0) }}
          </div>
        </div>
        <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
          <div class="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Amount</div>
          <div class="text-xl font-bold text-blue-600 dark:text-blue-400">
            Rs {{ formatCurrency(sale.total) }}
          </div>
        </div>
      </div>

      <!-- Sale Items Table -->
      <div
        class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 overflow-x-auto"
      >
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Sale Items</h2>
        <table class="w-full">
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                #
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                Product
              </th>
              <th
                class="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                Quantity
              </th>
              <th
                class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                Unit Price
              </th>
              <th
                class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                Total
              </th>
            </tr>
          </thead>
          <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            <tr
              v-for="(item, index) in sale.items"
              :key="item.id"
              class="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {{ index + 1 }}
              </td>
              <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">
                {{ item.product_name }}
              </td>
              <td class="px-6 py-4 text-center text-sm text-gray-900 dark:text-white">
                {{ item.quantity }}
              </td>
              <td class="px-6 py-4 text-right text-sm text-gray-900 dark:text-white">
                Rs {{ formatCurrency(item.price) }}
              </td>
              <td class="px-6 py-4 text-right text-sm font-bold text-gray-900 dark:text-white">
                Rs {{ formatCurrency(item.quantity * item.price) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <!-- Payments Section -->
      <div
        class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 overflow-x-auto"
      >
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Payments</h2>

          <button
            @click="openPaymentModal"
            :disabled="!customerBalance || customerBalance <= 0"
            :class="[
              'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              customerBalance && customerBalance > 0 && remainingAmount > 0
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed',
            ]"
          >
            Add Payment
          </button>
        </div>

        <table class="w-full">
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="px-4 py-2 text-left text-xs uppercase">Date</th>
              <th class="px-4 py-2 text-left text-xs uppercase">Method</th>
              <th class="px-4 py-2 text-right text-xs uppercase">Paid</th>
              <th class="px-4 py-2 text-right text-xs uppercase">Remaining</th>
              <th class="px-4 py-2 text-center text-xs uppercase">Status</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="payment in sale.payments" :key="payment.id" class="border-t">
              <td class="px-4 py-2">{{ formatDate(payment.payment_date) }}</td>
              <td class="px-4 py-2">{{ formatPaymentMethod(payment.payment_method) }}</td>
              <td class="px-4 py-2 text-right text-green-600">
                Rs {{ formatCurrency(Number(payment.amount_paid)) }}
              </td>
              <td class="px-4 py-2 text-right text-red-600">
                Rs {{ formatCurrency(Number(payment.remaining_amount)) }}
              </td>
              <td class="px-4 py-2 text-center">
                {{ formatPaymentStatus(payment.payment_status) }}
              </td>
            </tr>

            <tr v-if="!sale.payments || !sale.payments.length">
              <td colspan="5" class="text-center py-4 text-gray-500">No payments recorded yet</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Payment Modal -->
    <div
      v-if="showPaymentModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="closePaymentModal"
    >
      <div
        class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4 p-6"
        @click.stop
      >
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-xl font-semibold text-gray-900 dark:text-white">Add Payment</h3>
          <button
            @click="closePaymentModal"
            class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form @submit.prevent="submitPayment" class="space-y-4">
          <!-- Payment Date -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Payment Date
            </label>
            <input
              type="date"
              v-model="paymentForm.payment_date"
              required
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <!-- Pay Full Remaining -->
          <div class="flex items-center gap-2 mb-2">
            <input
              type="checkbox"
              id="payFullRemaining"
              v-model="payFullRemaining"
              class="h-4 w-4 rounded border-gray-300 text-blue-600"
            />
            <label
              for="payFullRemaining"
              class="text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
            >
              Pay full remaining amount
            </label>
          </div>

          <!-- Amount Paid -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Amount to Pay
            </label>
            <div class="relative">
              <span
                class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400"
              >
                Rs
              </span>
              <input
                type="number"
                v-model="paymentForm.amount_paid"
                step="0.01"
                min="0.01"
                :max="remainingAmount"
                required
                placeholder="0.00"
                :disabled="payFullRemaining"
                class="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Maximum: Rs {{ formatCurrency(customerBalance || 0) }}
            </p>
          </div>

          <!-- Payment Method -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Payment Method
            </label>
            <select
              v-model="paymentForm.payment_method"
              required
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="CASH">Cash</option>
              <option value="CARD">Card</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="CHEQUE">Cheque</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <!-- Action Buttons -->
          <div class="flex gap-3 pt-4">
            <button
              type="button"
              @click="closePaymentModal"
              class="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="submittingPayment"
              class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {{ submittingPayment ? 'Adding...' : 'Add Payment' }}
            </button>
          </div>
        </form>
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
import { CustomerService } from '@/services/CustomerService'
import { useToast } from '@/composables/useToast'
import { watch, computed } from 'vue'
const toast = useToast()

const route = useRoute()
const router = useRouter()
const sale = ref<any>({})
const loading = ref(true)
const showPaymentModal = ref(false)
const paymentForm = ref({
  payment_date: new Date().toISOString().split('T')[0],
  amount_paid: '',
  payment_method: 'CASH',
})
const submittingPayment = ref(false)

onMounted(async () => {
  const saleId = route.params.id
  if (!saleId) return

  try {
    loading.value = true

    const res = await SalesService.getById(Number(saleId))
    sale.value = res

    if (res.customer) {
      await fetchCustomerBalance(res.customer)
    }
  } catch (error) {
    console.error('Error loading sale:', error)
  } finally {
    loading.value = false
  }
})
const payFullRemaining = ref(false)

watch(payFullRemaining, (val) => {
  if (val && remainingAmount.value > 0) {
    paymentForm.value.amount_paid = remainingAmount.value.toString()
  }
})

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
const customerBalance = ref<number | null>(null)

const fetchCustomerBalance = async (customerId: number) => {
  try {
    const res = await CustomerService.getDetail(customerId)
    customerBalance.value = Number(res.current_balance)
  } catch (e) {
    console.error('Customer balance error', e)
  }
}
const remainingAmount = computed(() => {
  return Number(sale.value?.remaining_amount || 0)
})

const openPaymentModal = () => {
  if (customerBalance.value && customerBalance.value > 0) {
    showPaymentModal.value = true
    payFullRemaining.value = false
    paymentForm.value = {
      payment_date: new Date().toISOString().split('T')[0],
      amount_paid: '',
      payment_method: 'CASH',
    }
  }
}

const closePaymentModal = () => {
  showPaymentModal.value = false
}

const submitPayment = async () => {
  try {
    submittingPayment.value = true

    const amount = parseFloat(paymentForm.value.amount_paid)
    const payload = {
      sale: sale.value.id,
      payment_date: paymentForm.value.payment_date,
      amount_paid: amount,
      payment_method: paymentForm.value.payment_method,
    }

    await SalesService.addPayment(payload)

    // ✅ Deduct the amount from available balance immediately
    if (customerBalance.value !== null) {
      customerBalance.value -= amount
    }

    // Reload sale data to show updated payments (optional, can keep for accuracy)
    const res = await SalesService.getById(Number(sale.value.id))
    sale.value = res

    closePaymentModal()
    toast.success('Payment added successfully!')
  } catch (error: any) {
    console.error('Error adding payment:', error)
    const message =
      error.response?.data?.non_field_errors?.[0] ||
      error.response?.data?.message ||
      'Failed to add payment. Please try again.'

    toast.error(message)
  } finally {
    submittingPayment.value = false
  }
}

const formatCurrency = (amount: number) => {
  if (!amount) return '0.00'
  return amount.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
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

const goBack = () => router.back()
</script>

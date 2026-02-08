<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="`Purchase #${purchase.id || 'Details'}`" />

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
        <p class="text-gray-500 dark:text-gray-400">Loading purchase details...</p>
      </div>
    </div>

    <!-- Main Content -->
    <div v-else class="space-y-6">
      <!-- Purchase Header Card -->
      <div
        class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
      >
        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <!-- Left: Purchase Info -->
          <div class="flex-1">
            <div class="flex items-center gap-3 mb-3">
              <div
                class="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center"
              >
                <svg
                  class="w-6 h-6 text-blue-600 dark:text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
              </div>
              <div>
                <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
                  Purchase #{{ purchase.id }}
                </h1>
                <div class="flex items-center gap-2 text-gray-500 dark:text-gray-400 mt-1">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <span class="text-sm">{{ formatDate(purchase.purchase_date) }}</span>
                </div>
              </div>
            </div>

            <!-- Payment Status Badge -->
            <div class="inline-flex items-center gap-2 mt-2">
              <span
                :class="[
                  'px-3 py-1 rounded-full text-xs font-semibold',
                  getStatusBadgeClass(purchase.payment_status),
                ]"
              >
                {{ formatPaymentStatus(purchase.payment_status) }}
              </span>
            </div>
          </div>

          <!-- Right: Total Amount -->
          <div class="text-left lg:text-right">
            <div class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Amount</div>
            <div class="text-4xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
              Rs {{ formatCurrency(purchase.total) }}
            </div>
            <div
              v-if="purchase.discount && purchase.discount > 0"
              class="text-xs text-gray-500 dark:text-gray-400 mt-1"
            >
              (Discount: Rs {{ formatCurrency(purchase.discount) }})
            </div>
          </div>
        </div>
      </div>

      <!-- Supplier & Inventory Info -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Supplier -->
        <div
          class="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 bg-purple-600 dark:bg-purple-500 rounded-lg flex items-center justify-center"
            >
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path
                  d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"
                />
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs text-purple-600 dark:text-purple-400 font-medium uppercase mb-1">
                Supplier
              </div>
              <div
                class="text-base font-semibold text-gray-900 dark:text-white truncate"
                :title="purchase.supplier_name || '-'"
              >
                {{ purchase.supplier_name || '-' }}
              </div>
            </div>
          </div>
        </div>

        <!-- Inventory -->
        <div
          class="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-lg p-4 border border-emerald-200 dark:border-emerald-800"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 bg-emerald-600 dark:bg-emerald-500 rounded-lg flex items-center justify-center"
            >
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z" />
                <path
                  fill-rule="evenodd"
                  d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <div
                class="text-xs text-emerald-600 dark:text-emerald-400 font-medium uppercase mb-1"
              >
                Inventory
              </div>
              <div
                class="text-base font-semibold text-gray-900 dark:text-white truncate"
                :title="purchase.inventory_name || '-'"
              >
                {{ purchase.inventory_name || '-' }}
              </div>
            </div>
          </div>
        </div>

        <!-- Items Count -->
        <div
          class="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 rounded-lg p-4 border border-amber-200 dark:border-amber-800"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 bg-amber-600 dark:bg-amber-500 rounded-lg flex items-center justify-center"
            >
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path
                  d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"
                />
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs text-amber-600 dark:text-amber-400 font-medium uppercase mb-1">
                Items
              </div>
              <div class="text-base font-semibold text-gray-900 dark:text-white">
                {{ purchase.items?.length || 0 }} Products
              </div>
            </div>
          </div>
        </div>

        <!-- Payments Count -->
        <div
          class="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 bg-blue-600 dark:bg-blue-500 rounded-lg flex items-center justify-center"
            >
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                <path
                  fill-rule="evenodd"
                  d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs text-blue-600 dark:text-blue-400 font-medium uppercase mb-1">
                Payments
              </div>
              <div class="text-base font-semibold text-gray-900 dark:text-white">
                {{ purchase.payments?.length || 0 }} Transactions
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Financial Summary -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- Subtotal -->
        <div
          class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4"
        >
          <div class="text-sm text-gray-600 dark:text-gray-400 mb-1 flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
              />
            </svg>
            Subtotal
          </div>
          <div class="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
            Rs {{ formatCurrency(purchase.subtotal || purchase.total) }}
          </div>
        </div>

        <!-- Discount -->
        <div
          class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4"
        >
          <div class="text-sm text-gray-600 dark:text-gray-400 mb-1 flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
              />
            </svg>
            Discount
          </div>
          <div class="text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums">
            Rs {{ formatCurrency(purchase.discount || 0) }}
          </div>
        </div>

        <!-- Total -->
        <div
          class="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg border-2 border-blue-300 dark:border-blue-700 p-4"
        >
          <div
            class="text-sm text-blue-700 dark:text-blue-300 font-medium mb-1 flex items-center gap-2"
          >
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                clip-rule="evenodd"
              />
            </svg>
            Total Amount
          </div>
          <div class="text-2xl font-bold text-blue-700 dark:text-blue-300 tabular-nums">
            Rs {{ formatCurrency(purchase.total) }}
          </div>
        </div>
      </div>

      <!-- Purchase Items Table -->
      <div
        class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
      >
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <svg
              class="w-5 h-5 text-blue-600 dark:text-blue-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"
              />
            </svg>
            Purchase Items
          </h2>
        </div>
        <div class="overflow-x-auto">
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
                  class="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                >
                  Remaining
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
                v-for="(item, index) in purchase.items"
                :key="item.id"
                class="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {{ index + 1 }}
                </td>
                <td class="px-6 py-4">
                  <div class="text-sm font-medium text-gray-900 dark:text-white">
                    {{ item.product_name }}
                  </div>
                </td>
                <td class="px-6 py-4 text-center">
                  <span
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                  >
                    {{ item.quantity }}
                  </span>
                </td>
                <td class="px-6 py-4 text-center">
                  <span
                    :class="[
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium',
                      item.remaining_quantity > 0
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
                    ]"
                  >
                    {{ item.remaining_quantity || 0 }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right text-sm text-gray-900 dark:text-white tabular-nums">
                  Rs {{ formatCurrency(item.price) }}
                </td>
                <td
                  class="px-6 py-4 text-right text-sm font-bold text-gray-900 dark:text-white tabular-nums"
                >
                  Rs {{ formatCurrency(item.quantity * item.price) }}
                </td>
              </tr>
            </tbody>
            <tfoot class="bg-gray-50 dark:bg-gray-900">
              <tr>
                <td
                  colspan="5"
                  class="px-6 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300"
                >
                  Subtotal:
                </td>
                <td
                  class="px-6 py-3 text-right text-sm font-bold text-gray-900 dark:text-white tabular-nums"
                >
                  Rs {{ formatCurrency(purchase.subtotal || purchase.total) }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <!-- Payments Section -->
      <div
        class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
      >
        <div
          class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center"
        >
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <svg
              class="w-5 h-5 text-blue-600 dark:text-blue-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
              <path
                fill-rule="evenodd"
                d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z"
                clip-rule="evenodd"
              />
            </svg>
            Payment History
          </h2>

          <button
            v-if="remainingAmount > 0"
            @click="openPaymentModal"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
            Add Payment
          </button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase"
                >
                  #
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase"
                >
                  Date
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase"
                >
                  Method
                </th>
                <th
                  class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase"
                >
                  Amount
                </th>
              </tr>
            </thead>

            <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              <tr
                v-for="(payment, index) in purchase.payments"
                :key="payment.id"
                class="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {{ index + 1 }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                  {{ formatDate(payment.payment_date) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                  <span :class="getPaymentMethodClass(payment.payment_method)">
                    {{ formatPaymentMethod(payment.payment_method) }}
                  </span>
                </td>
                <td
                  class="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-blue-600 dark:text-blue-400 tabular-nums"
                >
                  Rs {{ formatCurrency(Number(payment.amount_paid)) }}
                </td>
              </tr>

              <tr v-if="!purchase.payments || !purchase.payments.length">
                <td colspan="4" class="px-6 py-8 text-center">
                  <div
                    class="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400"
                  >
                    <svg
                      class="w-12 h-12 mb-2"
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
                    <p class="text-sm">No payments recorded yet</p>
                  </div>
                </td>
              </tr>
            </tbody>

            <!-- Payment Summary Footer -->
            <tfoot
              v-if="purchase.payments && purchase.payments.length"
              class="bg-gray-50 dark:bg-gray-900"
            >
              <tr>
                <td
                  colspan="3"
                  class="px-6 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300"
                >
                  Total Paid:
                </td>
                <td
                  class="px-6 py-3 text-right text-sm font-bold text-blue-600 dark:text-blue-400 tabular-nums"
                >
                  Rs {{ formatCurrency(totalPaid) }}
                </td>
              </tr>
              <tr v-if="remainingAmount > 0">
                <td
                  colspan="3"
                  class="px-6 py-3 text-right text-sm font-semibold text-amber-700 dark:text-amber-300"
                >
                  Remaining Balance:
                </td>
                <td
                  class="px-6 py-3 text-right text-sm font-bold text-amber-700 dark:text-amber-300 tabular-nums"
                >
                  Rs {{ formatCurrency(remainingAmount) }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>

    <!-- Payment Modal -->
    <Transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showPaymentModal"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        @click.self="closePaymentModal"
      >
        <Transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="opacity-0 scale-95"
        >
          <div
            v-if="showPaymentModal"
            class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4 p-6"
            @click.stop
          >
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-xl font-semibold text-gray-900 dark:text-white">Add Payment</h3>
              <button
                @click="closePaymentModal"
                class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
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
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Payment Date
                  <span class="text-red-500">*</span>
                </label>
                <BaseDateInput
                  v-model="paymentForm.payment_date"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white transition-colors"
                />
              </div>

              <!-- Pay Full Amount Box -->
              <div
                @click="togglePayFull"
                :class="[
                  'cursor-pointer border rounded-lg p-3 flex items-center justify-between transition-all',
                  payFullAmount
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-300 dark:border-gray-600 hover:border-blue-400',
                ]"
              >
                <div>
                  <p class="text-sm font-semibold text-gray-900 dark:text-white">
                    Pay Full Remaining Amount
                  </p>
                  <p class="text-xs text-gray-500 dark:text-gray-400">
                    Rs {{ formatCurrency(remainingAmount || 0) }}
                  </p>
                </div>

                <input
                  type="checkbox"
                  :checked="payFullAmount"
                  class="w-5 h-5 text-blue-600 pointer-events-none"
                />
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
                    :disabled="payFullAmount"
                    class="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 disabled:cursor-not-allowed transition-colors"
                  />
                </div>
                <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Maximum: Rs {{ formatCurrency(remainingAmount || 0) }}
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
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white transition-colors"
                >
                  <option value="CASH">Cash</option>
                  <option value="CARD">Card</option>
                  <option value="ONLINE">Bank Transfer</option>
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
                  class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  <svg
                    v-if="submittingPayment"
                    class="w-4 h-4 animate-spin"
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
                    />
                    <path
                      class="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  {{ submittingPayment ? 'Adding...' : 'Add Payment' }}
                </button>
              </div>
            </form>
          </div>
        </Transition>
      </div>
    </Transition>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import BaseDateInput from '@/components/common/BaseDateInput.vue'
import { PurchaseService } from '@/services/PurchaseService'
import { useToast } from '@/composables/useToast'

const toast = useToast()
const route = useRoute()
const router = useRouter()
const purchase = ref<any>({})
const loading = ref(true)
const showPaymentModal = ref(false)
const paymentForm = ref({
  payment_date: new Date().toISOString().split('T')[0],
  amount_paid: '',
  payment_method: 'CASH',
})
const submittingPayment = ref(false)
const payFullAmount = ref(false)

// Computed
const totalPaid = computed(() => {
  if (!purchase.value.payments) return 0
  return purchase.value.payments.reduce((sum: number, p: any) => sum + Number(p.amount_paid), 0)
})

const remainingAmount = computed(() => {
  if (purchase.value?.payments?.length) {
    const lastPayment = purchase.value.payments[purchase.value.payments.length - 1]
    return Number(lastPayment.remaining_amount || 0)
  }
  if (purchase.value?.payment_status === 'FULL') {
    return 0
  }
  return Number(purchase.value?.total || 0) - totalPaid.value
})

const togglePayFull = () => {
  payFullAmount.value = !payFullAmount.value

  if (payFullAmount.value) {
    paymentForm.value.amount_paid = remainingAmount.value.toString()
  } else {
    paymentForm.value.amount_paid = ''
  }
}

const openPaymentModal = () => {
  if (remainingAmount.value > 0) {
    showPaymentModal.value = true
    paymentForm.value = {
      payment_date: new Date().toISOString().split('T')[0],
      amount_paid: '',
      payment_method: 'CASH',
    }
  }
}

const closePaymentModal = () => {
  showPaymentModal.value = false
  payFullAmount.value = false
}

const submitPayment = async () => {
  try {
    submittingPayment.value = true

    const amount = parseFloat(paymentForm.value.amount_paid)
    const payload = {
      purchase: purchase.value.id,
      payment_date: paymentForm.value.payment_date,
      amount_paid: amount,
      payment_method: paymentForm.value.payment_method,
    }

    await PurchaseService.addPayment(payload)

    // Reload purchase data
    const res = await PurchaseService.getById(Number(purchase.value.id))
    purchase.value = res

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

onMounted(async () => {
  const purchaseId = route.params.id
  if (!purchaseId) return

  try {
    loading.value = true
    const res = await PurchaseService.getById(Number(purchaseId))
    purchase.value = res
  } catch (error) {
    console.error('Error loading purchase:', error)
    toast.error('Failed to load purchase details')
  } finally {
    loading.value = false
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

const formatCurrency = (amount: number) => {
  if (!amount) return '0.00'
  return amount.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const formatPaymentMethod = (method: string) => {
  const methods: Record<string, string> = {
    CASH: 'Cash',
    CARD: 'Card',
    ONLINE: 'Bank Transfer',
    CHEQUE: 'Cheque',
    OTHER: 'Other',
  }
  return methods[method] || method
}

const formatPaymentStatus = (status: string) => {
  const statuses: Record<string, string> = {
    FULL: 'Fully Paid',
    PARTIAL: 'Partially Paid',
    PENDING: 'Pending Payment',
  }
  return statuses[status] || status
}

const getStatusBadgeClass = (status: string) => {
  const classes: Record<string, string> = {
    FULL: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    PARTIAL: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
    PENDING: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  }
  return classes[status] || classes.PENDING
}

const getPaymentMethodClass = (method: string) => {
  const classes: Record<string, string> = {
    CASH: 'px-2 py-1 rounded-md text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    CARD: 'px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    BANK_TRANSFER:
      'px-2 py-1 rounded-md text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    CHEQUE:
      'px-2 py-1 rounded-md text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
    OTHER:
      'px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
  }
  return classes[method] || classes.OTHER
}
</script>

<style scoped>
.tabular-nums {
  font-variant-numeric: tabular-nums;
}
</style>

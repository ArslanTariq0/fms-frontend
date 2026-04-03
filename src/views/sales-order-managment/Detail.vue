<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Sale Detail" />

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center min-h-[400px]">
      <div class="flex flex-col items-center gap-3">
        <svg class="animate-spin h-8 w-8 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span class="text-sm text-gray-500 dark:text-gray-400">Loading sale details…</span>
      </div>
    </div>

    <div v-else class="space-y-6">

      <!-- ══════════════════════════════════════════════════════ -->
      <!--  HEADER CARD                                          -->
      <!-- ══════════════════════════════════════════════════════ -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <!-- Left: ID + date + status -->
          <div>
            <div class="flex items-center gap-3 mb-2">
              <div class="w-10 h-10 bg-green-100 dark:bg-green-900/40 rounded-xl flex items-center justify-center">
                <svg class="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Sale #{{ sale.id }}</h1>
                <div class="flex items-center gap-2 text-gray-500 dark:text-gray-400 mt-0.5">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span class="text-sm">{{ formatDate(sale.sale_date) }}</span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2 flex-wrap mt-1">
              <span :class="['px-3 py-1 rounded-full text-xs font-semibold', getStatusBadgeClass(sale.payment_status)]">
                {{ formatPaymentStatus(sale.payment_status) }}
              </span>
              <span v-if="Number(sale.total_returned_amount) > 0" class="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                Partially Returned
              </span>
            </div>
          </div>

          <!-- Right: total + invoice buttons -->
          <div class="flex flex-col items-start lg:items-end gap-3">
            <div>
              <div class="text-sm text-gray-500 dark:text-gray-400 mb-1 lg:text-right">Total Amount</div>
              <div class="text-4xl font-bold text-green-600 dark:text-green-400 tabular-nums">Rs {{ formatCurrency(sale.total) }}</div>
              <div v-if="sale.discount > 0" class="text-xs text-gray-500 dark:text-gray-400 mt-1 lg:text-right">
                (Discount: Rs {{ formatCurrency(sale.discount) }})
              </div>
            </div>
            <div class="flex items-center gap-2">
              <button
                @click="viewInvoice"
                class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                </svg>
                View Invoice
              </button>
              <button
                @click="downloadInvoice"
                :disabled="downloadingInvoice"
                class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
              >
                <svg v-if="downloadingInvoice" class="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
                <svg v-else class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                </svg>
                {{ downloadingInvoice ? 'Downloading…' : 'Download Invoice' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════ -->
      <!--  INFO CARDS                                           -->
      <!-- ══════════════════════════════════════════════════════ -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Customer -->
        <div class="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl p-4 border border-green-200 dark:border-green-800">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center shrink-0">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/>
              </svg>
            </div>
            <div class="min-w-0">
              <div class="text-xs text-green-600 dark:text-green-400 font-medium uppercase mb-0.5">Customer</div>
              <div class="text-sm font-semibold text-gray-900 dark:text-white truncate">{{ sale.customer_name || '-' }}</div>
            </div>
          </div>
        </div>
        <!-- Inventory -->
        <div class="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z"/>
                <path fill-rule="evenodd" d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" clip-rule="evenodd"/>
              </svg>
            </div>
            <div class="min-w-0">
              <div class="text-xs text-blue-600 dark:text-blue-400 font-medium uppercase mb-0.5">Inventory</div>
              <div class="text-sm font-semibold text-gray-900 dark:text-white truncate">{{ sale.inventory_name || '-' }}</div>
            </div>
          </div>
        </div>
        <!-- Items -->
        <div class="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-amber-600 rounded-lg flex items-center justify-center shrink-0">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3z"/>
              </svg>
            </div>
            <div class="min-w-0">
              <div class="text-xs text-amber-600 dark:text-amber-400 font-medium uppercase mb-0.5">Items</div>
              <div class="text-sm font-semibold text-gray-900 dark:text-white">{{ sale.items?.length || 0 }} Products</div>
            </div>
          </div>
        </div>
        <!-- Payments -->
        <div class="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-4 border border-purple-200 dark:border-purple-800">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center shrink-0">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z"/>
                <path fill-rule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clip-rule="evenodd"/>
              </svg>
            </div>
            <div class="min-w-0">
              <div class="text-xs text-purple-600 dark:text-purple-400 font-medium uppercase mb-0.5">Payments</div>
              <div class="text-sm font-semibold text-gray-900 dark:text-white">{{ sale.payments?.length || 0 }} Records</div>
            </div>
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════ -->
      <!--  TABS                                                  -->
      <!-- ══════════════════════════════════════════════════════ -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <!-- Tab bar -->
        <div class="border-b border-gray-200 dark:border-gray-700 px-6">
          <nav class="flex gap-0 -mb-px overflow-x-auto">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              @click="activeTab = tab.key"
              :class="[
                'flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap',
                activeTab === tab.key
                  ? tab.activeClass
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              ]"
            >
              <span>{{ tab.label }}</span>
              <span
                v-if="tab.badge !== undefined"
                :class="[
                  'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold rounded-full',
                  activeTab === tab.key ? tab.badgeActiveClass : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                ]"
              >{{ tab.badge }}</span>
            </button>
          </nav>
        </div>

        <div class="p-6">

          <!-- ─── TAB: Items ──────────────────────────────────── -->
          <div v-if="activeTab === 'items'">
            <div class="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
              <table class="w-full text-sm">
                <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">#</th>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Product</th>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Supplier</th>
                  <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Unit Price</th>
                  <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Qty</th>
                  <th class="px-4 py-3 text-center text-xs font-medium text-red-400 dark:text-red-500 uppercase">Returned</th>
                  <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Net Qty</th>
                  <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Orig. Total</th>
                  <th class="px-4 py-3 text-right text-xs font-medium text-red-400 dark:text-red-500 uppercase">Returned Amt</th>
                  <th class="px-4 py-3 text-right text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Net Total</th>
                </tr>
                </thead>
                <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-for="(item, index) in sale.items" :key="item.id"
                    :class="['transition-colors', item.net_quantity === 0 ? 'opacity-50 bg-gray-50 dark:bg-gray-900/50' : 'hover:bg-gray-50 dark:hover:bg-gray-700']">
                  <td class="px-4 py-4 text-sm text-gray-500 dark:text-gray-400">{{ index + 1 }}</td>
                  <td :class="['px-4 py-4 text-sm font-medium', item.net_quantity === 0 ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-900 dark:text-white']">{{ item.sku ? `${item.product_name} (${item.sku})` : item.product_name }}</td>
                  <td class="px-4 py-4 text-sm text-gray-900 dark:text-white">{{ item.supplier_name }}</td>
                  <td class="px-4 py-4 text-right text-sm text-gray-900 dark:text-white tabular-nums">Rs {{ formatCurrency(item.price) }}</td>
                  <td class="px-4 py-4 text-center text-sm text-gray-500 dark:text-gray-400 tabular-nums">{{ item.original_quantity ?? item.quantity }}</td>
                  <td class="px-4 py-4 text-center text-sm tabular-nums">
                    <span :class="item.returned_quantity > 0 ? 'text-red-500 dark:text-red-400 font-medium' : 'text-gray-400 dark:text-gray-500'">
                      {{ item.returned_quantity ?? 0 }}
                    </span>
                  </td>
                  <td class="px-4 py-4 text-center">
                    <span class="px-2.5 py-0.5 rounded-full text-sm font-bold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 tabular-nums">
                      {{ item.net_quantity ?? item.quantity }}
                    </span>
                  </td>
                  <td class="px-4 py-4 text-right text-sm text-gray-500 dark:text-gray-400 tabular-nums">Rs {{ formatCurrency(Number(item.original_total ?? (item.quantity * item.price))) }}</td>
                  <td class="px-4 py-4 text-right text-sm tabular-nums">
                    <span :class="Number(item.returned_amount) > 0 ? 'text-red-500 dark:text-red-400 font-medium' : 'text-gray-400 dark:text-gray-500'">
                      {{ Number(item.returned_amount) > 0 ? `- Rs ${formatCurrency(Number(item.returned_amount))}` : '—' }}
                    </span>
                  </td>
                  <td class="px-4 py-4 text-right text-sm font-bold text-gray-900 dark:text-white tabular-nums">Rs {{ formatCurrency(Number(item.net_total ?? (item.quantity * item.price))) }}</td>
                </tr>
                </tbody>
                <tfoot class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <td colspan="9" class="px-4 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">Subtotal:</td>
                  <td class="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-white tabular-nums">Rs {{ formatCurrency(Number(sale.original_total || sale.subtotal || sale.total)) }}</td>
                </tr>
                <tr v-if="sale.discount > 0">
                  <td colspan="9" class="px-4 py-3 text-right text-sm font-semibold text-red-600 dark:text-red-400">Discount:</td>
                  <td class="px-4 py-3 text-right text-sm font-bold text-red-600 dark:text-red-400 tabular-nums">- Rs {{ formatCurrency(sale.discount) }}</td>
                </tr>
                <tr>
                  <td colspan="9" class="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-white">Invoice Total:</td>
                  <td class="px-4 py-3 text-right text-sm font-bold text-green-700 dark:text-green-400 tabular-nums">Rs {{ formatCurrency(sale.total) }}</td>
                </tr>
                <tr v-if="Number(sale.total_returned_amount) > 0">
                  <td colspan="9" class="px-4 py-3 text-right text-sm font-semibold text-red-600 dark:text-red-400">Total Returned:</td>
                  <td class="px-4 py-3 text-right text-sm font-bold text-red-600 dark:text-red-400 tabular-nums">- Rs {{ formatCurrency(Number(sale.total_returned_amount)) }}</td>
                </tr>
                <tr v-if="Number(sale.total_returned_amount) > 0">
                  <td colspan="9" class="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-white border-t border-gray-300 dark:border-gray-600">Net Total:</td>
                  <td class="px-4 py-3 text-right text-sm font-bold text-green-700 dark:text-green-400 tabular-nums border-t border-gray-300 dark:border-gray-600">Rs {{ formatCurrency(Number(sale.net_total)) }}</td>
                </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <!-- ─── TAB: Payments ──────────────────────────────── -->
          <div v-if="activeTab === 'payments'">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="text-base font-semibold text-gray-900 dark:text-white">Payment History</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  Paid: <span class="font-semibold text-green-600">Rs {{ formatCurrency(totalPaid) }}</span>
                  <span v-if="sale.remaining_amount > 0"> · Remaining: <span class="font-semibold text-amber-600">Rs {{ formatCurrency(sale.remaining_amount) }}</span></span>
                </p>
              </div>
              <BaseButton v-if="sale.remaining_amount > 0" @click="openPaymentModal" variant="primary" size="sm">
                + Add Payment
              </BaseButton>
            </div>
            <div class="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
              <table class="w-full text-sm">
                <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">#</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Method</th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Amount</th>
                </tr>
                </thead>
                <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-if="!sale.payments?.length">
                  <td colspan="4" class="px-6 py-8 text-center text-sm text-gray-500 dark:text-gray-400">No payment records yet</td>
                </tr>
                <tr v-for="(payment, index) in sale.payments" :key="payment.id" class="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{{ index + 1 }}</td>
                  <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">{{ formatDate(payment.payment_date) }}</td>
                  <td class="px-6 py-4">
                    <span :class="getPaymentMethodClass(payment.payment_method)">{{ formatPaymentMethod(payment.payment_method) }}</span>
                  </td>
                  <td class="px-6 py-4 text-right text-sm font-bold text-gray-900 dark:text-white tabular-nums">Rs {{ formatCurrency(payment.amount_paid) }}</td>
                </tr>
                </tbody>
                <tfoot v-if="sale.payments?.length" class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <td colspan="3" class="px-6 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">Total Paid:</td>
                  <td class="px-6 py-3 text-right text-sm font-bold text-green-700 dark:text-green-300 tabular-nums">Rs {{ formatCurrency(totalPaid) }}</td>
                </tr>
                <tr v-if="sale.remaining_amount > 0">
                  <td colspan="3" class="px-6 py-3 text-right text-sm font-semibold text-amber-700 dark:text-amber-300">Remaining:</td>
                  <td class="px-6 py-3 text-right text-sm font-bold text-amber-700 dark:text-amber-300 tabular-nums">Rs {{ formatCurrency(sale.remaining_amount) }}</td>
                </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <!-- ─── TAB: Returns (Credit Notes) ───────────────── -->
          <div v-if="activeTab === 'returns'">
            <SaleReturnsTab
              v-if="sale.id && sale.customer && sale.inventory"
              :sale-id="sale.id"
              :customer-id="sale.customer"
              :inventory-id="sale.inventory"
            />
          </div>

          <!-- ─── TAB: History ───────────────────────────────── -->
          <div v-if="activeTab === 'history'">
            <HistoryTimeline :history-items="historyItems" :loading="historyLoading" type="sale" />
          </div>

        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════ -->
    <!--  PAYMENT MODAL                                        -->
    <!-- ══════════════════════════════════════════════════════ -->
    <Transition enter-active-class="transition-opacity duration-300" enter-from-class="opacity-0" leave-active-class="transition-opacity duration-200" leave-to-class="opacity-0">
      <div v-if="showPaymentModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="closePaymentModal">
        <Transition enter-active-class="transition-all duration-300 ease-out" enter-from-class="opacity-0 scale-95" enter-to-class="opacity-100 scale-100" leave-active-class="transition-all duration-200 ease-in" leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
          <div v-if="showPaymentModal" class="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full mx-4 p-6" @click.stop>
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-xl font-semibold text-gray-900 dark:text-white">Add Payment</h3>
              <button @click="closePaymentModal" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
            <form @submit.prevent="submitPayment" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Payment Date *</label>
                <BaseDateInput v-model="paymentForm.payment_date" class="w-full" />
              </div>
              <div
                @click="togglePayFull"
                :class="['cursor-pointer border rounded-lg p-3 flex items-center justify-between transition-all',
                  payFullAmount ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-600 hover:border-green-300']"
              >
                <div>
                  <div class="text-sm font-medium text-gray-800 dark:text-gray-200">Pay Full Remaining</div>
                  <div class="text-xs text-gray-500">Rs {{ formatCurrency(sale.remaining_amount) }}</div>
                </div>
                <div :class="['w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all',
                  payFullAmount ? 'border-green-500 bg-green-500' : 'border-gray-300 dark:border-gray-500']">
                  <svg v-if="payFullAmount" class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                  </svg>
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount *</label>
                <input v-model="paymentForm.amount_paid" type="number" step="0.01" :max="sale.remaining_amount" required
                       class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-green-500" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Payment Method *</label>
                <select v-model="paymentForm.payment_method"
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-green-500">
                  <option value="CASH">Cash</option>
                  <option value="CARD">Card</option>
                  <option value="ONLINE">Bank Transfer</option>
                  <option value="CHEQUE">Cheque</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div class="flex gap-3 pt-2">
                <button type="button" @click="closePaymentModal" class="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  Cancel
                </button>
                <BaseButton type="submit" variant="primary" :disabled="submittingPayment" class="flex-1">
                  {{ submittingPayment ? 'Saving…' : 'Add Payment' }}
                </BaseButton>
              </div>
            </form>
          </div>
        </Transition>
      </div>
    </Transition>

  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import BaseDateInput from '@/components/common/BaseDateInput.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import SaleReturnsTab from '@/components/tabs/SaleReturnsTab.vue'
import HistoryTimeline from '@/components/common/HistoryTimeline.vue'
import { SalesService } from '@/services/SalesOrderServices'
import { SalesHistoryService } from '@/services/SaleHistoryService'
import { useToast } from '@/composables/useToast'

const toast = useToast()
const route = useRoute()
const sale = ref<any>({})
const loading = ref(true)
const downloadingInvoice = ref(false)

// ── Active tab ─────────────────────────────────────────────────────────────────
const activeTab = ref<'items' | 'payments' | 'returns' | 'history'>('items')

const tabs = computed(() => [
  {
    key: 'items',
    label: 'Items',
    badge: sale.value.items?.length ?? 0,
    activeClass: 'border-green-500 text-green-600 dark:text-green-400',
    badgeActiveClass: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
  },
  {
    key: 'payments',
    label: 'Payments',
    badge: sale.value.payments?.length ?? 0,
    activeClass: 'border-blue-500 text-blue-600 dark:text-blue-400',
    badgeActiveClass: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  },
  {
    key: 'returns',
    label: 'Returns (Credit Notes)',
    activeClass: 'border-purple-500 text-purple-600 dark:text-purple-400',
    badgeActiveClass: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
  },
  {
    key: 'history',
    label: 'History',
    activeClass: 'border-gray-500 text-gray-600 dark:text-gray-400',
    badgeActiveClass: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
  },
])

// ── History ────────────────────────────────────────────────────────────────────
const historyItems = ref<any[]>([])
const historyLoading = ref(false)

watch(activeTab, async (tab) => {
  if (tab === 'history' && historyItems.value.length === 0) {
    historyLoading.value = true
    try {
      const res = await SalesHistoryService.getAll({ sale: sale.value.id })
      historyItems.value = res.results
    } finally {
      historyLoading.value = false
    }
  }
})

// ── Payment ────────────────────────────────────────────────────────────────────
const showPaymentModal = ref(false)
const submittingPayment = ref(false)
const payFullAmount = ref(false)
const paymentForm = ref({ payment_date: new Date().toISOString().split('T')[0], amount_paid: '', payment_method: 'CASH' })

const totalPaid = computed(() =>
  (sale.value.payments ?? []).reduce((s: number, p: any) => s + Number(p.amount_paid), 0)
)

const togglePayFull = () => {
  payFullAmount.value = !payFullAmount.value
  paymentForm.value.amount_paid = payFullAmount.value ? sale.value.remaining_amount : ''
}

const openPaymentModal = () => {
  if (sale.value.remaining_amount > 0) {
    const today = new Date()
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
    showPaymentModal.value = true
    paymentForm.value = {
      payment_date: today.toISOString().split('T')[0],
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
    await SalesService.addPayment({
      sale: sale.value.id,
      payment_date: paymentForm.value.payment_date,
      amount_paid: amount,
      payment_method: paymentForm.value.payment_method,
    })
    const res = await SalesService.getById(Number(sale.value.id))
    sale.value = res
    closePaymentModal()
    toast.success('Payment added successfully!')
  } catch (error: any) {
    const message =
      error.response?.data?.non_field_errors?.[0] ||
      error.response?.data?.message ||
      'Failed to add payment. Please try again.'
    toast.error(message)
  } finally {
    submittingPayment.value = false
  }
}

// ── Invoice ────────────────────────────────────────────────────────────────────
const viewInvoice = () => {
  if (!sale.value.id) return
  const url = SalesService.getInvoiceUrl(sale.value.id)
  window.open(url, '_blank', 'noopener,noreferrer')
}

const downloadInvoice = async () => {
  if (!sale.value.id || downloadingInvoice.value) return
  try {
    downloadingInvoice.value = true
    await SalesService.downloadInvoice(sale.value.id)
    toast.success('Invoice downloaded!')
  } catch {
    toast.error('Failed to generate invoice. Please try again.')
  } finally {
    downloadingInvoice.value = false
  }
}

// ── Init ───────────────────────────────────────────────────────────────────────
onMounted(async () => {
  const saleId = route.params.id
  if (!saleId) return
  try {
    loading.value = true
    const res = await SalesService.getById(Number(saleId))
    sale.value = res
  } catch {
    toast.error('Failed to load sale details')
  } finally {
    loading.value = false
  }
})

// ── Formatters ─────────────────────────────────────────────────────────────────
const formatDate = (d: string) =>
  d ? new Date(d).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '-'
const formatCurrency = (n: number) =>
  n ? n.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'
const formatPaymentMethod = (m: string) =>
  ({ CASH: 'Cash', CARD: 'Card', ONLINE: 'Bank Transfer', CHEQUE: 'Cheque', OTHER: 'Other' }[m] || m)
const formatPaymentStatus = (s: string) =>
  ({ FULL: 'Fully Paid', PARTIAL: 'Partially Paid', PENDING: 'Pending Payment' }[s] || s)
const getStatusBadgeClass = (s: string) =>
  ({ FULL: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300', PARTIAL: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300', PENDING: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' }[s] || '')
const getPaymentMethodClass = (m: string) =>
  ({ CASH: 'px-2 py-1 rounded-md text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300', CARD: 'px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300', ONLINE: 'px-2 py-1 rounded-md text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300', CHEQUE: 'px-2 py-1 rounded-md text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300', OTHER: 'px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300' }[m] || 'px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800')
</script>

<style scoped>
.tabular-nums { font-variant-numeric: tabular-nums; }
</style>

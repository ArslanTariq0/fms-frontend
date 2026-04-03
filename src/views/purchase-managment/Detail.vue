<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Purchase Detail" />

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center min-h-[400px]">
      <div class="flex flex-col items-center gap-3">
        <svg class="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span class="text-sm text-gray-500 dark:text-gray-400">Loading purchase details…</span>
      </div>
    </div>

    <div v-else class="space-y-6">

      <!-- ══════════════════════════════════════════════════════ -->
      <!--  HEADER CARD                                          -->
      <!-- ══════════════════════════════════════════════════════ -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div>
            <div class="flex items-center gap-3 mb-2">
              <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center">
                <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Purchase #{{ purchase.id }}</h1>
                <div class="flex items-center gap-2 text-gray-500 dark:text-gray-400 mt-0.5">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span class="text-sm">{{ formatDate(purchase.purchase_date) }}</span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2 flex-wrap mt-1">
              <span :class="['px-3 py-1 rounded-full text-xs font-semibold', getStatusBadgeClass(purchase.payment_status)]">
                {{ formatPaymentStatus(purchase.payment_status) }}
              </span>
              <span v-if="Number(purchase.total_returned_amount) > 0" class="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                Partially Returned
              </span>
            </div>
          </div>
          <div class="text-left lg:text-right">
            <div class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Amount</div>
            <div class="text-4xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">Rs {{ formatCurrency(purchase.total) }}</div>
            <div v-if="purchase.discount > 0" class="text-xs text-gray-500 dark:text-gray-400 mt-1">
              (Discount: Rs {{ formatCurrency(purchase.discount) }})
            </div>
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════ -->
      <!--  INFO CARDS                                           -->
      <!-- ══════════════════════════════════════════════════════ -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Supplier -->
        <div class="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-4 border border-purple-200 dark:border-purple-800">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center shrink-0">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>
              </svg>
            </div>
            <div class="min-w-0">
              <div class="text-xs text-purple-600 dark:text-purple-400 font-medium uppercase mb-0.5">Supplier</div>
              <div class="text-sm font-semibold text-gray-900 dark:text-white truncate">{{ purchase.supplier_name || '-' }}</div>
            </div>
          </div>
        </div>
        <!-- Inventory -->
        <div class="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-xl p-4 border border-emerald-200 dark:border-emerald-800">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center shrink-0">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z"/>
                <path fill-rule="evenodd" d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" clip-rule="evenodd"/>
              </svg>
            </div>
            <div class="min-w-0">
              <div class="text-xs text-emerald-600 dark:text-emerald-400 font-medium uppercase mb-0.5">Inventory</div>
              <div class="text-sm font-semibold text-gray-900 dark:text-white truncate">{{ purchase.inventory_name || '-' }}</div>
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
              <div class="text-sm font-semibold text-gray-900 dark:text-white">{{ purchase.items?.length || 0 }} Products</div>
            </div>
          </div>
        </div>
        <!-- Payments -->
        <div class="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z"/>
                <path fill-rule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clip-rule="evenodd"/>
              </svg>
            </div>
            <div class="min-w-0">
              <div class="text-xs text-blue-600 dark:text-blue-400 font-medium uppercase mb-0.5">Payments</div>
              <div class="text-sm font-semibold text-gray-900 dark:text-white">{{ purchase.payments?.length || 0 }} Records</div>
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
          <nav class="flex gap-0 -mb-px">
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
          <!-- ─── TAB: Items ─────────────────────────────────── -->
          <div v-if="activeTab === 'items'">
            <div class="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
              <table class="w-full text-sm">
                <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">#</th>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Product</th>
                  <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Unit Price</th>
                  <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Qty</th>
                  <th class="px-4 py-3 text-center text-xs font-medium text-red-400 dark:text-red-500 uppercase">Returned</th>
                  <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Net Qty</th>
                  <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Remaining</th>
                  <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Orig. Total</th>
                  <th class="px-4 py-3 text-right text-xs font-medium text-red-400 dark:text-red-500 uppercase">Returned Amt</th>
                  <th class="px-4 py-3 text-right text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Net Total</th>
                </tr>
                </thead>
                <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-for="(item, index) in purchase.items" :key="item.id"
                    :class="['transition-colors', item.net_quantity === 0 ? 'opacity-50 bg-gray-50 dark:bg-gray-900/50' : 'hover:bg-gray-50 dark:hover:bg-gray-700']">
                  <td class="px-4 py-4 text-sm text-gray-500 dark:text-gray-400">{{ index + 1 }}</td>
                  <td :class="['px-4 py-4 text-sm font-medium', item.net_quantity === 0 ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-900 dark:text-white']">{{ item.sku ? `${item.product_name} (${item.sku})` : item.product_name }}</td>
                  <td class="px-4 py-4 text-right text-sm text-gray-900 dark:text-white tabular-nums">Rs {{ formatCurrency(item.price) }}</td>
                  <td class="px-4 py-4 text-center text-sm text-gray-500 dark:text-gray-400 tabular-nums">{{ item.original_quantity ?? item.quantity }}</td>
                  <td class="px-4 py-4 text-center text-sm tabular-nums">
                    <span :class="item.returned_quantity > 0 ? 'text-red-500 dark:text-red-400 font-medium' : 'text-gray-400 dark:text-gray-500'">
                      {{ item.returned_quantity ?? 0 }}
                    </span>
                  </td>
                  <td class="px-4 py-4 text-center">
                    <span class="px-2.5 py-0.5 rounded-full text-sm font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 tabular-nums">
                      {{ item.net_quantity ?? item.quantity }}
                    </span>
                  </td>
                  <td class="px-4 py-4 text-center text-sm">
                    <span :class="['px-2 py-0.5 rounded-full text-xs font-medium tabular-nums',
                      item.remaining_quantity > 0 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400']">
                      {{ item.remaining_quantity || 0 }}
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
                  <td class="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-white tabular-nums">Rs {{ formatCurrency(Number(purchase.original_total || purchase.subtotal || purchase.total)) }}</td>
                </tr>
                <tr v-if="purchase.discount > 0">
                  <td colspan="9" class="px-4 py-3 text-right text-sm font-semibold text-red-600 dark:text-red-400">Discount:</td>
                  <td class="px-4 py-3 text-right text-sm font-bold text-red-600 dark:text-red-400 tabular-nums">- Rs {{ formatCurrency(purchase.discount) }}</td>
                </tr>
                <tr>
                  <td colspan="9" class="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-white">Invoice Total:</td>
                  <td class="px-4 py-3 text-right text-sm font-bold text-blue-700 dark:text-blue-400 tabular-nums">Rs {{ formatCurrency(purchase.total) }}</td>
                </tr>
                <tr v-if="Number(purchase.total_returned_amount) > 0">
                  <td colspan="9" class="px-4 py-3 text-right text-sm font-semibold text-red-600 dark:text-red-400">Total Returned:</td>
                  <td class="px-4 py-3 text-right text-sm font-bold text-red-600 dark:text-red-400 tabular-nums">- Rs {{ formatCurrency(Number(purchase.total_returned_amount)) }}</td>
                </tr>
                <tr v-if="Number(purchase.total_returned_amount) > 0">
                  <td colspan="9" class="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-white border-t border-gray-300 dark:border-gray-600">Net Total:</td>
                  <td class="px-4 py-3 text-right text-sm font-bold text-blue-700 dark:text-blue-400 tabular-nums border-t border-gray-300 dark:border-gray-600">Rs {{ formatCurrency(Number(purchase.net_total)) }}</td>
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
                  <span v-if="remainingAmount > 0"> · Remaining: <span class="font-semibold text-amber-600">Rs {{ formatCurrency(remainingAmount) }}</span></span>
                </p>
              </div>
              <BaseButton v-if="remainingAmount > 0" @click="openPaymentModal" variant="primary" size="sm">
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
                <tr v-if="!purchase.payments?.length">
                  <td colspan="4" class="px-6 py-8 text-center text-sm text-gray-500 dark:text-gray-400">No payment records yet</td>
                </tr>
                <tr v-for="(payment, index) in purchase.payments" :key="payment.id" class="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{{ index + 1 }}</td>
                  <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">{{ formatDate(payment.payment_date) }}</td>
                  <td class="px-6 py-4">
                    <span :class="getPaymentMethodClass(payment.payment_method)">{{ formatPaymentMethod(payment.payment_method) }}</span>
                  </td>
                  <td class="px-6 py-4 text-right text-sm font-bold text-gray-900 dark:text-white tabular-nums">Rs {{ formatCurrency(payment.amount_paid) }}</td>
                </tr>
                </tbody>
                <tfoot v-if="purchase.payments?.length" class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <td colspan="3" class="px-6 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">Total Paid:</td>
                  <td class="px-6 py-3 text-right text-sm font-bold text-green-700 dark:text-green-300 tabular-nums">Rs {{ formatCurrency(totalPaid) }}</td>
                </tr>
                <tr v-if="remainingAmount > 0">
                  <td colspan="3" class="px-6 py-3 text-right text-sm font-semibold text-amber-700 dark:text-amber-300">Remaining:</td>
                  <td class="px-6 py-3 text-right text-sm font-bold text-amber-700 dark:text-amber-300 tabular-nums">Rs {{ formatCurrency(remainingAmount) }}</td>
                </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <!-- ─── TAB: Attachments ───────────────────────────── -->
          <div v-if="activeTab === 'attachments'">
            <div
              class="relative border-2 border-dashed rounded-xl transition-all duration-200 cursor-pointer select-none mb-5"
              :class="isDragging ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-900/10'"
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="handleDrop"
              @click="fileInputRef?.click()"
            >
              <div class="flex flex-col items-center justify-center py-8 gap-2">
                <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                </svg>
                <p class="text-sm font-medium text-gray-700 dark:text-gray-300">Drop files here or <span class="text-blue-600 dark:text-blue-400">browse</span></p>
                <p class="text-xs text-gray-500 dark:text-gray-400">Max 10 MB per file</p>
              </div>
              <input ref="fileInputRef" type="file" multiple class="hidden" @change="handleFileChange" />
            </div>

            <!-- Error -->
            <div v-if="attachmentError" class="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-400">
              {{ attachmentError }}
            </div>

            <!-- Upload queue -->
            <div v-if="uploadQueue.length" class="mb-4 space-y-2">
              <div v-for="item in uploadQueue" :key="item.name" class="flex items-center gap-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg px-4 py-3">
                <svg class="w-5 h-5 text-blue-500 flex-shrink-0 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                </svg>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{{ item.name }}</p>
                  <div class="mt-1.5 h-1.5 bg-blue-200 dark:bg-blue-800 rounded-full overflow-hidden">
                    <div class="h-full bg-blue-500 rounded-full transition-all duration-300" :style="{ width: `${item.progress}%` }" />
                  </div>
                </div>
                <span class="text-xs font-medium text-blue-600 dark:text-blue-400 w-8 text-right">{{ item.progress }}%</span>
              </div>
            </div>

            <!-- Empty -->
            <div v-if="!attachments.length && !uploadQueue.length" class="text-center py-10 text-gray-400 dark:text-gray-500">
              <svg class="w-10 h-10 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/>
              </svg>
              <p class="text-sm">No attachments yet</p>
            </div>

            <!-- Grid -->
            <div v-if="attachments.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div
                v-for="att in attachments"
                :key="att.id"
                class="group border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-900/30 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md transition-all"
              >
                <!-- IMAGE preview -->
                <template v-if="isImage(att.file)">
                  <div class="aspect-video overflow-hidden bg-gray-100 dark:bg-gray-800 cursor-pointer" @click="openPreview(att)">
                    <img :src="att.file" :alt="getFileName(att.file)" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                </template>
                <!-- PDF preview -->
                <template v-else-if="isPdf(att.file)">
                  <div class="aspect-video flex flex-col items-center justify-center bg-red-50 dark:bg-red-900/10 gap-2 cursor-pointer" @click="openPreview(att)">
                    <svg class="w-12 h-12 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clip-rule="evenodd" />
                    </svg>
                    <span class="text-xs font-medium text-red-600 dark:text-red-400">PDF Document</span>
                  </div>
                </template>
                <!-- Other file -->
                <template v-else>
                  <div class="aspect-video flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-800 gap-2 cursor-pointer" @click="window.open(att.file, '_blank')">
                    <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span class="text-xs font-bold uppercase text-gray-500">{{ getFileExt(att.file) }}</span>
                  </div>
                </template>

                <!-- Footer -->
                <div class="px-3 py-2 flex items-center justify-between gap-2 border-t border-gray-200 dark:border-gray-700">
                  <span class="text-xs text-gray-600 dark:text-gray-400 truncate">{{ getFileName(att.file) }}</span>
                  <div class="flex items-center gap-1 shrink-0">
                    <a :href="att.file" :download="getFileName(att.file)" class="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors" title="Download">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </a>
                    <button @click="removeAttachment(att.id)" :disabled="removingId === att.id" class="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors disabled:opacity-50" title="Delete">
                      <svg v-if="removingId === att.id" class="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                      </svg>
                      <svg v-else class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- ─── TAB: Returns (Debit Notes) ────────────────── -->
          <div v-if="activeTab === 'returns'">
            <PurchaseReturnsTab
              v-if="purchase.id && purchase.supplier && purchase.inventory"
              :purchase-id="purchase.id"
              :supplier-id="purchase.supplier"
              :inventory-id="purchase.inventory"
            />
          </div>

          <!-- ─── TAB: History ───────────────────────────────── -->
          <div v-if="activeTab === 'history'">
            <HistoryTimeline :history-items="historyItems" :loading="historyLoading" type="purchase" />
          </div>

          <!-- ─── TAB: Stock Adjustment ──────────────────────── -->
          <div v-if="activeTab === 'adjustment'">
            <div class="space-y-4">
              <div>
                <h3 class="text-base font-semibold text-gray-900 dark:text-white">Stock Adjustment</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  Correct inventory quantities for items in this purchase without modifying the original record.
                </p>
              </div>

              <!-- Info boxes -->
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
                  <div class="text-xs font-semibold text-green-700 dark:text-green-400 uppercase mb-1">INCREASE</div>
                  <p class="text-sm text-gray-600 dark:text-gray-400">Use when physical stock is more than what system shows (found extra goods)</p>
                </div>
                <div class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                  <div class="text-xs font-semibold text-red-700 dark:text-red-400 uppercase mb-1">DECREASE</div>
                  <p class="text-sm text-gray-600 dark:text-gray-400">Use when physical stock is less (damage, expiry, invoice correction)</p>
                </div>
                <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                  <div class="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase mb-1">NOTE</div>
                  <p class="text-sm text-gray-600 dark:text-gray-400">Cannot decrease stock that has already been sold to customers</p>
                </div>
              </div>

              <div class="flex justify-start">
                <button
                  @click="showAdjModal = true"
                  class="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-yellow-600 hover:bg-yellow-700 rounded-lg transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                  Create Stock Adjustment
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════ -->
    <!--  MODALS                                               -->
    <!-- ══════════════════════════════════════════════════════ -->

    <!-- Payment Modal -->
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
                  payFullAmount ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-600 hover:border-blue-300']"
              >
                <div>
                  <div class="text-sm font-medium text-gray-800 dark:text-gray-200">Pay Full Remaining</div>
                  <div class="text-xs text-gray-500">Rs {{ formatCurrency(remainingAmount) }}</div>
                </div>
                <div :class="['w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all',
                  payFullAmount ? 'border-blue-500 bg-blue-500' : 'border-gray-300 dark:border-gray-500']">
                  <svg v-if="payFullAmount" class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                  </svg>
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount *</label>
                <input v-model="paymentForm.amount_paid" type="number" step="0.01" :max="remainingAmount" required
                       class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Payment Method *</label>
                <select v-model="paymentForm.payment_method"
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500">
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

    <!-- Image / PDF Lightbox -->
    <Transition enter-active-class="transition-opacity duration-200" enter-from-class="opacity-0" leave-to-class="opacity-0">
      <div v-if="previewAtt" class="fixed inset-0 bg-black/80 flex items-center justify-center z-[99999] p-4" @click.self="previewAtt = null">
        <button @click="previewAtt = null" class="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
        <img v-if="isImage(previewAtt.file)" :src="previewAtt.file" class="max-w-full max-h-[85vh] rounded-lg shadow-2xl object-contain" />
        <iframe v-else-if="isPdf(previewAtt.file)" :src="previewAtt.file" class="w-full max-w-4xl h-[85vh] rounded-lg" />
      </div>
    </Transition>

    <!-- Stock Adjustment Modal -->
    <StockAdjustmentModal
      v-if="showAdjModal && purchase.inventory"
      :inventory-id="purchase.inventory"
      :reference-purchase-id="purchase.id"
      @close="showAdjModal = false"
      @saved="showAdjModal = false; toast.success('Stock adjustment saved!')"
    />
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import BaseDateInput from '@/components/common/BaseDateInput.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import PurchaseReturnsTab from '@/components/tabs/PurchaseReturnsTab.vue'
import StockAdjustmentModal from '@/components/modals/StockAdjustmentModal.vue'
import HistoryTimeline from '@/components/common/HistoryTimeline.vue'
import { PurchaseService } from '@/services/PurchaseService'
import { PurchaseHistoryService } from '@/services/PurchaseHistoryService'
import { useToast } from '@/composables/useToast'

const toast = useToast()
const route = useRoute()
const purchase = ref<any>({})
const loading = ref(true)

// ── Active tab ─────────────────────────────────────────────────────────────────
const activeTab = ref<'items' | 'payments' | 'attachments' | 'returns' | 'adjustment' | 'history'>('items')

const tabs = computed(() => [
  {
    key: 'items',
    label: 'Items',
    badge: purchase.value.items?.length ?? 0,
    activeClass: 'border-blue-500 text-blue-600 dark:text-blue-400',
    badgeActiveClass: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  },
  {
    key: 'payments',
    label: 'Payments',
    badge: purchase.value.payments?.length ?? 0,
    activeClass: 'border-green-500 text-green-600 dark:text-green-400',
    badgeActiveClass: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
  },
  {
    key: 'attachments',
    label: 'Attachments',
    badge: attachments.value.length,
    activeClass: 'border-gray-500 text-gray-600 dark:text-gray-400',
    badgeActiveClass: 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
  },
  {
    key: 'returns',
    label: 'Returns (Debit Notes)',
    activeClass: 'border-orange-500 text-orange-600 dark:text-orange-400',
    badgeActiveClass: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
  },
  {
    key: 'history',
    label: 'History',
    activeClass: 'border-gray-500 text-gray-600 dark:text-gray-400',
    badgeActiveClass: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
  },
  // {
  //   key: 'adjustment',
  //   label: 'Stock Adjustment',
  //   activeClass: 'border-yellow-500 text-yellow-600 dark:text-yellow-400',
  //   badgeActiveClass: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
  // },
])

// ── History ────────────────────────────────────────────────────────────────────
const historyItems = ref<any[]>([])
const historyLoading = ref(false)

watch(activeTab, async (tab) => {
  if (tab === 'history' && historyItems.value.length === 0) {
    historyLoading.value = true
    try {
      const res = await PurchaseHistoryService.getAll({ purchase: purchase.value.id })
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

const totalPaid = computed(() => (purchase.value.payments ?? []).reduce((s: number, p: any) => s + Number(p.amount_paid), 0))
const remainingAmount = computed(() => Number(purchase.value.remaining_amount || 0))

const togglePayFull = () => {
  payFullAmount.value = !payFullAmount.value
  paymentForm.value.amount_paid = payFullAmount.value ? remainingAmount.value.toString() : ''
}
const openPaymentModal = () => {
  paymentForm.value = { payment_date: new Date().toISOString().split('T')[0], amount_paid: '', payment_method: 'CASH' }
  showPaymentModal.value = true
}
const closePaymentModal = () => { showPaymentModal.value = false; payFullAmount.value = false }
const submitPayment = async () => {
  try {
    submittingPayment.value = true
    await PurchaseService.addPayment({
      purchase: purchase.value.id,
      payment_date: paymentForm.value.payment_date,
      amount_paid: parseFloat(paymentForm.value.amount_paid),
      payment_method: paymentForm.value.payment_method,
    })
    purchase.value = await PurchaseService.getById(Number(purchase.value.id))
    closePaymentModal()
    toast.success('Payment added successfully!')
  } catch (err: any) {
    toast.error(err.response?.data?.non_field_errors?.[0] || 'Failed to add payment.')
  } finally {
    submittingPayment.value = false
  }
}

// ── Attachments ────────────────────────────────────────────────────────────────
interface Attachment { id: number; file: string }
const attachments = ref<Attachment[]>([])
const attachmentError = ref('')
const isDragging = ref(false)
const removingId = ref<number | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)
const previewAtt = ref<Attachment | null>(null)

interface QueueItem { name: string; progress: number }
const uploadQueue = ref<QueueItem[]>([])

const isImage = (url: string) => /\.(jpe?g|png|webp|gif|bmp|svg)(\?|$)/i.test(url)
const isPdf = (url: string) => /\.pdf(\?|$)/i.test(url)
const getFileName = (url: string) => decodeURIComponent(url.split('/').pop()?.split('?')[0] || url)
const getFileExt = (url: string) => getFileName(url).split('.').pop()?.toUpperCase() || 'FILE'
const openPreview = (att: Attachment) => {
  if (isImage(att.file) || isPdf(att.file)) previewAtt.value = att
  else window.open(att.file, '_blank')
}

const uploadFile = async (file: File) => {
  if (file.size > 10 * 1024 * 1024) { attachmentError.value = `"${file.name}" exceeds 10 MB limit.`; return }
  const qItem: QueueItem = { name: file.name, progress: 0 }
  uploadQueue.value.push(qItem)
  attachmentError.value = ''
  const ticker = setInterval(() => { if (qItem.progress < 80) qItem.progress += 10 }, 150)
  try {
    const formData = new FormData()
    formData.append('purchase', String(purchase.value.id))
    formData.append('file', file)
    const uploaded = await PurchaseService.addAttachment(formData)
    qItem.progress = 100
    await new Promise(r => setTimeout(r, 350))
    uploadQueue.value = uploadQueue.value.filter(q => q.name !== file.name)
    attachments.value.push({ id: uploaded.id, file: uploaded.file })
    toast.success('Attachment uploaded successfully!')
  } catch (err: any) {
    const msg = err?.response?.data?.file?.[0] ?? err?.response?.data?.non_field_errors?.[0] ?? err?.response?.data?.detail ?? `Failed to upload "${file.name}".`
    attachmentError.value = msg
    uploadQueue.value = uploadQueue.value.filter(q => q.name !== file.name)
    toast.error(msg)
  } finally { clearInterval(ticker) }
}
const handleFileChange = (e: Event) => {
  const files = (e.target as HTMLInputElement).files
  if (!files) return
  Array.from(files).forEach(uploadFile)
  ;(e.target as HTMLInputElement).value = ''
}
const handleDrop = (e: DragEvent) => {
  isDragging.value = false
  const files = e.dataTransfer?.files
  if (!files) return
  Array.from(files).forEach(uploadFile)
}
const removeAttachment = async (id: number) => {
  if (!confirm('Are you sure you want to delete this attachment?')) return
  try {
    removingId.value = id
    await PurchaseService.deleteAttachment(id)
    attachments.value = attachments.value.filter(a => a.id !== id)
    toast.success('Attachment deleted.')
  } catch { toast.error('Failed to delete attachment.') }
  finally { removingId.value = null }
}

// ── Stock adjustment modal ─────────────────────────────────────────────────────
const showAdjModal = ref(false)

// ── Init ───────────────────────────────────────────────────────────────────────
onMounted(async () => {
  const id = route.params.id
  if (!id) return
  try {
    loading.value = true
    const res = await PurchaseService.getById(Number(id))
    purchase.value = res
    attachments.value = (res.attachments ?? []).map((a: any) => ({ id: a.id, file: a.file }))
  } catch { toast.error('Failed to load purchase details.') }
  finally { loading.value = false }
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
  ({ CASH: 'px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300', CARD: 'px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300', CHEQUE: 'px-2 py-1 rounded text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300', OTHER: 'px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' }[m] || 'px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800')
</script>

<style scoped>
.tabular-nums { font-variant-numeric: tabular-nums; }
</style>

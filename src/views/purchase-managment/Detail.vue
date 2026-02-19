<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="`Purchase #${purchase.id || 'Details'}`" />

    <div v-if="loading" class="flex items-center justify-center min-h-[400px]">
      <div class="text-center">
        <svg class="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <p class="text-gray-500 dark:text-gray-400">Loading purchase details...</p>
      </div>
    </div>

    <div v-else class="space-y-6">

      <!-- Header -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div class="flex-1">
            <div class="flex items-center gap-3 mb-3">
              <div class="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
                </svg>
              </div>
              <div>
                <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Purchase #{{ purchase.id }}</h1>
                <div class="flex items-center gap-2 text-gray-500 dark:text-gray-400 mt-1">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                  <span class="text-sm">{{ formatDate(purchase.purchase_date) }}</span>
                </div>
              </div>
            </div>
            <span :class="['px-3 py-1 rounded-full text-xs font-semibold', getStatusBadgeClass(purchase.payment_status)]">
              {{ formatPaymentStatus(purchase.payment_status) }}
            </span>
          </div>
          <div class="text-left lg:text-right">
            <div class="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Amount</div>
            <div class="text-4xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">Rs {{ formatCurrency(purchase.total) }}</div>
            <div v-if="purchase.discount > 0" class="text-xs text-gray-500 dark:text-gray-400 mt-1">(Discount: Rs {{ formatCurrency(purchase.discount) }})</div>
          </div>
        </div>
      </div>

      <!-- Info Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center"><svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/></svg></div>
            <div class="flex-1 min-w-0">
              <div class="text-xs text-purple-600 dark:text-purple-400 font-medium uppercase mb-1">Supplier</div>
              <div class="text-base font-semibold text-gray-900 dark:text-white truncate">{{ purchase.supplier_name || '-' }}</div>
            </div>
          </div>
        </div>
        <div class="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-lg p-4 border border-emerald-200 dark:border-emerald-800">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center"><svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z"/><path fill-rule="evenodd" d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" clip-rule="evenodd"/></svg></div>
            <div class="flex-1 min-w-0">
              <div class="text-xs text-emerald-600 dark:text-emerald-400 font-medium uppercase mb-1">Inventory</div>
              <div class="text-base font-semibold text-gray-900 dark:text-white truncate">{{ purchase.inventory_name || '-' }}</div>
            </div>
          </div>
        </div>
        <div class="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 rounded-lg p-4 border border-amber-200 dark:border-amber-800">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-amber-600 rounded-lg flex items-center justify-center"><svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/></svg></div>
            <div class="flex-1 min-w-0">
              <div class="text-xs text-amber-600 dark:text-amber-400 font-medium uppercase mb-1">Items</div>
              <div class="text-base font-semibold text-gray-900 dark:text-white">{{ purchase.items?.length || 0 }} Products</div>
            </div>
          </div>
        </div>
        <div class="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center"><svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z"/><path fill-rule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clip-rule="evenodd"/></svg></div>
            <div class="flex-1 min-w-0">
              <div class="text-xs text-blue-600 dark:text-blue-400 font-medium uppercase mb-1">Payments</div>
              <div class="text-base font-semibold text-gray-900 dark:text-white">{{ purchase.payments?.length || 0 }} Transactions</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Financial Summary -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <div class="text-sm text-gray-600 dark:text-gray-400 mb-1">Subtotal</div>
          <div class="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">Rs {{ formatCurrency(purchase.subtotal || purchase.total) }}</div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <div class="text-sm text-gray-600 dark:text-gray-400 mb-1">Discount</div>
          <div class="text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums">Rs {{ formatCurrency(purchase.discount || 0) }}</div>
        </div>
        <div class="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg border-2 border-blue-300 dark:border-blue-700 p-4">
          <div class="text-sm text-blue-700 dark:text-blue-300 font-medium mb-1">Total Amount</div>
          <div class="text-2xl font-bold text-blue-700 dark:text-blue-300 tabular-nums">Rs {{ formatCurrency(purchase.total) }}</div>
        </div>
      </div>

      <!-- Items Table -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Purchase Items</h2>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">#</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Product</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Qty</th>
              <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Remaining</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Unit Price</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total</th>
            </tr>
            </thead>
            <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
            <tr v-for="(item, index) in purchase.items" :key="item.id" class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{{ index + 1 }}</td>
              <td class="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">{{ item.product_name }}</td>
              <td class="px-6 py-4 text-center"><span class="px-2.5 py-0.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">{{ item.quantity }}</span></td>
              <td class="px-6 py-4 text-center"><span :class="['px-2.5 py-0.5 rounded-full text-sm font-medium', item.remaining_quantity > 0 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400']">{{ item.remaining_quantity || 0 }}</span></td>
              <td class="px-6 py-4 text-right text-sm text-gray-900 dark:text-white tabular-nums">Rs {{ formatCurrency(item.price) }}</td>
              <td class="px-6 py-4 text-right text-sm font-bold text-gray-900 dark:text-white tabular-nums">Rs {{ formatCurrency(item.quantity * item.price) }}</td>
            </tr>
            </tbody>
            <tfoot class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <td colspan="5" class="px-6 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">Subtotal:</td>
              <td class="px-6 py-3 text-right text-sm font-bold text-gray-900 dark:text-white tabular-nums">Rs {{ formatCurrency(purchase.subtotal || purchase.total) }}</td>
            </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <!-- Payments -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Payment History</h2>
          <BaseButton v-if="remainingAmount > 0" @click="openPaymentModal" variant="primary" size="sm">+ Add Payment</BaseButton>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">#</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Method</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Amount</th>
            </tr>
            </thead>
            <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
            <tr v-for="(payment, index) in purchase.payments" :key="payment.id" class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{{ index + 1 }}</td>
              <td class="px-6 py-4 text-sm text-gray-900 dark:text-white">{{ formatDate(payment.payment_date) }}</td>
              <td class="px-6 py-4 text-sm"><span :class="getPaymentMethodClass(payment.payment_method)">{{ formatPaymentMethod(payment.payment_method) }}</span></td>
              <td class="px-6 py-4 text-right text-sm font-semibold text-blue-600 dark:text-blue-400 tabular-nums">Rs {{ formatCurrency(Number(payment.amount_paid)) }}</td>
            </tr>
            <tr v-if="!purchase.payments?.length">
              <td colspan="4" class="px-6 py-10 text-center text-sm text-gray-400 dark:text-gray-500">No payments recorded yet</td>
            </tr>
            </tbody>
            <tfoot v-if="purchase.payments?.length" class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <td colspan="3" class="px-6 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">Total Paid:</td>
              <td class="px-6 py-3 text-right text-sm font-bold text-blue-600 dark:text-blue-400 tabular-nums">Rs {{ formatCurrency(totalPaid) }}</td>
            </tr>
            <tr v-if="remainingAmount > 0">
              <td colspan="3" class="px-6 py-3 text-right text-sm font-semibold text-amber-700 dark:text-amber-300">Remaining:</td>
              <td class="px-6 py-3 text-right text-sm font-bold text-amber-700 dark:text-amber-300 tabular-nums">Rs {{ formatCurrency(remainingAmount) }}</td>
            </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <!-- ================================================================ -->
      <!-- ATTACHMENTS                                                        -->
      <!-- ================================================================ -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <!-- Section header -->
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/>
            </svg>
            Attachments
            <span class="text-sm font-normal text-gray-400 dark:text-gray-500">({{ attachments.length }})</span>
          </h2>
        </div>

        <div class="p-6 space-y-5">

          <!-- Drop zone (upload new files) -->
          <div
            class="relative border-2 border-dashed rounded-xl transition-all duration-200 cursor-pointer select-none"
            :class="isDragging
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10'
              : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-gray-700/20'"
            @click="fileInputRef?.click()"
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @drop.prevent="handleDrop"
          >
            <input
              ref="fileInputRef"
              type="file"
              class="hidden"
              multiple
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
              @change="handleFileChange"
            />
            <div class="flex items-center justify-center gap-4 py-8 px-4 pointer-events-none">
              <div class="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                </svg>
              </div>
              <div>
                <p class="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Drop files here or <span class="text-blue-600 dark:text-blue-400">click to upload</span>
                </p>
                <p class="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Images (JPG, PNG, WEBP) · PDF · Word · Excel — max 10 MB each</p>
              </div>
            </div>
          </div>

          <!-- Upload error -->
          <p v-if="attachmentError" class="text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
            {{ attachmentError }}
          </p>

          <!-- Upload queue (progress bars) -->
          <div v-if="uploadQueue.length" class="space-y-2">
            <div
              v-for="item in uploadQueue"
              :key="item.name"
              class="flex items-center gap-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg px-4 py-3"
            >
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

          <!-- Attachment grid -->
          <div v-if="attachments.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div
              v-for="att in attachments"
              :key="att.id"
              class="group border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-900/30 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md transition-all"
            >
              <!-- Preview area -->
              <!-- IMAGE -->
              <template v-if="isImage(att.file)">
                <div class="aspect-video overflow-hidden bg-gray-100 dark:bg-gray-800 cursor-pointer" @click="openPreview(att)">
                  <img :src="att.file" :alt="getFileName(att.file)" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
              </template>

              <!-- PDF -->
              <template v-else-if="isPdf(att.file)">
                <div class="aspect-video flex flex-col items-center justify-center bg-red-50 dark:bg-red-900/10 gap-2 cursor-pointer" @click="openPreview(att)">
                  <svg class="w-12 h-12 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/>
                  </svg>
                  <span class="text-xs font-bold text-red-600 dark:text-red-400 tracking-wider">PDF</span>
                </div>
              </template>

              <!-- Other file -->
              <template v-else>
                <div class="aspect-video flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-800 gap-2">
                  <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                  <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">{{ getFileExt(att.file) }}</span>
                </div>
              </template>

              <!-- Footer row: filename + actions -->
              <div class="px-3 py-2.5 flex items-center justify-between gap-2 border-t border-gray-200 dark:border-gray-700">
                <p class="text-xs text-gray-700 dark:text-gray-300 font-medium truncate flex-1" :title="getFileName(att.file)">
                  {{ getFileName(att.file) }}
                </p>
                <div class="flex items-center gap-1 flex-shrink-0">
                  <!-- View/open in new tab -->
                  <a
                    :href="att.file"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="p-1.5 rounded text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                    title="Open in new tab"
                    @click.stop
                  >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
                  </a>

                  <!-- Download -->
                  <a
                    :href="att.file"
                    :download="getFileName(att.file)"
                    class="p-1.5 rounded text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                    title="Download"
                    @click.stop
                  >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                  </a>

                  <!-- Delete -->
                  <button
                    type="button"
                    class="p-1.5 rounded text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    :disabled="removingId === att.id"
                    @click.stop="removeAttachment(att.id)"
                    title="Delete"
                  >
                    <svg v-if="removingId === att.id" class="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>
                    <svg v-else class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Empty state -->
          <div v-else-if="!uploadQueue.length" class="flex flex-col items-center justify-center py-10 text-gray-400 dark:text-gray-500">
            <svg class="w-12 h-12 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            <p class="text-sm font-medium">No attachments yet</p>
            <p class="text-xs mt-1">Upload invoices, receipts, or any related documents above</p>
          </div>

        </div>
      </div>
      <!-- ================================================================ -->

    </div>

    <!-- Image preview lightbox -->
    <Transition enter-active-class="transition-opacity duration-200" enter-from-class="opacity-0" enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150" leave-from-class="opacity-100" leave-to-class="opacity-0">
      <div
        v-if="previewAtt"
        class="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4"
        @click="previewAtt = null"
      >
        <div class="relative max-w-5xl w-full max-h-[90vh]" @click.stop>
          <!-- Close -->
          <button
            @click="previewAtt = null"
            class="absolute -top-10 right-0 text-white/80 hover:text-white transition-colors"
          >
            <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>

          <!-- Image -->
          <img
            v-if="isImage(previewAtt.file)"
            :src="previewAtt.file"
            :alt="getFileName(previewAtt.file)"
            class="w-full max-h-[85vh] object-contain rounded-lg"
          />

          <!-- PDF embedded -->
          <iframe
            v-else-if="isPdf(previewAtt.file)"
            :src="previewAtt.file"
            class="w-full h-[85vh] rounded-lg border-0"
          />

          <!-- Footer in lightbox -->
          <div class="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-3">
            <a
              :href="previewAtt.file"
              :download="getFileName(previewAtt.file)"
              class="inline-flex items-center gap-1.5 px-4 py-2 bg-white/90 hover:bg-white text-gray-800 rounded-full text-sm font-medium transition-colors shadow"
              @click.stop
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              Download
            </a>
            <a
              :href="previewAtt.file"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 px-4 py-2 bg-white/90 hover:bg-white text-gray-800 rounded-full text-sm font-medium transition-colors shadow"
              @click.stop
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
              Open
            </a>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Payment Modal -->
    <Transition enter-active-class="transition-opacity duration-300" enter-from-class="opacity-0" enter-to-class="opacity-100" leave-active-class="transition-opacity duration-200" leave-from-class="opacity-100" leave-to-class="opacity-0">
      <div v-if="showPaymentModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="closePaymentModal">
        <Transition enter-active-class="transition-all duration-300 ease-out" enter-from-class="opacity-0 scale-95" enter-to-class="opacity-100 scale-100">
          <div v-if="showPaymentModal" class="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4 p-6" @click.stop>
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-xl font-semibold text-gray-900 dark:text-white">Add Payment</h3>
              <button @click="closePaymentModal" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg></button>
            </div>
            <form @submit.prevent="submitPayment" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Payment Date <span class="text-red-500">*</span></label>
                <BaseDateInput v-model="paymentForm.payment_date" class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white" />
              </div>
              <div @click="togglePayFull" :class="['cursor-pointer border rounded-lg p-3 flex items-center justify-between transition-all', payFullAmount ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-blue-400']">
                <div>
                  <p class="text-sm font-semibold text-gray-900 dark:text-white">Pay Full Remaining</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400">Rs {{ formatCurrency(remainingAmount) }}</p>
                </div>
                <input type="checkbox" :checked="payFullAmount" class="w-5 h-5 text-blue-600 pointer-events-none" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount</label>
                <div class="relative">
                  <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">Rs</span>
                  <input type="number" v-model="paymentForm.amount_paid" step="0.01" min="0.01" :max="remainingAmount" required placeholder="0.00" :disabled="payFullAmount" class="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed" />
                </div>
                <p class="mt-1 text-xs text-gray-400">Max: Rs {{ formatCurrency(remainingAmount) }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Payment Method</label>
                <select v-model="paymentForm.payment_method" required class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white">
                  <option value="CASH">Cash</option>
                  <option value="CARD">Card</option>
                  <option value="ONLINE">Bank Transfer</option>
                  <option value="CHEQUE">Cheque</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div class="flex gap-3 pt-2">
                <BaseButton variant="outline" type="button" @click="closePaymentModal">Cancel</BaseButton>
                <BaseButton type="submit" :loading="submittingPayment" variant="primary">Add Payment</BaseButton>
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
import { useRoute } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import BaseDateInput from '@/components/common/BaseDateInput.vue'
import { PurchaseService } from '@/services/PurchaseService'
import { useToast } from '@/composables/useToast'
import BaseButton from '@/components/common/BaseButton.vue'

const toast = useToast()
const route = useRoute()
const purchase = ref<any>({})
const loading = ref(true)

// ── Payment ───────────────────────────────────────────────────────────────────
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

// ── Attachments ───────────────────────────────────────────────────────────────
interface Attachment { id: number; file: string }

const attachments = ref<Attachment[]>([])
const attachmentError = ref('')
const isDragging = ref(false)
const removingId = ref<number | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)
const previewAtt = ref<Attachment | null>(null)   // lightbox

interface QueueItem { name: string; progress: number }
const uploadQueue = ref<QueueItem[]>([])

// ── File type helpers ─────────────────────────────────────────────────────────
const isImage = (url: string) => /\.(jpe?g|png|webp|gif|bmp|svg)(\?|$)/i.test(url)
const isPdf   = (url: string) => /\.pdf(\?|$)/i.test(url)

const getFileName = (url: string) => decodeURIComponent(url.split('/').pop()?.split('?')[0] || url)
const getFileExt  = (url: string) => getFileName(url).split('.').pop()?.toUpperCase() || 'FILE'

const openPreview = (att: Attachment) => {
  if (isImage(att.file) || isPdf(att.file)) previewAtt.value = att
  else window.open(att.file, '_blank')
}

// ── Upload a single file to the backend ──────────────────────────────────────
const uploadFile = async (file: File) => {
  if (file.size > 10 * 1024 * 1024) {
    attachmentError.value = `"${file.name}" exceeds 10 MB limit.`
    return
  }

  const qItem: QueueItem = { name: file.name, progress: 0 }
  uploadQueue.value.push(qItem)
  attachmentError.value = ''

  // Fake progress animation while uploading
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
    toast.success(`Attachment uploaded successfully!`)
  } catch (err: any) {
    const msg =
      err?.response?.data?.file?.[0] ??
      err?.response?.data?.non_field_errors?.[0] ??
      err?.response?.data?.detail ??
      `Failed to upload "${file.name}".`
    attachmentError.value = msg
    uploadQueue.value = uploadQueue.value.filter(q => q.name !== file.name)
    toast.error(msg)
  } finally {
    clearInterval(ticker)
  }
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
  } catch {
    toast.error('Failed to delete attachment.')
  } finally {
    removingId.value = null
  }
}

// ── Init ──────────────────────────────────────────────────────────────────────
onMounted(async () => {
  const id = route.params.id
  if (!id) return
  try {
    loading.value = true
    const res = await PurchaseService.getById(Number(id))
    purchase.value = res
    attachments.value = (res.attachments ?? []).map((a: any) => ({ id: a.id, file: a.file }))
  } catch {
    toast.error('Failed to load purchase details.')
  } finally {
    loading.value = false
  }
})

// ── Formatters ────────────────────────────────────────────────────────────────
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

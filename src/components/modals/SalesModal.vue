<template>
  <div class="fixed inset-0 z-50 overflow-y-auto">
    <!-- Backdrop with animation -->
    <Transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="show"
        class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm"
        @click="handleClose"
      ></div>
    </Transition>

    <!-- Modal container with animation -->
    <div class="flex min-h-full items-center justify-center p-4 sm:p-6">
      <Transition
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 scale-95 translate-y-4"
        enter-to-class="opacity-100 scale-100 translate-y-0"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 scale-100 translate-y-0"
        leave-to-class="opacity-0 scale-95 translate-y-4"
      >
        <div
          v-if="show"
          class="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[85vh] overflow-hidden flex flex-col"
        >
          <!-- Header -->
          <div
            class="sticky top-0 z-10 bg-white dark:bg-gray-800 px-6 py-4 border-b dark:border-gray-700 rounded-t-lg flex justify-between items-center"
          >
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
              {{ isEdit ? 'Edit Sale' : 'Create Sale' }}
            </h3>
            <button
              @click="handleClose"
              class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
              :disabled="form.processing || loadingStock"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <!-- Loading State -->
          <div
            v-if="loading.inventories || loading.customers || loading.products"
            class="flex-1 flex items-center justify-center p-12"
          >
            <div class="text-center">
              <div
                class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"
              ></div>
              <p class="text-gray-600 dark:text-gray-400">Loading data...</p>
            </div>
          </div>

          <!-- Form Content - Scrollable -->
          <form
            v-else
            @submit.prevent="handleSubmit"
            class="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar"
          >
            <!-- General Error Display -->
            <div
              v-if="form.errors.has('non_field_errors')"
              class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3"
            >
              <svg
                class="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div class="flex-1">
                <p class="text-sm font-medium text-red-800 dark:text-red-200">
                  {{ form.getError('non_field_errors') }}
                </p>
              </div>
            </div>

            <!-- Inventory & Customer -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Inventory -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Inventory
                  <span class="text-red-500">*</span>
                </label>
                <select
                  v-model="form.inventory_id"
                  @change="handleInventoryChange"
                  :class="[
                    inputClasses('inventory_id'),
                    form.hasError('inventory') || form.hasError('inventory_id')
                      ? 'ring-2 ring-red-500 border-red-500'
                      : '',
                  ]"
                  :disabled="form.processing"
                >
                  <option value="">Select Inventory</option>
                  <option v-for="inv in inventories" :key="inv.id" :value="inv.id">
                    {{ inv.inventory_name || inv.name }}
                  </option>
                </select>
                <p
                  v-if="form.hasError('inventory') || form.hasError('inventory_id')"
                  class="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
                >
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fill-rule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                      clip-rule="evenodd"
                    />
                  </svg>
                  {{ form.getError('inventory') || form.getError('inventory_id') }}
                </p>
              </div>

              <!-- Customer -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Customer
                  <span class="text-red-500">*</span>
                </label>
                <select
                  v-model="form.customer_id"
                  :class="[
                    inputClasses('customer_id'),
                    form.hasError('customer') || form.hasError('customer_id')
                      ? 'ring-2 ring-red-500 border-red-500'
                      : '',
                  ]"
                  :disabled="form.processing"
                >
                  <option value="">Select Customer</option>
                  <option v-for="c in customers" :key="c.id" :value="c.id">
                    {{ c.name }}
                  </option>
                </select>
                <p
                  v-if="form.hasError('customer') || form.hasError('customer_id')"
                  class="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
                >
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fill-rule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                      clip-rule="evenodd"
                    />
                  </svg>
                  {{ form.getError('customer') || form.getError('customer_id') }}
                </p>
              </div>
            </div>

            <!-- Items Table Section -->
            <div
              :class="[
                'relative transition-all duration-300',
                isSaleFormLocked || loadingStock ? 'opacity-50 pointer-events-none' : 'opacity-100',
              ]"
            >
              <!-- Loading Overlay for Stock Fetch -->
              <div
                v-if="loadingStock"
                class="absolute inset-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg"
              >
                <div class="text-center">
                  <div
                    class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-2"
                  ></div>
                  <p class="text-sm text-gray-600 dark:text-gray-400">Loading stock...</p>
                </div>
              </div>

              <!-- Items Table -->
              <ItemTable
                title="Sale Items"
                :items="form.items"
                :show-stock="true"
                :products="products"
                @add="addItem"
                @remove="removeItem"
                @product-change="onProductSelect"
              >
                <template #icon>
                  <svg
                    class="w-6 h-6 text-green-600 dark:text-green-400"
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
                </template>
              </ItemTable>

              <!-- Items Error -->
              <p
                v-if="form.hasError('items')"
                class="mt-2 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
              >
                <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clip-rule="evenodd"
                  />
                </svg>
                {{ form.getError('items') }}
              </p>

              <!-- Sale Date & Discount -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                <!-- Sale Date -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Sale Date
                    <span class="text-red-500">*</span>
                  </label>
                  <BaseDateInput
                    v-model="form.sale_date"
                    :disabled="form.processing"
                    :class="[
                      inputClasses('sale_date'),
                      form.hasError('sale_date') ? 'ring-2 ring-red-500 border-red-500' : '',
                    ]"
                  />
                  <p
                    v-if="form.hasError('sale_date')"
                    class="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
                  >
                    <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fill-rule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clip-rule="evenodd"
                      />
                    </svg>
                    {{ form.getError('sale_date') }}
                  </p>
                </div>

                <!-- Discount -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Discount (Rs.)
                  </label>
                  <input
                    type="number"
                    v-model.number="form.discount"
                    :class="[
                      inputClasses('discount'),
                      form.hasError('discount') ? 'ring-2 ring-red-500 border-red-500' : '',
                    ]"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    :disabled="form.processing"
                  />
                  <p
                    v-if="form.hasError('discount')"
                    class="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
                  >
                    <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fill-rule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clip-rule="evenodd"
                      />
                    </svg>
                    {{ form.getError('discount') }}
                  </p>
                </div>
              </div>

              <!-- Payment Status & Method (Only show in Create mode) -->
              <div v-if="!isEdit" class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <!-- Payment Status -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Payment Status
                    <span class="text-red-500">*</span>
                  </label>
                  <select
                    v-model="form.payment_status"
                    :class="[
                      inputClasses('payment_status'),
                      form.hasError('payment_status') ? 'ring-2 ring-red-500 border-red-500' : '',
                    ]"
                    :disabled="form.processing"
                  >
                    <option value="FULL">Full Payment</option>
                    <option value="PARTIAL">Partial Payment</option>
                    <option value="PENDING">Pending</option>
                  </select>
                  <p
                    v-if="form.hasError('payment_status')"
                    class="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
                  >
                    <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fill-rule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clip-rule="evenodd"
                      />
                    </svg>
                    {{ form.getError('payment_status') }}
                  </p>
                </div>

                <!-- Payment Method  -->
                <Transition
                  enter-active-class="transition-all duration-300 ease-out"
                  enter-from-class="opacity-0 -translate-x-4"
                  enter-to-class="opacity-100 translate-x-0"
                  leave-active-class="transition-all duration-200 ease-in"
                  leave-from-class="opacity-100 translate-x-0"
                  leave-to-class="opacity-0 -translate-x-4"
                >
                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Payment Method
                      <span class="text-red-500">*</span>
                    </label>
                    <select
                      v-model="form.payment_method"
                      :class="[
                        inputClasses('payment_method'),
                        form.hasError('payment_method') ? 'ring-2 ring-red-500 border-red-500' : '',
                      ]"
                      :disabled="form.processing"
                    >
                      <option value="CASH">Cash</option>
                      <option value="CARD">Card</option>
                      <option value="ONLINE">Bank Transfer</option>
                      <option value="CHEQUE">Cheque</option>
                      <option value="OTHER">Other</option>
                    </select>
                    <p
                      v-if="form.hasError('payment_method')"
                      class="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
                    >
                      <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fill-rule="evenodd"
                          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                          clip-rule="evenodd"
                        />
                      </svg>
                      {{ form.getError('payment_method') }}
                    </p>
                  </div>
                </Transition>
              </div>

              <!-- Amount Paid Section (Animated) - Only show in Create mode -->
              <Transition
                enter-active-class="transition-all duration-300 ease-out"
                enter-from-class="opacity-0 scale-95 -translate-y-2"
                enter-to-class="opacity-100 scale-100 translate-y-0"
                leave-active-class="transition-all duration-200 ease-in"
                leave-from-class="opacity-100 scale-100 translate-y-0"
                leave-to-class="opacity-0 scale-95 -translate-y-2"
              >
                <div v-if="!isEdit && showAmountPaidField" class="mt-4">
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- Paid Amount -->
                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                      >
                        Paid Amount
                        <span class="text-red-500">*</span>
                      </label>
                      <div class="relative">
                        <span
                          class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 text-sm"
                        >
                          Rs
                        </span>
                        <input
                          type="number"
                          v-model.number="form.paid_amount"
                          :class="[
                            'pl-10',
                            inputClasses('paid_amount'),
                            form.hasError('paid_amount')
                              ? 'ring-2 ring-red-500 border-red-500'
                              : '',
                          ]"
                          placeholder="0.00"
                          min="0"
                          step="0.01"
                          :max="totalAmount"
                          :disabled="form.processing"
                        />
                      </div>
                      <p
                        v-if="form.hasError('paid_amount')"
                        class="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
                      >
                        <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fill-rule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                            clip-rule="evenodd"
                          />
                        </svg>
                        {{ form.getError('paid_amount') }}
                      </p>
                      <p
                        v-else
                        class="mt-1 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"
                      >
                        <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fill-rule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                            clip-rule="evenodd"
                          />
                        </svg>
                        Maximum: Rs {{ formatCurrency(totalAmount) }}
                      </p>
                    </div>

                    <!-- Remaining Amount (Only for PARTIAL) -->
                    <Transition
                      enter-active-class="transition-all duration-300 ease-out"
                      enter-from-class="opacity-0 translate-x-4"
                      enter-to-class="opacity-100 translate-x-0"
                      leave-active-class="transition-all duration-200 ease-in"
                      leave-from-class="opacity-100 translate-x-0"
                      leave-to-class="opacity-0 translate-x-4"
                    >
                      <div v-if="form.payment_status === 'PARTIAL'" class="flex items-end mb-4">
                        <div
                          class="w-full bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg px-4 py-2.5"
                        >
                          <div class="flex justify-between items-center">
                            <span
                              class="text-sm font-medium text-amber-700 dark:text-amber-300 flex items-center gap-1"
                            >
                              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path
                                  fill-rule="evenodd"
                                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                  clip-rule="evenodd"
                                />
                              </svg>
                              Remaining:
                            </span>
                            <span
                              class="text-base font-bold text-amber-700 dark:text-amber-300 tabular-nums"
                            >
                              Rs {{ formatCurrency(remainingBalance) }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Transition>
                  </div>
                </div>
              </Transition>

              <!-- Summary Section -->
              <div class="border-t dark:border-gray-700 pt-4 mt-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <!-- Subtotal -->
                  <div
                    class="flex justify-between items-center py-2 px-4 bg-gray-50 dark:bg-gray-900 rounded-lg"
                  >
                    <span class="text-sm font-medium text-gray-700 dark:text-gray-300"
                      >Subtotal:</span
                    >
                    <span class="text-base font-semibold text-gray-900 dark:text-white tabular-nums"
                      >Rs {{ formatCurrency(subtotal) }}</span
                    >
                  </div>

                  <!-- Total -->
                  <div
                    class="flex justify-between items-center py-2 px-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-2 border-green-200 dark:border-green-800"
                  >
                    <span class="text-sm font-bold text-green-700 dark:text-green-300">Total:</span>
                    <span class="text-lg font-bold text-green-700 dark:text-green-300 tabular-nums"
                      >Rs {{ formatCurrency(totalAmount) }}</span
                    >
                  </div>
                </div>
              </div>
            </div>
          </form>

          <!-- Footer Actions -->
          <div
            class="sticky bottom-0 bg-white dark:bg-gray-800 px-6 py-4 border-t dark:border-gray-700 rounded-b-lg flex flex-col-reverse sm:flex-row sm:justify-between gap-3"
          >
            <button
              type="button"
              @click="handleClose"
              :disabled="form.processing || loadingStock"
              class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              @click="handleSubmit"
              :disabled="form.processing || isSubmitDisabled"
              class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              <svg
                v-if="form.processing"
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
              {{ isEdit ? 'Update Sale' : 'Create Sale' }}
            </button>
          </div>
        </div>
      </Transition>
    </div>

    <!-- Inventory Warning Popup -->
    <Transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showInventoryWarning"
        class="fixed inset-0 z-[60] flex items-center justify-center"
      >
        <!-- Backdrop -->
        <div
          class="absolute inset-0 bg-black/60 backdrop-blur-sm"
          @click="cancelInventoryChange"
        ></div>

        <!-- Warning Dialog -->
        <Transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="opacity-0 scale-90"
          enter-to-class="opacity-100 scale-100"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="opacity-0 scale-90"
        >
          <div
            v-if="showInventoryWarning"
            class="relative bg-white dark:bg-gray-800 rounded-lg shadow-2xl max-w-md w-full mx-4 p-6"
          >
            <!-- Icon -->
            <div
              class="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-amber-100 dark:bg-amber-900/30 rounded-full"
            >
              <svg
                class="w-6 h-6 text-amber-600 dark:text-amber-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>

            <!-- Content -->
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white text-center mb-2">
              Change Inventory?
            </h3>
            <p class="text-sm text-gray-600 dark:text-gray-400 text-center mb-6">
              Changing the inventory will clear all selected products. Do you want to continue?
            </p>

            <!-- Actions -->
            <div class="flex gap-3">
              <button
                @click="cancelInventoryChange"
                class="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                @click="confirmInventoryChange"
                class="flex-1 px-4 py-2 text-sm font-medium text-white bg-amber-600 rounded-md hover:bg-amber-700 transition-colors"
              >
                Yes, Change
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted, computed } from 'vue'
import type { Sales, Customer, InventoryLedger, Product } from '@/types/api'
import Form from '@/utils/form'
import api from '@/api'
import { useToast } from '@/composables/useToast.ts'
import { SalesService } from '@/services/SalesOrderServices.ts'
import { CustomerService } from '@/services/CustomerService.ts'
import { InventoryLedgerService } from '@/services/InventoryLedgerService.ts'
import { ProductCatalogService } from '@/services/ProductCatalogService.ts'
import ItemTable from '@/components/common/ItemTable.vue'
import BaseDateInput from '@/components/common/BaseDateInput.vue'
import { ProductInventoryService } from '@/services/ProductInventoryService'

const toast = useToast()

interface Props {
  sales?: Sales | null
  isEdit?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
  save: [data: Sales]
}>()

// Animation control
const show = ref(false)

// State
const inventories = ref<InventoryLedger[]>([])
const customers = ref<Customer[]>([])
const products = ref<Product[]>([])
const loading = ref({
  inventories: false,
  customers: false,
  products: false,
})

// Loading state for stock fetching
const loadingStock = ref(false)

// Inventory change warning state
const showInventoryWarning = ref(false)
const pendingInventoryId = ref<number | null>(null)
const previousInventoryId = ref<number | null>(null)

// Form
const form = reactive(
  new Form(
    {
      inventory_id: null,
      customer_id: null,
      sale_date: new Date().toISOString().split('T')[0],
      payment_method: 'CASH',
      payment_status: 'FULL',
      items: [
        {
          product: '',
          quantity: 1,
          price: 0,
          available_stock: 0,
        },
      ],
      subtotal: 0,
      discount: 0,
      total: 0,
      paid_amount: 0,
    },
    {
      resetOnSuccess: false,
      http: api,
    },
  ),
)

const isEdit = computed(() => props.isEdit || !!props.sales)

const inputClasses = (fieldName: string) => [
  'w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
  form.hasError(fieldName)
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10 dark:border-red-600'
    : 'border-gray-300 focus:border-green-300 focus:ring-green-500/10 dark:border-gray-600',
]

// Computed
const itemTotal = (item: any) => {
  return (item.quantity || 0) * (item.price || 0)
}

const subtotal = computed(() => {
  return form.items.reduce((sum, item) => sum + itemTotal(item), 0)
})

const totalAmount = computed(() => {
  const discount = parseFloat(form.discount.toString()) || 0
  return Math.max(0, subtotal.value - discount)
})

const remainingBalance = computed(() => {
  const paid = parseFloat(form.paid_amount.toString()) || 0
  return Math.max(0, totalAmount.value - paid)
})

const isSubmitDisabled = computed(() => {
  return (
    loadingStock.value ||
    !form.inventory_id ||
    !form.customer_id ||
    !form.sale_date ||
    form.items.every((item) => !item.product) ||
    form.items.some((item) => item.quantity <= 0)
  )
})

// Check if any products are selected
const hasSelectedProducts = computed(() => {
  return form.items.some((item) => item.product !== '')
})

// Show amount paid field based on payment status (only in create mode)
const showAmountPaidField = computed(() => {
  return !isEdit.value && form.payment_status === 'PARTIAL'
})

// Lock sale form until inventory and customer are selected
const isSaleFormLocked = computed(() => {
  return !(Boolean(form.customer_id) && Boolean(form.inventory_id))
})

// Methods
const formatCurrency = (amount: number) => {
  return amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')
}

const addItem = () => {
  form.items.push({
    product: '',
    quantity: 1,
    price: 0,
    available_stock: 0,
  })
}

const onProductSelect = async (item: any) => {
  // reset
  item.available_stock = 0

  if (!form.inventory_id || !item.product) return

  try {
    loadingStock.value = true

    const res = await ProductInventoryService.getStock(
      Number(item.product),
      Number(form.inventory_id),
    )

    const quantity = res.results?.[0]?.inventories?.[0]?.quantity ?? 0
    item.available_stock = quantity

    // safety check
    if (item.quantity > item.available_stock) {
      item.quantity = item.available_stock
    }
  } catch (e) {
    console.error(e)
    item.available_stock = 0
  } finally {
    loadingStock.value = false
  }
}

const removeItem = (index: number) => {
  if (form.items.length > 1) {
    form.items.splice(index, 1)
  }
}

// Handle inventory change with warning
const handleInventoryChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  const newInventoryId = target.value ? Number(target.value) : null

  // If no products selected, or inventory is being selected for first time, allow change
  if (!hasSelectedProducts.value || !previousInventoryId.value) {
    previousInventoryId.value = newInventoryId
    return
  }

  // If products are selected and inventory is being changed, show warning
  pendingInventoryId.value = newInventoryId
  showInventoryWarning.value = true

  // Revert to previous value temporarily
  form.inventory_id = previousInventoryId.value
}

// Confirm inventory change
const confirmInventoryChange = () => {
  // Clear all items and reset to default
  form.items = [
    {
      product: '',
      quantity: 1,
      price: 0,
      available_stock: 0,
    },
  ]

  // Update inventory
  form.inventory_id = pendingInventoryId.value
  previousInventoryId.value = pendingInventoryId.value

  // Close warning
  showInventoryWarning.value = false
  pendingInventoryId.value = null

  toast.info('Products cleared. Please select products again.')
}

// Cancel inventory change
const cancelInventoryChange = () => {
  showInventoryWarning.value = false
  pendingInventoryId.value = null
}

// Handle close with animation
const handleClose = () => {
  if (form.processing || loadingStock.value) return
  show.value = false
  setTimeout(() => {
    emit('close')
  }, 200)
}

// Fetch data functions
const fetchInventories = async () => {
  try {
    loading.value.inventories = true
    const response = await InventoryLedgerService.getAll({
      page_size: 100,
      ordering: 'inventory_name',
    })
    inventories.value = response.results || []
  } catch (error) {
    console.error('Error fetching inventories:', error)
    toast.error('Failed to load inventories')
  } finally {
    loading.value.inventories = false
  }
}

const fetchCustomers = async () => {
  try {
    loading.value.customers = true
    const response = await CustomerService.getAll({
      page_size: 100,
      ordering: 'name',
    })
    customers.value = response.results || []
  } catch (error) {
    console.error('Error fetching customers:', error)
    toast.error('Failed to load customers')
  } finally {
    loading.value.customers = false
  }
}

const fetchProducts = async () => {
  try {
    loading.value.products = true
    const response = await ProductCatalogService.getAll({
      page_size: 100,
      ordering: 'name',
    })
    products.value = response.results || []
  } catch (error) {
    console.error('Error fetching products:', error)
    toast.error('Failed to load products')
  } finally {
    loading.value.products = false
  }
}

// Fetch stock for all items in edit mode
const fetchStockForItems = async () => {
  if (!form.inventory_id || !form.items.length) return

  loadingStock.value = true

  try {
    // Fetch stock for each item
    for (const item of form.items) {
      if (item.product) {
        await onProductSelect(item)
      }
    }
  } finally {
    loadingStock.value = false
  }
}

// Watch for changes
watch(subtotal, (value) => {
  form.subtotal = value
  form.total = totalAmount.value
})

watch(
  () => form.payment_status,
  (status) => {
    if (status === 'FULL') {
      form.paid_amount = totalAmount.value
    } else if (status === 'PENDING') {
      form.paid_amount = 0
    } else if (status === 'PARTIAL') {
      // Only set if currently 0 or null (don't overwrite existing value)
      if (!form.paid_amount) {
        form.paid_amount = 0
      }
    }
  },
)

// Auto-update amount paid when total changes and status is FULL (only in create mode)
watch(totalAmount, (newTotal) => {
  if (!isEdit.value && form.payment_status === 'FULL') {
    form.paid_amount = newTotal
  }
})

// Watch for edit / populate form
watch(
  () => props.sales,
  async (sales) => {
    if (sales) {
      form.populate({
        inventory_id: sales.inventory || null,
        customer_id: sales.customer || null,
        sale_date: sales.sale_date || new Date().toISOString().split('T')[0],
        payment_method: sales.payment_method || 'CASH',
        payment_status: sales.payment_status || 'FULL',
        items: sales.items?.map((item) => ({
          product: item.product || '',
          quantity: item.quantity || 1,
          price: item.price || 0,
          available_stock: 0,
        })) || [{ product: '', quantity: 1, price: 0, available_stock: 0 }],
        subtotal: sales.subtotal || 0,
        discount: sales.discount || 0,
        total: sales.total || 0,
        paid_amount: sales.amount_paid || 0,
      })

      // Set previous inventory ID when editing
      previousInventoryId.value = sales.inventory || null

      // Fetch stock for all items after a short delay to ensure data is loaded
      await new Promise((resolve) => setTimeout(resolve, 100))
      await fetchStockForItems()
    } else {
      form.reset()
      form.sale_date = new Date().toISOString().split('T')[0]
      form.items = [{ product: '', quantity: 1, price: 0, available_stock: 0 }]
      form.payment_method = 'CASH'
      form.payment_status = 'FULL'
      previousInventoryId.value = null
    }
  },
  { immediate: true },
)

const handleSubmit = async (): Promise<void> => {
  try {
    form.errors.clear()
    form.processing = true

    // Filter out empty items
    const validItems = form.items.filter((item) => item.product && item.quantity > 0)

    if (validItems.length === 0) {
      toast.error('Please add at least one product to the sale')
      form.processing = false
      return
    }

    const payload: any = {
      inventory: form.inventory_id,
      customer: form.customer_id,
      sale_date: form.sale_date,
      items: validItems.map((item) => ({
        product: item.product,
        quantity: item.quantity,
        price: item.price,
      })),
      subtotal: form.subtotal,
      discount: form.discount,
      total: totalAmount.value,
    }

    // Only add payment fields in create mode
    if (!isEdit.value) {
      payload.payment_status = form.payment_status

      if (form.payment_status === 'PARTIAL') {
        payload.amount_paid = form.paid_amount
        payload.payment_method = form.payment_method
      } else if (form.payment_status === 'FULL') {
        payload.amount_paid = totalAmount.value
        payload.payment_method = form.payment_method || 'CASH'
      } else if (form.payment_status === 'PENDING') {
        payload.amount_paid = 0
        payload.payment_method = form.payment_method
      }
    }

    let result: Sales

    if (isEdit.value && props.sales) {
      result = await SalesService.update(props.sales.id, payload)
    } else {
      result = await SalesService.create(payload)
    }

    emit('save', result)
    show.value = false
    setTimeout(() => {
      emit('close')
    }, 200)
  } catch (error: any) {
    console.error('Error saving sale:', error)

    if (error.response?.data) {
      const errors = error.response.data

      // Handle array errors
      if (Array.isArray(errors)) {
        toast.error(errors.join(', '))
        return
      }

      // Record errors in form
      form.errors.record(errors)

      // Show non-field errors
      if (errors.non_field_errors) {
        const errorMsg = Array.isArray(errors.non_field_errors)
          ? errors.non_field_errors.join(', ')
          : errors.non_field_errors
        toast.error(errorMsg)
      } else if (errors.items) {
        // Show items error
        const itemsError = Array.isArray(errors.items) ? errors.items.join(', ') : errors.items
        toast.error(itemsError)
      } else {
        // Generic error
        toast.error('Failed to save sale. Please check the form for errors.')
      }
    } else {
      toast.error('An unexpected error occurred. Please try again.')
    }
  } finally {
    form.processing = false
  }
}

// Initialize
onMounted(() => {
  show.value = true
  fetchInventories()
  fetchCustomers()
  fetchProducts()
})
</script>

<style scoped>
/* Tabular numbers for consistent width */
.tabular-nums {
  font-variant-numeric: tabular-nums;
}
</style>

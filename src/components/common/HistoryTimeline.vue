<template>
  <div class="history-timeline-container">
    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center py-12">
      <div class="flex items-center gap-3 text-gray-500 dark:text-gray-400">
        <svg
          class="animate-spin h-5 w-5"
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
        <span class="text-sm font-medium">Loading history...</span>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="!historyItems || historyItems.length === 0"
      class="flex flex-col items-center justify-center py-16"
    >
      <div
        class="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4"
      >
        <svg
          class="w-8 h-8 text-gray-400 dark:text-gray-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <p class="text-sm font-medium text-gray-900 dark:text-white mb-1">No History Available</p>
      <p class="text-xs text-gray-500 dark:text-gray-400">Changes and updates will appear here</p>
    </div>

    <!-- History Timeline -->
    <div v-else class="space-y-8 py-6">
      <div
        v-for="(item, index) in historyItems"
        :key="item.id"
        class="relative"
        :class="{ 'pb-8': index !== historyItems.length - 1 }"
      >
        <!-- Timeline Line -->
        <div
          v-if="index !== historyItems.length - 1"
          class="absolute left-5 top-12 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700"
        ></div>

        <!-- History Card -->
        <div class="relative flex gap-5">
          <!-- Timeline Dot with Action Icon -->
          <div class="flex-shrink-0 pt-1">
            <div
              class="w-10 h-10 rounded-full flex items-center justify-center shadow-sm border-2 border-white dark:border-gray-900"
              :class="getActionDotClass(item.action)"
            >
              <svg
                v-if="item.action === 'CREATED'"
                class="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 4v16m8-8H4"
                />
              </svg>
              <svg
                v-else-if="item.action === 'UPDATED_FIELDS' || item.action === 'UPDATED'"
                class="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              <svg
                v-else
                class="w-5 h-5 text-white"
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
          </div>

          <!-- Content Card -->
          <div class="flex-1 min-w-0">
            <div
              class="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-5 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <!-- Header -->
              <div class="flex items-start justify-between gap-4 mb-4">
                <div class="flex-1 min-w-0">
                  <h4 class="text-base font-semibold text-gray-900 dark:text-white mb-1.5">
                    {{ getActionLabel(item.action) }}
                  </h4>
                  <p class="text-sm text-gray-600 dark:text-gray-400">
                    {{ item.change_description }}
                  </p>
                  <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Performed by:
                    <span class="font-medium text-gray-700 dark:text-gray-300">
                      {{ item.performed_by_name || '' }}
                    </span>
                  </p>
                </div>
                <time
                  class="flex-shrink-0 text-xs text-gray-500 dark:text-gray-400 font-medium whitespace-nowrap px-2.5 py-1 rounded-full bg-gray-50 dark:bg-gray-900"
                >
                  {{ formatDateTime(item.created_at) }}
                </time>
              </div>

              <!-- Changes Details -->
              <div
                v-if="hasChanges(item)"
                class="space-y-3 pt-4 border-t border-gray-100 dark:border-gray-700"
              >
                <!-- Render field changes -->
                <FieldChange
                  v-for="change in getFieldChanges(item)"
                  :key="change.field"
                  :label="change.label"
                  :old-value="change.oldValue"
                  :new-value="change.newValue"
                  :type="change.type"
                />

                <!-- Items Changed Section -->
                <div
                  v-if="item.old_items && item.new_items"
                  class="mt-5 pt-4 border-t border-gray-100 dark:border-gray-700"
                >
                  <div class="flex items-center gap-2.5 mb-4">
                    <div
                      class="w-7 h-7 rounded-md bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center"
                    >
                      <svg
                        class="w-4 h-4 text-blue-600 dark:text-blue-400"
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
                    <span class="text-sm font-semibold text-gray-700 dark:text-gray-300"
                      >Items Modified</span
                    >
                  </div>

                  <div class="space-y-3">
                    <div
                      v-for="(newItem, idx) in item.new_items"
                      :key="idx"
                      class="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                    >
                      <div class="flex items-center gap-2 mb-3">
                        <div
                          class="w-6 h-6 rounded bg-gray-200 dark:bg-gray-700 flex items-center justify-center"
                        >
                          <svg
                            class="w-3.5 h-3.5 text-gray-600 dark:text-gray-400"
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
                        <div class="font-medium text-sm text-gray-900 dark:text-white">
                          {{ newItem.product_name }}
                        </div>
                      </div>

                      <div class="space-y-2 ml-8">
                        <FieldChange
                          v-if="item.old_items?.[idx]?.quantity !== newItem.quantity"
                          label="Quantity"
                          :old-value="item.old_items?.[idx]?.quantity"
                          :new-value="newItem.quantity"
                          type="number"
                          compact
                        />

                        <FieldChange
                          v-if="item.old_items?.[idx]?.price !== newItem.price"
                          label="Price"
                          :old-value="item.old_items?.[idx]?.price"
                          :new-value="newItem.price"
                          type="currency"
                          compact
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import FieldChange from './FieldChange.vue'

interface HistoryItem {
  id: number
  action: string
  change_description: string
  created_at: string
  [key: string]: any
}

interface Props {
  historyItems: HistoryItem[]
  loading?: boolean
  type: 'sale' | 'purchase' | 'expense' // Type determines which fields to check
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
})

// Action styling and icons
const getActionDotClass = (action: string) => {
  const classes: Record<string, string> = {
    CREATED: 'bg-green-500 text-white',
    UPDATED_FIELDS: 'bg-blue-500 text-white',
    UPDATED: 'bg-blue-500 text-white',
    ITEMS_UPDATED: 'bg-amber-500 text-white',
  }
  return classes[action] || 'bg-gray-500 text-white'
}

const getActionIcon = (action: string) => {
  const icons = {
    CREATED: '✨',
    UPDATED_FIELDS: '✏️',
    ITEMS_UPDATED: '📦',
  }
  return icons[action as keyof typeof icons] || '•'
}

const getActionLabel = (action: string) => {
  const labels: Record<string, string> = {
    CREATED: 'Created',
    UPDATED_FIELDS: 'Fields Updated',
    UPDATED: 'Updated',
    ITEMS_UPDATED: 'Items Updated',
  }
  return labels[action] || action
}

// Date formatting
const formatDateTime = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  // Relative time for recent changes
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`

  // Absolute time for older changes
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Check if item has any changes
const hasChanges = (item: HistoryItem) => {
  if (item.old_items && item.new_items) return true

  const fields =
    props.type === 'sale'
      ? getSaleFields()
      : props.type === 'purchase'
        ? getPurchaseFields()
        : getExpenseFields()

  return fields.some((field) => {
    const oldKey = `old_${field.key}`
    const newKey = `new_${field.key}`
    return item[oldKey] !== undefined && item[oldKey] !== item[newKey]
  })
}

// Get field changes based on type
const getFieldChanges = (item: HistoryItem) => {
  const fields =
    props.type === 'sale'
      ? getSaleFields()
      : props.type === 'purchase'
        ? getPurchaseFields()
        : getExpenseFields()

  return fields
    .map((field) => {
      const oldKey = `old_${field.key}`
      const newKey = `new_${field.key}`

      if (item[oldKey] === undefined || item[oldKey] === item[newKey]) {
        return null
      }

      return {
        field: field.key,
        label: field.label,
        oldValue: item[oldKey],
        newValue: item[newKey],
        type: field.type,
      }
    })
    .filter((change) => change !== null)
}

// Sale-specific fields
const getSaleFields = () => [
  { key: 'customer_name', label: 'Customer', type: 'text' },
  { key: 'inventory_name', label: 'Inventory', type: 'text' },
  { key: 'sale_date', label: 'Sale Date', type: 'date' },
  { key: 'payment_method', label: 'Payment Method', type: 'text' },
  { key: 'payment_status', label: 'Payment Status', type: 'status' },
  { key: 'subtotal', label: 'Subtotal', type: 'currency' },
  { key: 'discount', label: 'Discount', type: 'currency' },
  { key: 'total', label: 'Total', type: 'currency' },
]

// Purchase-specific fields
const getPurchaseFields = () => [
  { key: 'supplier_name', label: 'Supplier', type: 'text' },
  { key: 'inventory_name', label: 'Inventory', type: 'text' },
  { key: 'purchase_date', label: 'Purchase Date', type: 'date' },
  { key: 'payment_method', label: 'Payment Method', type: 'text' },
  { key: 'payment_status', label: 'Payment Status', type: 'status' },
  { key: 'subtotal', label: 'Subtotal', type: 'currency' },
  { key: 'discount', label: 'Discount', type: 'currency' },
  { key: 'total', label: 'Total', type: 'currency' },
]

// Expense-specific fields
const getExpenseFields = () => [
  { key: 'category_name', label: 'Category', type: 'text' },
  { key: 'title', label: 'Title', type: 'text' },
  { key: 'amount', label: 'Amount', type: 'currency' },
  { key: 'expense_date', label: 'Date', type: 'date' },
  { key: 'payment_method', label: 'Payment Method', type: 'status' },
  { key: 'reference_number', label: 'Reference No.', type: 'text' },
  { key: 'notes', label: 'Notes', type: 'text' },
]
</script>

<style scoped>
@reference "tailwindcss";
.history-timeline-container {
  @apply max-w-4xl mx-auto;
}
</style>

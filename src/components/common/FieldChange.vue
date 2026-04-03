<template>
  <div class="field-change" :class="{ 'field-change-compact': compact }">
    <div class="field-label">
      {{ label }}:
    </div>
    <div class="field-values">
      <div class="old-value">
        {{ formatValue(oldValue, type) }}
      </div>
      <svg
        class="arrow-icon"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
      </svg>
      <div class="new-value">
        {{ formatValue(newValue, type) }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  label: string
  oldValue: any
  newValue: any
  type?: 'text' | 'currency' | 'date' | 'status' | 'number'
  compact?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  compact: false,
})

const formatValue = (value: any, type: string) => {
  if (value === null || value === undefined || value === '') {
    return '—'
  }

  switch (type) {
    case 'currency':
      return `Rs. ${Number(value).toLocaleString('en-PK', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`

    case 'date':
      return new Date(value).toLocaleDateString('en-PK', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })

    case 'status':
      return formatStatus(value)

    case 'number':
      return Number(value).toLocaleString('en-PK')

    default:
      return String(value)
  }
}

const formatStatus = (status: string) => {
  const statusMap: Record<string, string> = {
    FULL: 'Full Paid',
    PARTIAL: 'Partial',
    PENDING: 'Pending',
    DUE: 'Due',
    UNPAID: 'Unpaid',
    PAID: 'Paid',
    CASH: 'Cash',
    CARD: 'Card',
    BANK_TRANSFER: 'Bank Transfer',
    ONLINE: 'Online / Bank Transfer',
    CHEQUE: 'Cheque',
    OTHER: 'Other',
  }
  return statusMap[status] || status
}
</script>

<style scoped>
@reference "tailwindcss";
.field-change {
  @apply flex items-start gap-3 text-sm;
}

.field-change-compact {
  @apply text-xs;
}

.field-label {
  @apply text-gray-600 dark:text-gray-400 font-medium min-w-[100px] flex-shrink-0;
}

.field-change-compact .field-label {
  @apply min-w-[70px];
}

.field-values {
  @apply flex items-center gap-2 flex-wrap;
}

.old-value {
  @apply text-red-600 dark:text-red-400 line-through font-medium;
}

.arrow-icon {
  @apply w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0;
}

.field-change-compact .arrow-icon {
  @apply w-3 h-3;
}

.new-value {
  @apply text-green-600 dark:text-green-400 font-semibold;
}
</style>

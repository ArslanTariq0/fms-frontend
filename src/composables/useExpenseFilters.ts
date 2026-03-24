import { ref, computed, onMounted } from 'vue'
import type { FilterField, QuickDateFilter } from '@/components/common/FilterBar.vue'
import { ExpenseCategoryService } from '@/services/ExpenseService'

export function useExpenseFilters() {
  const categoryOptions = ref<{ value: number; label: string }[]>([])

  const paymentMethodOptions = ref([
    { value: 'CASH', label: 'Cash' },
    { value: 'CHEQUE', label: 'Cheque' },
    { value: 'CARD', label: 'Card' },
    { value: 'ONLINE', label: 'Online' },
    { value: 'OTHER', label: 'Other' },
  ])

  onMounted(async () => {
    try {
      const res = await ExpenseCategoryService.getAll({ is_active: true, page_size: 100 })
      if (res?.results) {
        categoryOptions.value = res.results.map((c) => ({
          value: c.id,
          label: c.name,
        }))
      }
    } catch (error) {
      console.error('Failed to load expense filter data:', error)
    }
  })

  const filterConfig = computed<FilterField[]>(() => [
    {
      key: 'category',
      label: 'Category',
      type: 'multiSelect',
      placeholder: 'All Categories',
      options: categoryOptions.value,
    },
    {
      key: 'payment_method',
      label: 'Payment Method',
      type: 'multiSelect',
      placeholder: 'All Methods',
      options: paymentMethodOptions.value,
    },
    {
      key: 'expense_date_range',
      label: 'Expense Date Range',
      type: 'dateRange',
      fromKey: 'expense_date_from',
      toKey: 'expense_date_to',
    },
    {
      key: 'expense_date',
      label: 'Exact Date',
      type: 'date',
    },
    {
      key: 'min_amount',
      label: 'Min Amount',
      type: 'text',
      placeholder: 'e.g. 500',
    },
    {
      key: 'max_amount',
      label: 'Max Amount',
      type: 'text',
      placeholder: 'e.g. 5000',
    },
  ])

  const quickDateFilters = computed<QuickDateFilter[]>(() => [
    { key: 'today', label: 'Today', value: 'today' },
    { key: 'this_week', label: 'This Week', value: 'this_week' },
    { key: 'this_month', label: 'This Month', value: 'this_month' },
  ])

  const transformFiltersForAPI = (filters: Record<string, any>) => {
    const apiFilters: Record<string, any> = {}

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        if (['today', 'this_week', 'this_month'].includes(key)) {
          if (value === true) apiFilters[key] = true
        } else {
          apiFilters[key] = value
        }
      }
    })

    return apiFilters
  }

  return {
    filterConfig,
    quickDateFilters,
    transformFiltersForAPI,
    categoryOptions,
    paymentMethodOptions,
  }
}

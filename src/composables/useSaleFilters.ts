// composables/useSalesFilters.ts
import { ref, computed, onMounted } from 'vue'
import type { FilterField, QuickDateFilter } from '@/components/common/FilterBar.vue'
import { CustomerService } from '@/services/CustomerService'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'
import { ProductCatalogService } from '@/services/ProductCatalogService'
export function useSalesFilters(options?: { compact?: boolean }) {
  const customerOptions = ref<{ value: number; label: string }[]>([])
  const inventoryOptions = ref<{ value: number; label: string }[]>([])
  const productOptions = ref<{ value: number; label: string }[]>([])

  const paymentStatusOptions = ref([
    { value: 'FULL', label: 'Full Payment' },
    { value: 'PARTIAL', label: 'Partial Payment' },
    { value: 'PENDING', label: 'Pending' }
  ])

  onMounted(async () => {
    try {
      const [customersRes, inventoryRes, productsRes] = await Promise.all([
        CustomerService.getAll({ page_size: 100 }),
        InventoryLedgerService.getAll({ page_size: 100 }),
        ProductCatalogService.getAll({ page_size: 100 })
      ])

      if (customersRes?.results) {
        customerOptions.value = customersRes.results.map((c: any) => ({
          value: c.id,
          label: c.name
        }))
      }

      if (productsRes?.results) {
        productOptions.value = productsRes.results.map((p: any) => ({
          value: p.id,
          label: p.product_name || p.name,
        }))
      }

      if (inventoryRes?.results) {
        inventoryOptions.value = inventoryRes.results.map((inv: any) => ({
          value: inv.id,
          label: inv.inventory_name || inv.name
        }))
      }
    } catch (error) {
      console.error('Failed to load sales filter data:', error)
    }
  })

  // 🔹 Filter UI config
  const filterConfig = computed<FilterField[]>(() => {
    const filters: FilterField[] = [
      
      {
        key: 'customer',
        label: 'Customer',
        type: 'multiSelect',
        placeholder: 'Select Customer',
        options: customerOptions.value
      },
      {
        key: 'inventory',
        label: 'Inventory',
        type: 'multiSelect',
        placeholder: 'Select Inventory',
        options: inventoryOptions.value
      },
      {
        key: 'product',
        label: 'Products',
        type: 'multiSelect',
        placeholder: 'Select Products',
        options: productOptions.value
      },
      
      {
        key: 'payment_status',
        label: 'Payment Status',
        type: 'multiSelect',
        placeholder: 'All Statuses',
        options: paymentStatusOptions.value
      },
      {
        key: 'sale_date',
        label: 'Sale Date',
        type: 'date'
      },
      {
        key: 'sale_date_range',
        label: 'Sale Date Range',
        type: 'dateRange',
        fromKey: 'sale_date_from',
        toKey: 'sale_date_to'
      }
    ]

    return filters
  })

  // 🔹 Quick date filters (API compatible)
  const quickDateFilters = computed<QuickDateFilter[]>(() => [
    { key: 'today', label: 'Today', value: 'today' },
    { key: 'this_week', label: 'This Week', value: 'this_week' },
    { key: 'this_month', label: 'This Month', value: 'this_month' }
  ])

  // 🔹 Transform filters → API payload
  const transformFiltersForAPI = (filters: Record<string, any>) => {
    const apiFilters: Record<string, any> = {}

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        // Quick date filters
        if (['today', 'this_week', 'this_month'].includes(key)) {
          if (value === true) {
            apiFilters[key] = true
          }
        }
        // Date range
        else if (key === 'sale_date_from' || key === 'sale_date_to') {
          apiFilters[key] = value
        }
        // Normal filters
        else {
          apiFilters[key] = value
        }
      }
    })

    console.log('Sales API Filters:', apiFilters)
    return apiFilters
  }

  return {
    filterConfig,
    quickDateFilters,
    transformFiltersForAPI,
    customerOptions,
    inventoryOptions,
    paymentStatusOptions,
    productOptions
  }
}

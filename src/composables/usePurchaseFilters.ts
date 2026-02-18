// composables/usePurchaseFilters.ts
import { ref, computed, onMounted } from 'vue'
import type { FilterField, QuickDateFilter } from '@/components/common/FilterBar.vue'
import { SupplierService } from '@/services/SupplierManagmentService'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'
import { ProductCatalogService } from '@/services/ProductCatalogService'
export function usePurchaseFilters(options?: { compact?: boolean }) {
  const supplierOptions = ref<{ value: number; label: string }[]>([])
  const inventoryOptions = ref<{ value: number; label: string }[]>([])
  const productOptions = ref<{ value: number; label: string }[]>([])

  const paymentStatusOptions = ref([
    { value: 'FULL', label: 'Full Payment' },
    { value: 'PARTIAL', label: 'Partial Payment' },
    { value: 'PENDING', label: 'Pending' },
  ])

  const paymentMethodOptions = ref([
    { value: 'CASH', label: 'Cash' },
    { value: 'CHEQUE', label: 'Cheque' },
    { value: 'CARD', label: 'Card' },
  ])

  onMounted(async () => {
    try {
      const [suppliersRes, inventoryRes, productsRes] = await Promise.all([
        SupplierService.getAll({ page_size: 100 }),
        InventoryLedgerService.getAll({ page_size: 100 }),
        ProductCatalogService.getAll({ page_size: 100 }),
      ])
      // const [suppliersRes, inventoryRes] = await Promise.all([
      //   SupplierService.getAll({ page_size: 100 }),
      //   InventoryLedgerService.getAll({ page_size: 100 }),
      // ])
      if (productsRes?.results) {
        productOptions.value = productsRes.results.map((p: any) => ({
          value: p.id,
          label: p.product_name || p.name,
        }))
      }
      if (suppliersRes?.results) {
        supplierOptions.value = suppliersRes.results.map((s: any) => ({
          value: s.id,
          label: s.name,
        }))
      }

      if (inventoryRes?.results) {
        inventoryOptions.value = inventoryRes.results.map((inv: any) => ({
          value: inv.id,
          label: inv.inventory_name || inv.name,
        }))
      }
    } catch (error) {
      console.error('Failed to load purchase filter data:', error)
    }
  })

  // 🔹 Filter UI config
  const filterConfig = computed<FilterField[]>(() => {
    return [
      {
        key: 'supplier',
        label: 'Supplier',
        type: 'multiSelect',
        placeholder: 'Select Supplier',
        options: supplierOptions.value,
      },
      {
        key: 'inventory',
        label: 'Inventory',
        type: 'multiSelect',
        placeholder: 'Select Inventory',
        options: inventoryOptions.value,
      },
      {
        key: 'product',
        label: 'Products',
        type: 'multiSelect',
        placeholder: 'Select Products',
        options: productOptions.value,
      },
      {
        key: 'invoice_number',
        label: 'Invoice Number',
        type: 'text',
        placeholder: 'Enter Invoice Number',
      },
      {
        key: 'payment_method',
        label: 'Payment Method',
         type: 'multiSelect',
        placeholder: 'All Methods',
        options: paymentMethodOptions.value,
      },
      {
        key: 'payment_status',
        label: 'Payment Status',
         type: 'multiSelect',
        placeholder: 'All Statuses',
        options: paymentStatusOptions.value,
      },
      {
        key: 'purchase_date',
        label: 'Purchase Date',
        type: 'date',
      },
      {
        key: 'purchase_date_range',
        label: 'Purchase Date Range',
        type: 'dateRange',
        fromKey: 'purchase_date_from',
        toKey: 'purchase_date_to',
      },
    ]
  })

  // 🔹 Quick date filters
  const quickDateFilters = computed<QuickDateFilter[]>(() => [
    { key: 'today', label: 'Today', value: 'today' },
    { key: 'this_week', label: 'This Week', value: 'this_week' },
    { key: 'this_month', label: 'This Month', value: 'this_month' },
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
        else if (key === 'purchase_date_from' || key === 'purchase_date_to') {
          apiFilters[key] = value
        }
        // Normal filters
        else {
          apiFilters[key] = value
        }
      }
    })

    console.log('Purchase API Filters:', apiFilters)
    //  if ('payment_method' in apiFilters) {
    //   apiFilters['method_of_payment'] = apiFilters['payment_method']
    //   delete apiFilters['payment_method']
    // }
    return apiFilters
  }

  return {
    filterConfig,
    quickDateFilters,
    transformFiltersForAPI,
    supplierOptions,
    inventoryOptions,
    paymentStatusOptions,
    paymentMethodOptions,
    productOptions,
  }
}

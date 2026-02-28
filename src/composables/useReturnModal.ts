/**
 * useReturnModal
 * ─────────────────────────────────────────────────────────────────────────────
 * PurchaseReturnModal and SaleReturnModal are structurally identical:
 *   • fetch a preview on mount
 *   • manage a formItems map keyed by `${product_id}_${supplier_id}`
 *   • compute a returnTotal
 *   • validate max_returnable on submit
 *   • share the same status options
 *
 * This composable holds all of that shared logic. Each modal only provides
 * its own service call and reason options.
 */

import { ref, computed, onMounted } from 'vue'
import { useToast } from '@/composables/useToast'

export interface ReturnPreviewItem {
  product_id:      number
  product_name:    string
  supplier_id:      number
  supplier_name:    string
  unit_price:      string
  max_returnable:  number
  [key: string]:   any
}

export interface ReturnPreview {
  items: ReturnPreviewItem[]
  [key: string]: any
}

export interface ReturnFormItem {
  product:  number
  supplier:  number
  quantity: number
  price:    string
}

export const RETURN_STATUS_OPTIONS = [
  { value: 'APPROVED', label: 'Approved' },
  { value: 'PENDING',  label: 'Pending'  },
  { value: 'REJECTED', label: 'Rejected' },
]

const today = () => new Date().toISOString().split('T')[0]

export function useReturnModal<T extends ReturnPreview>(
  fetchPreview: () => Promise<T>,
  emit: (event: 'close' | 'saved') => void,
) {
  const toast          = useToast()
  const previewLoading = ref(true)
  const saving         = ref(false)
  const errorMessage   = ref('')
  const preview        = ref<T | null>(null)
  const formItems      = ref<Record<string, ReturnFormItem>>({})

  const baseForm = ref({
    return_date: today(),
    reason:      '',
    notes:       '',
    status:      'APPROVED',
  })

  // ── Helpers ─────────────────────────────────────────────────────────────────
  function itemKey(productId: number, supplierId: number = 0): string {
    return `${productId}_${supplierId}`
  }

  function getFormItem(productId: number, supplierId: number = 0): ReturnFormItem {
    const key = itemKey(productId, supplierId)
    if (!formItems.value[key]) {
      const pi = preview.value?.items.find(i => i.product_id === productId && i.supplier_id === supplierId)
      formItems.value[key] = { product: productId, supplier: supplierId, quantity: 0, price: pi?.unit_price ?? '0' }
    }
    return formItems.value[key]
  }

  function formatDate(d: string) {
    if (!d) return '-'
    return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  // ── Computed ────────────────────────────────────────────────────────────────
  const returnTotal = computed(() => {
    if (!preview.value) return '0.00'
    const total = preview.value.items.reduce((sum, item) => {
      const fi = formItems.value[itemKey(item.product_id, item.supplier_id)]
      return fi?.quantity > 0 ? sum + fi.quantity * parseFloat(item.unit_price) : sum
    }, 0)
    return total.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  })

  const selectedItems = computed(() =>
    Object.values(formItems.value).filter(i => i.quantity > 0),
  )

  const canSubmit = computed(() =>
    baseForm.value.return_date &&
    baseForm.value.reason &&
    selectedItems.value.length > 0 &&
    !previewLoading.value,
  )

  const allUnavailable = computed(() =>
    !!preview.value && preview.value.items.every(i => i.max_returnable === 0),
  )

  // ── Validate quantities ──────────────────────────────────────────────────────
  function validateQuantities(): boolean {
    for (const item of preview.value?.items ?? []) {
      const fi = formItems.value[itemKey(item.product_id, item.supplier_id)]
      if (fi && fi.quantity > item.max_returnable) {
        errorMessage.value = `"${item.product_name}": Max returnable is ${item.max_returnable}`
        return false
      }
    }
    return true
  }

  // ── Error parser ─────────────────────────────────────────────────────────────
  function parseReturnError(err: any): string {
    const data = err?.response?.data
    if (Array.isArray(data?.items)) return data.items.join('\n')
    if (data?.detail)               return data.detail
    if (typeof data === 'object')   return Object.values(data).flat().join('\n')
    return 'Failed to create return. Please try again.'
  }

  // ── Generic submit wrapper ───────────────────────────────────────────────────
  async function handleSubmit(serviceCall: () => Promise<void>, successMsg: string, errorMsg: string) {
    if (saving.value) return          // ← guard must come FIRST, before any async gap

    errorMessage.value = ''
    if (!validateQuantities()) return

    saving.value = true
    try {
      await serviceCall()
      toast.success(successMsg)
      emit('saved')
    } catch (err) {
      errorMessage.value = parseReturnError(err)
      toast.error(errorMsg)
    } finally {
      saving.value = false
    }
  }

  // ── Init ────────────────────────────────────────────────────────────────────
  onMounted(async () => {
    try {
      preview.value = await fetchPreview()
      preview.value.items.forEach(item => {
        formItems.value[itemKey(item.product_id, item.supplier_id)] = {
          product: item.product_id, supplier: item.supplier_id, quantity: 0, price: item.unit_price,
        }
      })
    } catch {
      toast.error('Failed to load returnable items')
    } finally {
      previewLoading.value = false
    }
  })

  return {
    previewLoading, saving, errorMessage, preview,
    formItems, baseForm,
    getFormItem, formatDate,
    returnTotal, selectedItems, canSubmit, allUnavailable,
    handleSubmit,
  }
}
import { ref } from 'vue'

export interface DuplicatePending {
  existingIndex: number
  newIndex: number
  productName: string
  supplierName?: string
  existingQty: number
  newQty: number
}

/**
 * Shared duplicate-item detection for item tables.
 *
 * Pass a getter that returns the current items array.
 * The composable is intentionally free of stock-fetch logic so each
 * consumer (SalesModal, PurchaseModal, …) can run its own side-effects
 * inside onKeepSeparate.
 *
 * Usage:
 *   const { showDuplicateDialog, duplicatePending, checkDuplicate,
 *           mergeDuplicate, dismissDuplicate } = useItemDuplicates(() => form.items)
 */
export function useItemDuplicates(getItems: () => any[]) {
  const showDuplicateDialog = ref(false)
  const duplicatePending = ref<DuplicatePending | null>(null)

  /**
   * Checks whether another row already has the same product (+ optional supplier).
   * Returns true and opens the dialog when a duplicate is found.
   */
  function checkDuplicate(params: {
    index: number
    productId: any
    productName: string
    supplierId?: any
    supplierName?: string
  }): boolean {
    const { index, productId, productName, supplierId, supplierName } = params
    const items = getItems()

    const dupIndex = items.findIndex((other, i) => {
      if (i === index) return false
      const sameProduct = other.product === productId
      if (supplierId !== undefined) {
        return sameProduct && other.supplier === supplierId
      }
      return sameProduct
    })

    if (dupIndex === -1) return false

    duplicatePending.value = {
      existingIndex: dupIndex,
      newIndex: index,
      productName,
      supplierName,
      existingQty: items[dupIndex].quantity,
      newQty: items[index].quantity,
    }
    showDuplicateDialog.value = true
    return true
  }

  /** Merges newIndex qty into existingIndex, then removes the new row. */
  function mergeDuplicate() {
    if (!duplicatePending.value) return
    const { existingIndex, newIndex, newQty } = duplicatePending.value
    const items = getItems()
    items[existingIndex].quantity += newQty
    items.splice(newIndex, 1)
    showDuplicateDialog.value = false
    duplicatePending.value = null
  }

  /** Closes the dialog without merging. Optionally runs a callback (e.g. fetch stock). */
  function dismissDuplicate(onDismiss?: () => void) {
    showDuplicateDialog.value = false
    duplicatePending.value = null
    onDismiss?.()
  }

  return { showDuplicateDialog, duplicatePending, checkDuplicate, mergeDuplicate, dismissDuplicate }
}
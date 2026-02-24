/**
 * useModalForm
 * ─────────────────────────────────────────────────────────────────────────────
 * Eliminates the copy-pasted try/catch/finally + error-parsing block that
 * exists identically in CustomerModal, SupplierModal, InventoryLedgerModal,
 * ProductCatalogModal, PurchaseModal, and SalesModal.
 *
 * Also provides the animated close helper used by PurchaseModal & SalesModal.
 *
 * Usage
 * ──────
 *   const { processing, submit, close } = useModalForm(emit)
 *
 *   const save = () => submit(
 *     async () => {
 *       const result = await SomeService.create(payload)
 *       emit('save', result)
 *     },
 *     form,          // optional – records per-field errors
 *     'Customer',    // optional – used in fallback toast message
 *   )
 */

import { ref } from 'vue'
import { useToast } from '@/composables/useToast.ts'

type Emitter = (event: 'close', ...args: any[]) => void

export function useModalForm(emit?: Emitter) {
  const toast      = useToast()
  const processing = ref(false)

  // ── Animated close ──────────────────────────────────────────────────────────
  const show = ref(false)

  function openModal()  { show.value = true  }
  function close(delay = 200) {
    if (processing.value) return
    show.value = false
    setTimeout(() => emit?.('close'), delay)
  }

  // ── Unified API error parser ────────────────────────────────────────────────
  function parseError(error: any): string | null {
    const data = error?.response?.data
    if (!data) return null
    if (typeof data === 'string')  return data
    if (Array.isArray(data))       return data.join(', ')
    if (typeof data === 'object') {
      const top = data.non_field_errors ?? data.detail
      if (top) return Array.isArray(top) ? top.join(', ') : String(top)
      const flat = Object.values(data).flat().filter(Boolean).map(String)
      return flat.length ? flat.join(', ') : null
    }
    return null
  }

  // ── Main submit wrapper ─────────────────────────────────────────────────────
  async function submit(
    fn: () => Promise<void>,
    form?: any,
    label = 'record',
  ) {
    if (processing.value) return   // guard double-submit
    processing.value = true
    form?.errors?.clear?.()

    try {
      await fn()
    } catch (error: any) {
      // Record per-field errors onto a Form instance when available
      const data = error?.response?.data
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        form?.errors?.record?.(data)
      }
      toast.error(`Failed to save ${label}. Please try again.`)
    } finally {
      processing.value = false
    }
  }

  return { processing, show, openModal, close, submit, parseError }
}

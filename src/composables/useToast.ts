// composables/useToast.ts
import { reactive, nextTick } from 'vue'

export interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
  duration?: number
}

interface ToastState {
  toasts: Toast[]
}

// Initialize state immediately to ensure reactivity
const state = reactive<ToastState>({
  toasts: []
})

let toastIdCounter = 0

// Ensure state is reactive from the start
if (typeof window !== 'undefined') {
  // This ensures the reactive system is initialized
  state.toasts = state.toasts || []
}

export function useToast() {
  const show = async (
    message: string,
    type: Toast['type'] = 'success',
    duration: number = 4000
  ) => {
    const id = `toast-${++toastIdCounter}-${Date.now()}`

    const toast: Toast = {
      id,
      message,
      type,
      duration
    }

    // Use nextTick to ensure reactivity is triggered immediately
    await nextTick()
    state.toasts.push(toast)

    // Force a render update
    await nextTick()

    // Auto-remove after duration
    if (duration > 0) {
      setTimeout(() => {
        remove(id)
      }, duration)
    }

    return id
  }

  const remove = async (id: string) => {
    await nextTick()
    const index = state.toasts.findIndex(t => t.id === id)
    if (index > -1) {
      state.toasts.splice(index, 1)
    }
  }

  const clear = async () => {
    await nextTick()
    state.toasts = []
  }

  // Convenience methods with immediate feedback
  const success = async (message: string, duration?: number) => {
    return await show(message, 'success', duration)
  }

  const error = async (message: string, duration?: number) => {
    return await show(message, 'error', duration)
  }

  const warning = async (message: string, duration?: number) => {
    return await show(message, 'warning', duration)
  }

  const info = async (message: string, duration?: number) => {
    return await show(message, 'info', duration)
  }

  return {
    toasts: state.toasts,
    show,
    remove,
    clear,
    success,
    error,
    warning,
    info
  }
}

<template>
  <div class="fixed inset-0 z-50 overflow-y-auto">
    <!-- Backdrop -->
    <div
      class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity"
      @click="$emit('close')"
    ></div>

    <!-- Modal container -->
    <div class="flex min-h-full items-center justify-center p-4 sm:p-6" id="container">
      <div
        class="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto"
      >
        <!-- Header -->
        <div
          class="sticky top-0 z-10 bg-white dark:bg-gray-800 px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-200 dark:border-gray-700 rounded-t-lg"
        >
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
              {{ isEdit ? 'Edit Customer' : 'Create Customer' }}
            </h3>
            <button
              @click="$emit('close')"
              class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              :disabled="form.processing"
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
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="p-4 sm:p-6 space-y-6">
          <!-- Customer Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Customer Name *
            </label>
            <input
              v-model="form.name"
              type="text"
              :disabled="form.processing"
              :class="inputClasses('name')"
            />
            <p v-if="form.hasError('name')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('name') }}
            </p>
          </div>

          <!-- Phone -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Phone
            </label>
            <input
              v-model="form.phone"
              type="text"
              :disabled="form.processing"
              :class="inputClasses('phone')"
            />
            <p v-if="form.hasError('phone')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('phone') }}
            </p>
          </div>

          <!-- Address -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Address
            </label>
            <textarea
              v-model="form.address"
              rows="2"
              :disabled="form.processing"
              :class="inputClasses('address')"
            ></textarea>
            <p v-if="form.hasError('address')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('address') }}
            </p>
          </div>

          <!-- Current Balance -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Current Balance
            </label>
            <input
              v-model.number="form.current_balance"
              type="number"
              min="0"
              :disabled="form.processing"
              :class="inputClasses('current_balance')"
            />
            <p
              v-if="form.hasError('current_balance')"
              class="mt-1 text-xs text-red-600 dark:text-red-400"
            >
              {{ form.getError('current_balance') }}
            </p>
          </div>

          <!-- Status -->
          <div v-if="isEdit" class="flex items-center gap-2">
            <input type="checkbox" v-model="form.is_active" :disabled="form.processing" />
            <label class="text-sm">Active</label>
          </div>

          <!-- Actions -->
          <div
            class="flex flex-col-reverse sm:flex-row sm:justify-between pt-5 border-t border-gray-200 dark:border-gray-700 mt-6 gap-3"
          >
            <button
              type="button"
              @click="$emit('close')"
              :disabled="form.processing"
              class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              :disabled="form.processing"
              class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              <svg v-if="form.processing" class="w-4 h-4 mr-2 animate-spin" viewBox="0 0 24 24">
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                  fill="none"
                />
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              {{ getButtonText() }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch, computed } from 'vue'
import Form from '@/utils/form'
import { useToast } from '@/composables/useToast'
import { CustomerService } from '@/services/CustomerService'
import type { Customer } from '@/types/api'

const toast = useToast()

interface Props {
  customer?: Customer | null
  isEdit?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
  save: [data: Customer]
}>()

const form = reactive(
  new Form(
    {
      name: '',
      phone: '',
      address: '',
      current_balance: 0,
      is_active: true,
    },
    {
      resetOnSuccess: false,
      onSuccess: handleFormSuccess,
      onFail: handleFormError,
    },
  ),
)

const isEdit = computed(() => props.isEdit || !!props.customer)

const inputClasses = (fieldName: string) => [
  'w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
  form.hasError(fieldName)
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10 dark:border-red-600'
    : 'border-gray-300 focus:border-blue-300 focus:ring-blue-500/10 dark:border-gray-600',
]

const getButtonText = (): string => {
  if (form.processing) return isEdit.value ? 'Updating...' : 'Creating...'
  return isEdit.value ? 'Update Customer' : 'Create Customer'
}

// Populate on edit
watch(
  () => props.customer,
  (customer) => {
    if (customer) {
      form.populate({
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        current_balance: customer.current_balance || 0,
        is_active: customer.is_active ?? true,
      })
    } else {
      form.reset()
    }
  },
  { immediate: true },
)

const handleSubmit = async () => {
  try {
    form.errors.clear()
    form.processing = true

    const payload = {
      name: form.name,
      phone: form.phone,
      address: form.address,
      current_balance: form.current_balance,
      is_active: form.is_active,
    }

    let result: Customer

    if (isEdit.value && props.customer) {
      result = await CustomerService.update(props.customer.id, payload)
    } else {
      result = await CustomerService.create(payload)
    }

    handleFormSuccess(result)
  } catch (error: any) {
    if (error.response?.data) {
      const errors = error.response.data

      if (Array.isArray(errors)) {
        toast.error(errors.join(', '))
        return
      }

      form.errors.record(errors)

      if (errors.non_field_errors) {
        toast.error(
          Array.isArray(errors.non_field_errors)
            ? errors.non_field_errors.join(', ')
            : errors.non_field_errors,
        )
      }
    }
  } finally {
    form.processing = false
  }
}

function handleFormSuccess(data: Customer) {
  emit('save', data)
  emit('close')
}

function handleFormError() {
  toast.error('Failed to save Customer. Please try again.')
}
</script>

<style>
@media (min-width: 1024px) {
  #container {
    position: relative;
    right: -112px;
  }
}
</style>

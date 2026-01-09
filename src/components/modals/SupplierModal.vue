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
        class="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[95vh] overflow-y-auto"
      >
        <!-- Header -->
        <div
          class="sticky top-0 z-10 bg-white dark:bg-gray-800 px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-200 dark:border-gray-700 rounded-t-lg"
        >
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
              {{ isEdit ? 'Edit Supplier' : 'Create Supplier' }}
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
          <!-- Supplier Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Supplier Name *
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

          <!-- Contact -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Contact *
            </label>
            <input
              v-model="form.contact"
              type="text"
              :disabled="form.processing"
              :class="inputClasses('contact')"
            />
            <p v-if="form.hasError('contact')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('contact') }}
            </p>
          </div>

          <!-- Address -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Address *
            </label>
            <textarea
              v-model="form.address"
              :disabled="form.processing"
              :class="inputClasses('address')"
              rows="2"
            ></textarea>
            <p v-if="form.hasError('address')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('address') }}
            </p>
          </div>

          <!-- Historical Purchases -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Historical Purchases *
            </label>
            <input
              v-model.number="form.historicalPurchases"
              type="number"
              min="0"
              :disabled="form.processing"
              :class="inputClasses('historicalPurchases')"
            />
            <p v-if="form.hasError('historicalPurchases')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('historicalPurchases') }}
            </p>
          </div>

         
          <!-- Actions -->
          <div class="flex flex-col-reverse sm:flex-row sm:justify-between pt-5 border-t border-gray-200 dark:border-gray-700 mt-6 gap-3">
            <div class="flex gap-2 sm:gap-3">
              <button
                type="button"
                @click="$emit('close')"
                :disabled="form.processing"
                class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Cancel
              </button>
            </div>

            <div class="flex">
              <button
                type="submit"
                :disabled="form.processing"
                class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                <svg v-if="form.processing" class="w-4 h-4 mr-2 animate-spin" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                {{ getButtonText() }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch, computed } from 'vue'
import type { Supplier } from '@/types/api'
import Form from '@/utils/form'
import { useToast } from '@/composables/useToast'
import { SupplierService } from '@/services/SupplierManagmentService'

const toast = useToast()

interface Props {
  supplier?: Supplier | null
  isEdit?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
  save: [data: Supplier]
}>()

const form = reactive(
  new Form(
    {
      name: '',
      contact: '',
      address: '',
      historicalPurchases: 0,
      status: true,
    },
    {
      resetOnSuccess: false,
      onSuccess: handleFormSuccess,
      onFail: handleFormError,
    }
  )
)

const isEdit = computed(() => props.isEdit || !!props.supplier)

const inputClasses = (fieldName: string) => [
  'w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
  form.hasError(fieldName)
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10 dark:border-red-600'
    : 'border-gray-300 focus:border-blue-300 focus:ring-blue-500/10 dark:border-gray-600',
]

const getButtonText = (): string => {
  if (form.processing) return isEdit.value ? 'Updating...' : 'Creating...'
  return isEdit.value ? 'Update Supplier' : 'Create Supplier'
}

// Watch for edit / populate form
watch(
  () => props.supplier,
  (supplier) => {
    if (supplier) {
      form.populate({
        name: supplier.name,
        contact: supplier.contact,
        address: supplier.address,
        historicalPurchases: supplier.historicalPurchases,
        status: supplier.is_active !== undefined ? supplier.is_active : true,
      })
    } else {
      form.reset()
    }
  },
  { immediate: true }
)

const handleSubmit = async (): Promise<void> => {
  try {
    form.errors.clear()
    form.processing = true

    const payload = {
      name: form.name,
      contact: form.contact,
      address: form.address,
      historicalPurchases: form.historicalPurchases,
      is_active: form.status,
    }

    let result: Supplier

    if (isEdit.value && props.supplier) {
      result = await SupplierService.update(props.supplier.id, payload)
    } else {
      result = await SupplierService.create(payload)
    }

    handleFormSuccess(result)
  } catch (error: any) {
    if (error.response?.data) {
      form.errors.record(error.response.data)
    }
    handleFormError(error)
  } finally {
    form.processing = false
  }
}

function handleFormSuccess(data: Supplier) {
  emit('save', data)
  emit('close')
}

function handleFormError(error: any) {
  toast.error('Failed to save Supplier. Please try again.')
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

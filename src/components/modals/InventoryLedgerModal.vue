<template>
  <div class="fixed inset-0 z-50 overflow-y-auto">
    <!-- Backdrop -->
    <div
      class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity"
      @click="$emit('close')"
    ></div>

    <!-- Modal container -->
    <div class="flex min-h-full items-center justify-center p-4 sm:p-6" id="container">
      <div class="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <!-- Header -->
        <div class="sticky top-0 z-10 bg-white dark:bg-gray-800 px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-200 dark:border-gray-700 rounded-t-lg">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
              {{ isEdit ? 'Edit Inventory' : 'Add New Inventory' }}
            </h3>
            <button
              @click="$emit('close')"
              class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              :disabled="form.processing"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="p-4 sm:p-6 space-y-6">
          <!-- Inventory Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Inventory Name *
            </label>
            <input 
              type="text" 
              v-model="form.inventory_name" 
              :disabled="form.processing" 
              :class="inputClasses('inventory_name')" 
              placeholder="Enter inventory name"
            />
            <p v-if="form.hasError('inventory_name')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('inventory_name') }}
            </p>
          </div>

          <!-- Description -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea 
              v-model="form.description" 
              :disabled="form.processing" 
              :class="inputClasses('description')" 
              rows="3" 
              placeholder="Enter description"
            ></textarea>
            <p v-if="form.hasError('description')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('description') }}
            </p>
          </div>

          <!-- Location -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Location *
            </label>
            <input 
              type="text" 
              v-model="form.location" 
              :disabled="form.processing" 
              :class="inputClasses('location')" 
              placeholder="Enter location"
            />
            <p v-if="form.hasError('location')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('location') }}
            </p>
          </div>

          <!-- Actions -->
          <div class="flex flex-col-reverse sm:flex-row sm:justify-between pt-5 border-t border-gray-200 dark:border-gray-700 mt-6 gap-3">
            <div class="flex gap-2 sm:gap-3">
              <button type="button" @click="$emit('close')" :disabled="form.processing" class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                Cancel
              </button>
            </div>
            <div class="flex">
              <button type="submit" :disabled="form.processing" class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center">
                {{ form.processing ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update Inventory' : 'Add Inventory') }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, watch } from 'vue'
import Form from '@/utils/form'
import { useToast } from '@/composables/useToast'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'
import type { InventoryLedger } from '@/types/api'

const toast = useToast()

interface Props {
  ledger?: InventoryLedger | null
  isEdit?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
  save: [data: InventoryLedger]
}>()

const form = reactive(
  new Form(
    {
      inventory_name: '',
      description: '',
      location: '',
    },
    { resetOnSuccess: false }
  )
)

const isEdit = computed(() => props.isEdit || !!props.ledger)

const inputClasses = (fieldName: string) => [
  'w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
  form.hasError(fieldName)
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10 dark:border-red-600'
    : 'border-gray-300 focus:border-blue-300 focus:ring-blue-500/10 dark:border-gray-600',
]

watch(
  () => props.ledger,
  (ledger) => {
    if (ledger) {
      form.populate({
        inventory_name: ledger.inventory_name,
        description: ledger.description,
        location: ledger.location,
      })
    } else {
      form.reset()
    }
  },
  { immediate: true }
)

const handleSubmit = async () => {
  try {
    form.errors.clear()
    form.processing = true

    const payload = {
      inventory_name: form.inventory_name,
      description: form.description,
      location: form.location,
    }

    let result: InventoryLedger

    if (isEdit.value && props.ledger) {
      result = await InventoryLedgerService.update(props.ledger.id, payload)
    } else {
      result = await InventoryLedgerService.create(payload)
    }

    emit('save', result)
    emit('close')
  } catch (error: any) {
   if (error.response?.data) {
  const errors = error.response.data

  // 🔥 CASE 1: backend returned array
  if (Array.isArray(errors)) {
    toast.error(errors.join(', '))
    return
  }

  // CASE 2: backend returned object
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
</script>

<style>
@media (min-width: 1024px) {
  #container {
    position: relative;
    right: -112px;
  }
}
</style>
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
        class="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <!-- Header -->
        <div
          class="sticky top-0 z-10 bg-white dark:bg-gray-800 px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-200 dark:border-gray-700 rounded-t-lg">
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
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="p-4 sm:p-6 space-y-5">

          <!-- Inventory Name -->
          <BaseInput
            label="Inventory Name"
            v-model="form.inventory_name"
            placeholder="Enter inventory name"
            required
            :disabled="form.processing"
            :error="form.getError('inventory_name')"
          />

          <!-- Description -->
          <BaseInput
            label="Description"
            type="textarea"
            v-model="form.description"
            placeholder="Enter description"
            :rows="3"
            :disabled="form.processing"
            :error="form.getError('description')"
          />

          <!-- Location -->
          <BaseInput
            label="Location"
            v-model="form.location"
            placeholder="Enter location"
            :disabled="form.processing"
            :error="form.getError('location')"
          />

          <!-- Actions -->
          <div
            class="flex flex-col-reverse sm:flex-row sm:justify-between pt-5 border-t border-gray-200 dark:border-gray-700 mt-6 gap-3">
            <BaseButton
              variant="secondary"
              type="button"
              :disabled="form.processing"
              fullWidth
              @click="$emit('close')"
            >
              Cancel
            </BaseButton>
            <BaseButton
              variant="primary"
              type="submit"
              :loading="form.processing"
              :disabled="form.processing"
              fullWidth
            >
              {{ getButtonText() }}
            </BaseButton>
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
import BaseButton from '../common/BaseButton.vue'
import BaseInput from '../common/BaseInput.vue'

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
      location: ''
    },
    { resetOnSuccess: false }
  )
)

const isEdit = computed(() => props.isEdit || !!props.ledger)

const getButtonText = (): string => {
  if (form.processing) return isEdit.value ? 'Updating...' : 'Creating...'
  return isEdit.value ? 'Update Inventory' : 'Create Inventory'
}

watch(
  () => props.ledger,
  (ledger) => {
    if (ledger) {
      form.populate({
        inventory_name: ledger.inventory_name,
        description: ledger.description,
        location: ledger.location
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
      location: form.location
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
      if (Array.isArray(errors)) {
        toast.error(errors.join(', '))
        return
      }
      form.errors.record(errors)
      if (errors.non_field_errors) {
        toast.error(
          Array.isArray(errors.non_field_errors)
            ? errors.non_field_errors.join(', ')
            : errors.non_field_errors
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

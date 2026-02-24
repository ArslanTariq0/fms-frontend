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
              {{ isEdit ? 'Edit Supplier' : 'Create Supplier' }}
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

          <!-- Supplier Name -->
          <BaseInput
            label="Supplier Name"
            v-model="form.name"
            placeholder="Enter supplier name"
            required
            :disabled="form.processing"
            :error="form.getError('name')"
          />

          <!-- Phone -->
          <BaseInput
            label="Phone"
            v-model="form.phone"
            placeholder="Enter phone number"
            :disabled="form.processing"
            :error="form.getError('phone')"
          />

          <!-- Email -->
          <BaseInput
            label="Email"
            type="email"
            v-model="form.email"
            placeholder="Enter email address"
            :disabled="form.processing"
            :error="form.getError('email')"
          />

          <!-- Address -->
          <BaseInput
            label="Address"
            type="textarea"
            v-model="form.address"
            placeholder="Enter address"
            :rows="2"
            :disabled="form.processing"
            :error="form.getError('address')"
          />

          <!-- Status -->
          <div v-if="isEdit" class="flex items-center gap-2">
            <input type="checkbox" v-model="form.is_active" :disabled="form.processing" />
            <label class="text-sm text-gray-700 dark:text-gray-300">Active</label>
          </div>

          <!-- Actions -->
          <div
            class="flex flex-col-reverse sm:flex-row sm:justify-between pt-5 border-t border-gray-200 dark:border-gray-700 mt-6 gap-3"
          >
            <BaseButton
              variant="secondary"
              type="button"
              :disabled="form.processing"
              @click="$emit('close')"
            >
              Cancel
            </BaseButton>
            <BaseButton
              type="submit"
              variant="primary"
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
import { reactive, watch, computed } from 'vue'
import type { Supplier } from '@/types/api'
import Form from '@/utils/form'
import { useToast } from '@/composables/useToast'
import { SupplierService } from '@/services/SupplierManagmentService'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'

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
      phone: '',
      email: '',
      address: '',
      is_active: true
    },
    {
      resetOnSuccess: false,
      onSuccess: handleFormSuccess,
      onFail: handleFormError
    }
  )
)

const isEdit = computed(() => props.isEdit || !!props.supplier)

const getButtonText = (): string => {
  if (form.processing) return isEdit.value ? 'Updating...' : 'Creating...'
  return isEdit.value ? 'Update Supplier' : 'Create Supplier'
}

watch(
  () => props.supplier,
  (supplier) => {
    if (supplier) {
      form.populate({
        name: supplier.name,
        phone: supplier.phone,
        email: supplier.email,
        address: supplier.address,
        is_active: supplier.is_active ?? true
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
      phone: form.phone,
      email: form.email,
      address: form.address,
      is_active: form.is_active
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

function handleFormSuccess(data: Supplier) {
  emit('save', data)
  emit('close')
}

function handleFormError(_error: any) {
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

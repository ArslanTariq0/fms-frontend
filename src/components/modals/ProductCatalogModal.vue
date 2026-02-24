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
              {{ isEdit ? 'Edit Product' : 'Create Product' }}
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

        <!-- Non-field error banner -->
        <div
          v-if="form.errors.any() && !form.errors.has('product_name') && !form.errors.has('product_category') && !form.errors.has('unit_of_measure')"
          class="mx-6 mt-4 p-3 text-sm text-red-700 bg-red-100 border border-red-300 rounded-lg dark:bg-red-900/20 dark:border-red-800 dark:text-red-300"
        >
          {{ form.getError('non_field_errors') || 'Please correct the errors below.' }}
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="p-4 sm:p-6 space-y-5">

          <!-- Product Name -->
          <BaseInput
            label="Product Name"
            v-model="form.product_name"
            placeholder="Enter product name"
            required
            :disabled="form.processing"
            :error="form.getError('product_name')"
          />

          <!-- Category -->
          <BaseSelect
            label="Category"
            v-model="form.product_category"
            :options="categoryOptions"
            placeholder="Select Category"
            required
            :error="form.getError('product_category')"
          />

          <!-- Unit -->
          <BaseSelect
            label="Unit"
            v-model="form.unit_of_measure"
            :options="unitOptions"
            placeholder="Select unit"
            required
            :error="form.getError('unit_of_measure')"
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
import { reactive, watch, computed, onMounted } from 'vue'
import type { ProductCatalog } from '@/types/api'
import Form from '@/utils/form'
import api from '@/api'
import { useToast } from '@/composables/useToast'
import { ProductCatalogService } from '@/services/ProductCatalogService'
import BaseButton from '../common/BaseButton.vue'
import BaseInput from '../common/BaseInput.vue'
import BaseSelect from '../common/BaseSelect.vue'

const toast = useToast()

interface Props {
  productCatalog?: ProductCatalog | null
  isEdit?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
  save: [data: ProductCatalog]
}>()

// ── Static option lists ──────────────────────────────────────────────────────
const categoryOptions = [
  { value: 'fertilizer', label: 'Fertilizer' },
  { value: 'medicine', label: 'Medicine' },
  { value: 'seeds', label: 'Seeds' }
]

const unitOptions = [
  { value: 'gram', label: 'Gram' },
  { value: 'kg', label: 'Kg' },
  { value: 'halfkg', label: 'Half Kg' },
  { value: 'packet', label: 'Packet' },
  { value: '40kg', label: '40 Kg' },
  { value: 'liter', label: 'Liter' },
  { value: 'bag', label: 'Bag' },
  { value: 'bottle', label: 'Bottle' },
  { value: 'kan', label: 'Kan' }
]

// ── Form ─────────────────────────────────────────────────────────────────────
const form = reactive(
  new Form(
    {
      product_name: '',
      product_category: '',
      unit_of_measure: '',
      is_active: true,
      quantity: 0
    },
    {
      resetOnSuccess: false,
      http: api,
      onSuccess: handleFormSuccess,
      onFail: handleFormError
    }
  )
)

const isEdit = computed(() => props.isEdit || !!props.productCatalog)

const getButtonText = (): string => {
  if (form.processing) return isEdit.value ? 'Updating...' : 'Creating...'
  return isEdit.value ? 'Update Product' : 'Create Product'
}

// ── Populate on edit ─────────────────────────────────────────────────────────
watch(
  () => props.productCatalog,
  (productCatalog) => {
    if (productCatalog) {
      form.populate({
        product_name: productCatalog.product_name || '',
        product_category: productCatalog.product_category || '',
        unit_of_measure: productCatalog.unit_of_measure || '',
        is_active: productCatalog.is_active ?? true,
        quantity: 0
      })
    } else {
      form.reset()
      form.product_name = ''
      form.product_category = ''
      form.unit_of_measure = ''
      form.is_active = true
      form.quantity = 0
    }
  },
  { immediate: true }
)

// ── Submit ───────────────────────────────────────────────────────────────────
const handleSubmit = async (): Promise<void> => {
  try {
    form.errors.clear()
    form.processing = true

    const payload: any = {
      product_name: form.product_name.trim(),
      product_category: form.product_category === '' ? null : form.product_category,
      unit_of_measure: form.unit_of_measure === '' ? null : form.unit_of_measure,
      is_active: form.is_active
    }

    if (!isEdit.value) {
      payload.quantity = form.quantity
    }

    let result: ProductCatalog

    if (isEdit.value && props.productCatalog) {
      result = await ProductCatalogService.update(props.productCatalog.id, payload)
    } else {
      result = await ProductCatalogService.create(payload)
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

function handleFormSuccess(data: ProductCatalog) {
  emit('save', data)
  emit('close')
}

function handleFormError(_error: any) {
  toast.error('Failed to save Product. Please try again.')
}

onMounted(() => {
})
</script>

<style>
@media (min-width: 1024px) {
  #container {
    position: relative;
    right: -112px;
  }
}
</style>

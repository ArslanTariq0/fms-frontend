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
        <div
          v-if="
            form.errors.any() &&
            !form.errors.has('product_name') &&
            !form.errors.has('description') &&
            !form.errors.has('type')
          "
          class="mx-6 mt-4 p-3 text-sm text-red-700 bg-red-100 border border-red-300 rounded-lg dark:bg-red-900/20 dark:border-red-800 dark:text-red-300"
        >
          {{ form.getError('non_field_errors') || 'Please correct the errors below.' }}
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="p-4 sm:p-6 space-y-6">
          <!-- Product name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Product name *
            </label>
            <input
              v-model="form.product_name"
              type="text"
              :disabled="form.processing"
              :class="inputClasses('product_name')"
            />
            <p
              v-if="form.hasError('product_name')"
              class="mt-1 text-xs text-red-600 dark:text-red-400"
            >
              {{ form.getError('product_name') }}
            </p>
          </div>

          <!-- Category -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Category *
            </label>
            <select
              v-model="form.product_category"
              :disabled="form.processing"
              :class="inputClasses('product_category')"
            >
              <option value="">Select Category</option>
              <option value="fertilizer">Fertilizer</option>
              <option value="medicine">Medicine</option>
              <option value="seeds">Seeds</option>
            </select>
            <p
              v-if="form.hasError('product_category')"
              class="mt-1 text-xs text-red-600 dark:text-red-400"
            >
              {{ form.getError('product_category') }}
            </p>
          </div>

          <!-- Unit -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Unit *
            </label>
            <input
              v-model="form.unit_of_measure"
              type="text"
              placeholder="kg, litre, packet"
              :disabled="form.processing"
              :class="inputClasses('unit_of_measure')"
            />
            <p
              v-if="form.hasError('unit_of_measure')"
              class="mt-1 text-xs text-red-600 dark:text-red-400"
            >
              {{ form.getError('unit_of_measure') }}
            </p>
          </div>

          <!-- Price -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Price *
            </label>
            <input
              v-model="form.product_price"
              type="number"
              :disabled="form.processing"
              :class="inputClasses('product_price')"
            />
            <p
              v-if="form.hasError('product_price')"
              class="mt-1 text-xs text-red-600 dark:text-red-400"
            >
              {{ form.getError('product_price') }}
            </p>
          </div>
          <!-- QUANTITY  -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Initial Quantity *
            </label>
            <input
              v-model.number="form.quantity"
              type="number"
              min="0"
              step="1"
              :disabled="form.processing"
              :class="inputClasses('quantity')"
              placeholder="Enter initial stock quantity"
            />
            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Initial stock quantity when creating product
            </p>
            <p v-if="form.hasError('quantity')" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ form.getError('quantity') }}
            </p>
          </div>
          <!-- Status -->
          <div class="flex items-center gap-2">
            <input type="checkbox" v-model="form.is_active" :disabled="form.processing" />
            <label class="text-sm">Active</label>
          </div>
          <!-- Actions -->

          <div
            class="flex flex-col-reverse sm:flex-row sm:justify-between pt-5 border-t border-gray-200 dark:border-gray-700 mt-6 gap-3"
          >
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
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted, computed } from 'vue'
import type { ProductCatalog } from '@/types/api'
import Form from '@/utils/form'
import api from '@/api'
import { useToast } from '@/composables/useToast'

import { ProductCatalogService } from '@/services/ProductCatalogService'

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

const form = reactive(
  new Form(
    {
      product_name: '', // Product product_name
      product_category: '', // Category
      unit_of_measure: '', // Unit
      product_price: 0, // Price
      is_active: true, // Active by default
      quantity: 0, // Initial Quantity
    },
    {
      resetOnSuccess: false,
      http: api,
      onSuccess: handleFormSuccess,
      onFail: handleFormError,
    },
  ),
)

const isEdit = computed(() => props.isEdit || !!props.productCatalog)

const inputClasses = (fieldName: string) => [
  'w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors',
  form.hasError(fieldName)
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10 dark:border-red-600'
    : 'border-gray-300 focus:border-blue-300 focus:ring-blue-500/10 dark:border-gray-600',
]

const getButtonText = (): string => {
  if (form.processing) return isEdit.value ? 'Updating...' : 'Creating...'
  return isEdit.value ? 'Update Product' : 'Create Product'
}

// Watch for edit / populate form
watch(
  () => props.productCatalog,
  (productCatalog) => {
    if (productCatalog) {
      form.populate({
        product_name: productCatalog.product_name || '',
        product_category: productCatalog.product_category || '',
        unit_of_measure: productCatalog.unit_of_measure || '',
        product_price: productCatalog.product_price || 0,
        is_active: productCatalog.is_active ?? true,
        quantity: 0, // Quantity is not populated on edit
      })
    } else {
      form.reset()
      form.product_name = ''
      form.product_category = ''
      form.unit_of_measure = ''
      form.product_price = 0
      form.is_active = true
      form.quantity = 0
    }
  },
  { immediate: true },
)

const handleSubmit = async (): Promise<void> => {
  try {
    form.errors.clear()
    form.processing = true

   const payload: any = {
  product_name: form.product_name,
  product_category: form.product_category,
  unit_of_measure: form.unit_of_measure,
  product_price: form.product_price,
  is_active: form.is_active,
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

function handleFormSuccess(data: ProductCatalog) {
  emit('save', data)
  emit('close')
}

function handleFormError(error: any) {
  const errorMessage = 'Failed to save ProductCatalog. Please try again.'
  toast.error(errorMessage)
}

onMounted(() => {})
</script>
<style>
@media (min-width: 1024px) {
  #container {
    position: relative;
    right: -112px;
  }
}
.relative {
  position: relative;
}
input[type='time']::-webkit-calendar-picker-indicator {
  opacity: 1 !important;
  display: block !important;
  cursor: pointer;
}
</style>

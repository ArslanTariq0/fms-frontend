<template>
  <AppModal
    :title="isEdit ? 'Edit Product' : 'Create Product'"
    :show="show"
    :disabled="processing"
    offset-right
    @close="close()"
  >
    <form @submit.prevent="save" class="space-y-5">
      <BaseInput label="Product Name" v-model="form.product_name" placeholder="Enter product name"
                 required :disabled="processing" :error="form.getError('product_name')" />
      <BaseInput label="SKU" v-model="form.sku" placeholder="e.g. PRD-001"
                 :disabled="processing" :error="form.getError('sku')" />
      <BaseSelect label="Category" v-model="form.product_category" :options="CATEGORY_OPTIONS"
                  placeholder="Select Category" required
                  :error="form.getError('product_category')" />
      <BaseSelect label="Unit" v-model="form.unit_of_measure" :options="UNIT_OPTIONS"
                  placeholder="Select unit" required :error="form.getError('unit_of_measure')" />
      <div v-if="isEdit" class="flex items-center gap-2">
        <input id="prod-active" type="checkbox" v-model="form.is_active" :disabled="processing" />
        <label for="prod-active" class="text-sm text-gray-700 dark:text-gray-300 cursor-pointer">Active</label>
      </div>
    </form>

    <template #footer>
      <div class="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
        <BaseButton variant="secondary" :disabled="processing" fullWidth @click="close()">Cancel
        </BaseButton>
        <BaseButton variant="primary" :loading="processing" :disabled="processing" fullWidth
                    @click="save">
          {{ processing ? (isEdit ? 'Updating…' : 'Creating…') : (isEdit ? 'Update Product' : 'Create Product')
          }}
        </BaseButton>
      </div>
    </template>
  </AppModal>
</template>

<script setup lang="ts">
import { reactive, watch, computed, onMounted } from 'vue'
import type { ProductCatalog } from '@/types/api'
import Form from '@/utils/form'
import { ProductCatalogService } from '@/services/ProductCatalogService'
import { useModalForm } from '@/composables/useModalForm'
import AppModal from '@/components/common/AppModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'

// ── Constants (no need to recreate these on every render) ──────────────────
const CATEGORY_OPTIONS = [
  { value: 'fertilizer', label: 'Fertilizer' },
  { value: 'medicine', label: 'Medicine' },
  { value: 'seeds', label: 'Seeds' }
]
const UNIT_OPTIONS = [
  { value: 'gram', label: 'Gram' },
  { value: 'kg', label: 'Kg' },
  { value: 'half_kg', label: 'Half Kg' },
  { value: 'packet', label: 'Packet' },
  { value: '40kg', label: '40 Kg' },
  { value: 'liter', label: 'Liter' },
  { value: 'bag', label: 'Bag' },
  { value: 'bottle', label: 'Bottle' },
  { value: 'can_10lt', label: 'Can 10Lt' },
  { value: 'can_20lt', label: 'Can 20Lt' },
  { value: 'can_4lt', label: 'Can 4Lt' },
  { value: 'can_3lt', label: 'Can 3Lt' },
  { value: 'can_2lt', label: 'Can 2Lt' },
  { value: 'can_1lt', label: 'Can 1Lt' },
  { value: 'can', label: 'Can' },
]

const props = defineProps<{ productCatalog?: ProductCatalog | null; isEdit?: boolean }>()
const emit = defineEmits<{ close: []; save: [data: ProductCatalog] }>()

const { processing, show, openModal, close, submit } = useModalForm(emit)
const isEdit = computed(() => props.isEdit || !!props.productCatalog)

const form = reactive(new Form(
  { product_name: '', sku: '', product_category: '', unit_of_measure: '', is_active: true, quantity: 0 },
  { resetOnSuccess: false }
))

watch(() => props.productCatalog, (p) => p
    ? form.populate({
      product_name: p.product_name ?? '',
      sku: p.sku ?? '',
      product_category: p.product_category ?? '',
      unit_of_measure: p.unit_of_measure ?? '',
      is_active: p.is_active ?? true,
      quantity: 0
    })
    : form.reset(),
  { immediate: true }
)

const save = () => submit(async () => {
  const payload: any = {
    product_name: form.product_name.trim(),
    sku: form.sku.trim() || null,
    product_category: form.product_category || null,
    unit_of_measure: form.unit_of_measure || null,
    is_active: form.is_active
  }
  if (!isEdit.value) payload.quantity = form.quantity

  const result = isEdit.value && props.productCatalog
    ? await ProductCatalogService.update(props.productCatalog.id, payload)
    : await ProductCatalogService.create(payload)
  emit('save', result)
  close()
}, form, 'Product')

onMounted(openModal)
</script>

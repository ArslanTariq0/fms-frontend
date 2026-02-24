<template>
  <AppModal
    :title="isEdit ? 'Edit Supplier' : 'Create Supplier'"
    :show="show"
    :disabled="processing"
    offset-right
    @close="close()"
  >
    <form @submit.prevent="save" class="space-y-5">
      <BaseInput label="Supplier Name" v-model="form.name"    placeholder="Enter supplier name"  required :disabled="processing" :error="form.getError('name')" />
      <BaseInput label="Phone"         v-model="form.phone"   placeholder="Enter phone number"   :disabled="processing" :error="form.getError('phone')" />
      <BaseInput label="Email" type="email" v-model="form.email" placeholder="Enter email address" :disabled="processing" :error="form.getError('email')" />
      <BaseInput label="Address" type="textarea" v-model="form.address" placeholder="Enter address" :rows="2" :disabled="processing" :error="form.getError('address')" />
      <div v-if="isEdit" class="flex items-center gap-2">
        <input id="sup-active" type="checkbox" v-model="form.is_active" :disabled="processing" />
        <label for="sup-active" class="text-sm text-gray-700 dark:text-gray-300 cursor-pointer">Active</label>
      </div>
    </form>

    <template #footer>
      <div class="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
        <BaseButton variant="secondary" :disabled="processing" @click="close()">Cancel</BaseButton>
        <BaseButton variant="primary" :loading="processing" :disabled="processing" fullWidth @click="save">
          {{ processing ? (isEdit ? 'Updating…' : 'Creating…') : (isEdit ? 'Update Supplier' : 'Create Supplier') }}
        </BaseButton>
      </div>
    </template>
  </AppModal>
</template>

<script setup lang="ts">
import { reactive, watch, computed, onMounted } from 'vue'
import type { Supplier } from '@/types/api'
import Form from '@/utils/form'
import { SupplierService } from '@/services/SupplierManagmentService'
import { useModalForm } from '@/composables/useModalForm.ts'
import AppModal   from '@/components/common/AppModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput  from '@/components/common/BaseInput.vue'

const props = defineProps<{ supplier?: Supplier | null; isEdit?: boolean }>()
const emit  = defineEmits<{ close: []; save: [data: Supplier] }>()

const { processing, show, openModal, close, submit } = useModalForm(emit)
const isEdit = computed(() => props.isEdit || !!props.supplier)

const form = reactive(new Form({ name: '', phone: '', email: '', address: '', is_active: true }, { resetOnSuccess: false }))

watch(() => props.supplier, (s) => s
    ? form.populate({ name: s.name, phone: s.phone, email: s.email, address: s.address, is_active: s.is_active ?? true })
    : form.reset(),
  { immediate: true },
)

const save = () => submit(async () => {
  const payload = { name: form.name, phone: form.phone, email: form.email, address: form.address, is_active: form.is_active }
  const result  = isEdit.value && props.supplier
    ? await SupplierService.update(props.supplier.id, payload)
    : await SupplierService.create(payload)
  emit('save', result)
  close()
}, form, 'Supplier')

onMounted(openModal)
</script>

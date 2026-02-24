<template>
  <AppModal
    :title="isEdit ? 'Edit Customer' : 'Create Customer'"
    :show="show"
    :disabled="processing"
    offset-right
    @close="close()"
  >
    <form @submit.prevent="save" class="space-y-5">
      <BaseInput label="Customer Name" v-model="form.name"    placeholder="Enter customer name" required :disabled="processing" :error="form.getError('name')" />
      <BaseInput label="Phone"         v-model="form.phone"   placeholder="Enter phone number"  :disabled="processing" :error="form.getError('phone')" />
      <BaseInput label="Address" type="textarea" v-model="form.address" placeholder="Enter address" :rows="2" :disabled="processing" :error="form.getError('address')" />
      <div v-if="isEdit" class="flex items-center gap-2">
        <input id="cust-active" type="checkbox" v-model="form.is_active" :disabled="processing" />
        <label for="cust-active" class="text-sm text-gray-700 dark:text-gray-300 cursor-pointer">Active</label>
      </div>
    </form>

    <template #footer>
      <div class="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
        <BaseButton variant="secondary" :disabled="processing" @click="close()">Cancel</BaseButton>
        <BaseButton variant="primary" :loading="processing" :disabled="processing" fullWidth @click="save">
          {{ processing ? (isEdit ? 'Updating…' : 'Creating…') : (isEdit ? 'Update Customer' : 'Create Customer') }}
        </BaseButton>
      </div>
    </template>
  </AppModal>
</template>

<script setup lang="ts">
import { reactive, watch, computed, onMounted } from 'vue'
import type { Customer } from '@/types/api'
import Form from '@/utils/form'
import { CustomerService } from '@/services/CustomerService'
import { useModalForm } from '@/composables/useModalForm.ts'
import AppModal   from '@/components/common/AppModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput  from '@/components/common/BaseInput.vue'

const props = defineProps<{ customer?: Customer | null; isEdit?: boolean }>()
const emit  = defineEmits<{ close: []; save: [data: Customer] }>()

const { processing, show, openModal, close, submit } = useModalForm(emit)
const isEdit = computed(() => props.isEdit || !!props.customer)

const form = reactive(new Form({ name: '', phone: '', address: '', is_active: true }, { resetOnSuccess: false }))

watch(() => props.customer, (c) => c ? form.populate({ name: c.name, phone: c.phone, address: c.address, is_active: c.is_active ?? true }) : form.reset(), { immediate: true })

const save = () => submit(async () => {
  const payload = { name: form.name, phone: form.phone, address: form.address, is_active: form.is_active }
  const result  = isEdit.value && props.customer
    ? await CustomerService.update(props.customer.id, payload)
    : await CustomerService.create(payload)
  emit('save', result)
  close()
}, form, 'Customer')

onMounted(openModal)
</script>

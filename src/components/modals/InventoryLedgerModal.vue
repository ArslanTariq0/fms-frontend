<template>
  <AppModal
    :title="isEdit ? 'Edit Inventory' : 'Add New Inventory'"
    :show="show"
    :disabled="processing"
    offset-right
    @close="close()"
  >
    <form @submit.prevent="save" class="space-y-5">
      <BaseInput label="Inventory Name" v-model="form.inventory_name"
                 placeholder="Enter inventory name" required :disabled="processing"
                 :error="form.getError('inventory_name')" />
      <BaseInput label="Description" type="textarea" v-model="form.description"
                 placeholder="Enter description" :rows="3" :disabled="processing"
                 :error="form.getError('description')" />
      <BaseInput label="Location" v-model="form.location" placeholder="Enter location"
                 :disabled="processing" :error="form.getError('location')" />
    </form>

    <template #footer>
      <div class="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
        <BaseButton variant="secondary" :disabled="processing" fullWidth @click="close()">Cancel
        </BaseButton>
        <BaseButton variant="primary" :loading="processing" :disabled="processing" fullWidth
                    @click="save">
          {{ processing ? (isEdit ? 'Updating…' : 'Creating…') : (isEdit ? 'Update Inventory' : 'Create Inventory')
          }}
        </BaseButton>
      </div>
    </template>
  </AppModal>
</template>

<script setup lang="ts">
import { reactive, watch, computed, onMounted } from 'vue'
import type { InventoryLedger } from '@/types/api'
import Form from '@/utils/form'
import { InventoryLedgerService } from '@/services/InventoryLedgerService'
import { useModalForm } from '@/composables/useModalForm'
import AppModal from '@/components/common/AppModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'

const props = defineProps<{ ledger?: InventoryLedger | null; isEdit?: boolean }>()
const emit = defineEmits<{ close: []; save: [data: InventoryLedger] }>()

const { processing, show, openModal, close, submit } = useModalForm(emit)
const isEdit = computed(() => props.isEdit || !!props.ledger)

const form = reactive(new Form({
  inventory_name: '',
  description: '',
  location: ''
}, { resetOnSuccess: false }))

watch(() => props.ledger, (l) => l
    ? form.populate({
      inventory_name: l.inventory_name,
      description: l.description,
      location: l.location
    })
    : form.reset(),
  { immediate: true }
)

const save = () => submit(async () => {
  const payload = {
    inventory_name: form.inventory_name,
    description: form.description,
    location: form.location
  }
  const result = isEdit.value && props.ledger
    ? await InventoryLedgerService.update(props.ledger.id, payload)
    : await InventoryLedgerService.create(payload)
  emit('save', result)
  close()
}, form, 'Inventory')

onMounted(openModal)
</script>

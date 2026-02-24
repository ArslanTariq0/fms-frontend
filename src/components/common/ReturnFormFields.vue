<template>
  <div class="grid grid-cols-2 gap-4">

    <!-- Return Date -->
    <div>
      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        Return Date <span class="text-red-500">*</span>
      </label>
      <BaseDateInput v-model="form.return_date" />
    </div>

    <!-- Note number (debit / credit) -->
    <BaseInput :label="noteLabel" v-model="noteNumber" :placeholder="notePlaceholder" />

    <!-- Reason -->
    <BaseSelect
      label="Reason"
      v-model="form.reason"
      :options="reasonOptions"
      placeholder="Select reason…"
      required
    />

    <!-- Status -->
    <BaseSelect label="Status" v-model="form.status" :options="STATUS_OPTIONS" />

    <!-- Notes -->
    <div class="col-span-2">
      <BaseInput label="Notes" type="textarea" v-model="form.notes"
                 placeholder="Additional notes about this return…" :rows="2" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseDateInput from '@/components/common/BaseDateInput.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'

const STATUS_OPTIONS = [
  { value: 'APPROVED', label: 'Approved' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'REJECTED', label: 'Rejected' }
]

interface BaseForm {
  return_date: string
  reason: string
  notes: string
  status: string

  [key: string]: any   // note_number varies by modal
}

const props = defineProps<{
  form: BaseForm
  reasonOptions: { value: string; label: string }[]
  noteLabel?: string
  notePlaceholder?: string
}>()

const emit = defineEmits<{ 'update:form': [v: BaseForm] }>()

// Two-way binding helpers so the parent's ref stays reactive
const form = computed({
  get: () => props.form,
  set: (v) => emit('update:form', v)
})

const noteNumber = computed({
  get: () => props.form.note_number ?? '',
  set: (v) => emit('update:form', { ...props.form, note_number: v })
})
</script>

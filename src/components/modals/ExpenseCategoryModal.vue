<template>
  <AppModal
    :title="isEdit ? 'Edit Category' : 'Add Category'"
    :show="show"
    max-width="max-w-lg"
    :disabled="processing"
    @close="close()"
  >
    <form @submit.prevent="save" class="space-y-5">
      <!-- Non-field errors -->
      <div
        v-if="form.errors.has('non_field_errors')"
        class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-sm text-red-800 dark:text-red-200"
      >
        {{ form.errors.first('non_field_errors') }}
      </div>

      <BaseInput
        label="Name"
        v-model="form.name"
        placeholder="e.g. Rent, Utilities"
        required
        :disabled="processing"
        :error="form.getError('name')"
      />

      <BaseInput
        label="Description"
        type="textarea"
        v-model="form.description"
        placeholder="Optional description..."
        :rows="3"
        :disabled="processing"
        :error="form.getError('description')"
      />

      <!-- Is Active toggle -->
      <div class="flex items-center justify-between py-1">
        <div>
          <p class="text-sm font-medium text-gray-700 dark:text-gray-300">Active</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">Inactive categories won't appear in expense forms</p>
        </div>
        <button
          type="button"
          @click="form.is_active = !form.is_active"
          :class="[
            'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none',
            form.is_active ? 'bg-indigo-500' : 'bg-gray-200 dark:bg-gray-600',
          ]"
        >
          <span
            :class="[
              'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition duration-200 ease-in-out',
              form.is_active ? 'translate-x-5' : 'translate-x-0',
            ]"
          />
        </button>
      </div>
    </form>

    <template #footer>
      <div class="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
        <BaseButton variant="secondary" :disabled="processing" @click="close()">Cancel</BaseButton>
        <BaseButton variant="primary" :loading="processing" :disabled="processing" fullWidth @click="save">
          {{ processing ? (isEdit ? 'Updating…' : 'Creating…') : (isEdit ? 'Update Category' : 'Create Category') }}
        </BaseButton>
      </div>
    </template>
  </AppModal>
</template>

<script setup lang="ts">
import { reactive, watch, computed, onMounted } from 'vue'
import type { ExpenseCategory } from '@/types/api'
import Form from '@/utils/form'
import { ExpenseCategoryService } from '@/services/ExpenseService'
import { useModalForm } from '@/composables/useModalForm'
import AppModal from '@/components/common/AppModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'

const props = defineProps<{ category?: ExpenseCategory | null; isEdit?: boolean }>()
const emit = defineEmits<{ close: []; save: [data: ExpenseCategory] }>()

const { processing, show, openModal, close, submit } = useModalForm(emit)
const isEdit = computed(() => props.isEdit || !!props.category)

const form = reactive(
  new Form({ name: '', description: '', is_active: true }, { resetOnSuccess: false }),
)

watch(
  () => props.category,
  (c) =>
    c
      ? form.populate({ name: c.name, description: c.description ?? '', is_active: c.is_active })
      : form.reset(),
  { immediate: true },
)

const save = () =>
  submit(
    async () => {
      const payload: Partial<ExpenseCategory> = {
        name: form.name,
        description: form.description || undefined,
        is_active: form.is_active,
      }
      const result =
        isEdit.value && props.category
          ? await ExpenseCategoryService.update(props.category.id, payload)
          : await ExpenseCategoryService.create(payload)
      emit('save', result)
      close()
    },
    form,
    'Category',
  )

onMounted(openModal)
</script>

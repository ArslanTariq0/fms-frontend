<template>
  <AppModal
    :title="isEdit ? 'Edit Expense' : 'Add Expense'"
    :show="show"
    max-width="max-w-2xl"
    max-height="max-h-[88vh]"
    :disabled="processing"
    no-padding
    @close="close()"
  >
    <!-- Loading -->
    <div v-if="dataLoading" class="flex items-center justify-center p-12">
      <div class="text-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4" />
        <p class="text-gray-600 dark:text-gray-400">Loading data…</p>
      </div>
    </div>

    <form v-else @submit.prevent="save" class="divide-y divide-gray-100 dark:divide-gray-700">

      <!-- Non-field errors -->
      <div
        v-if="form.errors.has('non_field_errors')"
        class="mx-6 mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-sm text-red-800 dark:text-red-200"
      >
        {{ form.errors.first('non_field_errors') }}
      </div>

      <!-- ── SECTION: Expense Details ─────────────────────────────────────────── -->
      <div class="p-6 space-y-4">
        <div class="flex items-center gap-2 mb-1">
          <span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
            Expense Details
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseSelect
            label="Category"
            v-model="form.category"
            :options="categoryOptions"
            placeholder="Select Category"
            required
            :error="form.getError('category')"
            :disabled="processing"
          />
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Expense Date <span class="text-red-500">*</span>
            </label>
            <BaseDateInput
              v-model="form.expense_date"
              :disabled="processing"
              :error="form.getError('expense_date')"
            />
          </div>
        </div>

        <BaseInput
          label="Title"
          v-model="form.title"
          placeholder="e.g. Electricity Bill - March"
          required
          :disabled="processing"
          :error="form.getError('title')"
        />

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseInput
            label="Amount (Rs.)"
            type="number"
            v-model="form.amount"
            placeholder="0.00"
            :min="0"
            step="0.01"
            required
            :disabled="processing"
            :error="form.getError('amount')"
          />
          <BaseSelect
            label="Payment Method"
            v-model="form.payment_method"
            :options="paymentMethodOptions"
            placeholder="Select Method"
            required
            :error="form.getError('payment_method')"
            :disabled="processing"
          />
        </div>

        <BaseInput
          label="Reference / Receipt No."
          v-model="form.reference_number"
          placeholder="e.g. REC-0234"
          :disabled="processing"
          :error="form.getError('reference_number')"
        />

        <BaseInput
          label="Notes"
          type="textarea"
          v-model="form.notes"
          placeholder="Any additional notes..."
          :rows="3"
          :disabled="processing"
          :error="form.getError('notes')"
        />
      </div>

      <!-- ── Footer ─────────────────────────────────────────────────────────── -->
      <div class="px-6 py-4 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
        <div v-if="form.amount" class="text-sm text-gray-600 dark:text-gray-400">
          Total:
          <span class="font-semibold text-gray-900 dark:text-white">
            Rs. {{ parseFloat(form.amount || '0').toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
          </span>
        </div>
        <div v-else />

        <div class="flex gap-3">
          <BaseButton variant="secondary" :disabled="processing" @click="close()">Cancel</BaseButton>
          <BaseButton variant="primary" :loading="processing" :disabled="processing" @click="save">
            {{ processing ? (isEdit ? 'Updating…' : 'Saving…') : (isEdit ? 'Update Expense' : 'Add Expense') }}
          </BaseButton>
        </div>
      </div>
    </form>
  </AppModal>
</template>

<script setup lang="ts">
import { reactive, ref, watch, computed, onMounted } from 'vue'
import type { Expense, ExpenseCategory } from '@/types/api'
import Form from '@/utils/form'
import { ExpenseService, ExpenseCategoryService } from '@/services/ExpenseService'
import { useModalForm } from '@/composables/useModalForm'
import AppModal from '@/components/common/AppModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseDateInput from '@/components/common/BaseDateInput.vue'

const props = defineProps<{ expense?: Expense | null; isEdit?: boolean }>()
const emit = defineEmits<{ close: []; save: [data: Expense] }>()

const { processing, show, openModal, close, submit } = useModalForm(emit)
const isEdit = computed(() => props.isEdit || !!props.expense)

const dataLoading = ref(false)
const categoryOptions = ref<{ value: number; label: string }[]>([])

const paymentMethodOptions = [
  { value: 'CASH', label: 'Cash' },
  { value: 'CHEQUE', label: 'Cheque' },
  { value: 'CARD', label: 'Card' },
  { value: 'ONLINE', label: 'Online' },
  { value: 'OTHER', label: 'Other' },
]

const today = new Date().toISOString().split('T')[0]

const form = reactive(
  new Form(
    {
      category: null as number | null,
      title: '',
      amount: '',
      expense_date: today,
      payment_method: 'CASH',
      reference_number: '',
      notes: '',
    },
    { resetOnSuccess: false },
  ),
)

watch(
  () => props.expense,
  (exp) => {
    if (exp) {
      form.populate({
        category: exp.category,
        title: exp.title,
        amount: exp.amount,
        expense_date: exp.expense_date,
        payment_method: exp.payment_method,
        reference_number: exp.reference_number ?? '',
        notes: exp.notes ?? '',
      })
    } else {
      form.reset()
    }
  },
  { immediate: true },
)

const save = () =>
  submit(
    async () => {
      const payload: Partial<Expense> = {
        category: form.category,
        title: form.title,
        amount: form.amount,
        expense_date: form.expense_date,
        payment_method: form.payment_method,
        reference_number: form.reference_number || undefined,
        notes: form.notes || undefined,
      }
      const result = isEdit.value && props.expense
        ? await ExpenseService.update(props.expense.id, payload)
        : await ExpenseService.create(payload)
      emit('save', result)
      close()
    },
    form,
    'Expense',
  )

onMounted(async () => {
  openModal()
  dataLoading.value = true
  try {
    const res = await ExpenseCategoryService.getAll({ is_active: true, page_size: 100 })
    categoryOptions.value = res.results.map((c: ExpenseCategory) => ({
      value: c.id,
      label: c.name,
    }))
  } finally {
    dataLoading.value = false
  }
})
</script>

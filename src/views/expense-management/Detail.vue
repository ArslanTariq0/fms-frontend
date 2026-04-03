<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="pageTitle" />

    <!-- Loading skeleton -->
    <div v-if="loading" class="space-y-5">
      <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse space-y-4">
        <div class="h-7 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
        <div class="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
        <div class="grid grid-cols-3 gap-4 pt-2">
          <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded" />
          <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded" />
          <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      </div>
    </div>

    <!-- Error state -->
    <div v-else-if="fetchError" class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl p-6 text-center">
      <p class="text-red-700 dark:text-red-300 font-medium">{{ fetchError }}</p>
      <button @click="load" class="mt-3 text-sm text-red-600 hover:underline">Try again</button>
    </div>

    <template v-else-if="expense">
      <div class="space-y-5">

        <!-- ── Header Card ────────────────────────────────────────────────── -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">

            <!-- Title + meta -->
            <div class="flex-1 min-w-0">
              <h1 class="text-xl font-bold text-gray-900 dark:text-white truncate">{{ expense.title }}</h1>
              <div class="flex flex-wrap items-center gap-2 mt-2">
                <!-- Category -->
                <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300">
                  {{ expense.category_name }}
                </span>
                <!-- Payment Method -->
                <span :class="['inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium', PAYMENT_COLORS[expense.payment_method]]">
                  {{ PAYMENT_LABELS[expense.payment_method] ?? expense.payment_method }}
                </span>
              </div>
            </div>

            <!-- Amount + actions -->
            <div class="flex flex-col sm:items-end gap-3">
              <p class="text-3xl font-bold text-gray-900 dark:text-white">
                Rs. {{ parseFloat(expense.amount).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
              </p>
              <p class="text-sm text-gray-500 dark:text-gray-400">{{ formatDate(expense.expense_date) }}</p>
              <div class="flex gap-2">
                <BaseButton variant="secondary" @click="openEdit">✏️ Edit</BaseButton>
                <BaseButton variant="danger" :loading="deleteState.loading" @click="initiateDelete">
                  🗑️ Delete
                </BaseButton>
              </div>
            </div>
          </div>
        </div>

        <!-- ── Detail Grid ────────────────────────────────────────────────── -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-4">Details</h2>
          <dl class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
            <div>
              <dt class="text-xs text-gray-500 dark:text-gray-400">Expense Date</dt>
              <dd class="mt-1 text-sm font-medium text-gray-900 dark:text-white">{{ formatDate(expense.expense_date) }}</dd>
            </div>
            <div>
              <dt class="text-xs text-gray-500 dark:text-gray-400">Category</dt>
              <dd class="mt-1 text-sm font-medium text-gray-900 dark:text-white">{{ expense.category_name }}</dd>
            </div>
            <div>
              <dt class="text-xs text-gray-500 dark:text-gray-400">Payment Method</dt>
              <dd class="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                {{ PAYMENT_LABELS[expense.payment_method] ?? expense.payment_method }}
              </dd>
            </div>
            <div v-if="expense.reference_number">
              <dt class="text-xs text-gray-500 dark:text-gray-400">Reference / Receipt No.</dt>
              <dd class="mt-1 text-sm font-medium text-gray-900 dark:text-white">{{ expense.reference_number }}</dd>
            </div>
            <div v-if="expense.category_description">
              <dt class="text-xs text-gray-500 dark:text-gray-400">Category Description</dt>
              <dd class="mt-1 text-sm text-gray-700 dark:text-gray-300">{{ expense.category_description }}</dd>
            </div>
            <div>
              <dt class="text-xs text-gray-500 dark:text-gray-400">Created At</dt>
              <dd class="mt-1 text-sm text-gray-600 dark:text-gray-400">{{ formatDateTime(expense.created_at) }}</dd>
            </div>
            <div>
              <dt class="text-xs text-gray-500 dark:text-gray-400">Last Updated</dt>
              <dd class="mt-1 text-sm text-gray-600 dark:text-gray-400">{{ formatDateTime(expense.updated_at) }}</dd>
            </div>
            <div v-if="expense.notes" class="sm:col-span-2 lg:col-span-3">
              <dt class="text-xs text-gray-500 dark:text-gray-400">Notes</dt>
              <dd class="mt-1 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{{ expense.notes }}</dd>
            </div>
          </dl>
        </div>

        <!-- ── Attachments ────────────────────────────────────────────────── -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              Attachments
              <span v-if="attachments.length" class="ml-1.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 text-xs">
                {{ attachments.length }}
              </span>
            </h2>
            <!-- Upload button -->
            <label
              class="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-700 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Upload Files
              <input
                ref="fileInputRef"
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.gif,.webp"
                class="sr-only"
                @change="handleUpload"
              />
            </label>
          </div>

          <!-- Upload progress -->
          <div v-if="uploadQueue.length" class="mb-4 space-y-2">
            <div
              v-for="item in uploadQueue"
              :key="item.name"
              class="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50"
            >
              <svg
                :class="['w-4 h-4 flex-shrink-0', item.status === 'done' ? 'text-green-500' : item.status === 'error' ? 'text-red-500' : 'animate-spin text-indigo-500']"
                fill="none" viewBox="0 0 24 24"
              >
                <template v-if="item.status === 'done'">
                  <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </template>
                <template v-else-if="item.status === 'error'">
                  <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </template>
                <template v-else>
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </template>
              </svg>
              <span class="text-xs text-gray-600 dark:text-gray-400 flex-1 truncate">{{ item.name }}</span>
              <span class="text-xs" :class="item.status === 'error' ? 'text-red-500' : 'text-gray-400'">
                {{ item.status === 'done' ? 'Done' : item.status === 'error' ? 'Failed' : 'Uploading…' }}
              </span>
            </div>
          </div>

          <!-- Attachment list -->
          <div v-if="attachmentsLoading" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            <div v-for="i in 3" :key="i" class="h-24 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse" />
          </div>

          <div v-else-if="attachments.length" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            <div
              v-for="att in attachments"
              :key="att.id"
              class="group relative border border-gray-200 dark:border-gray-700 rounded-lg p-3 flex flex-col gap-2 hover:border-indigo-300 dark:hover:border-indigo-600 transition-colors"
            >
              <!-- File icon / thumbnail -->
              <div class="flex items-center justify-center h-12">
                <template v-if="isImage(att.file)">
                  <img
                    :src="att.file"
                    :alt="att.label || 'Attachment'"
                    class="h-12 w-full object-cover rounded"
                  />
                </template>
                <template v-else>
                  <svg class="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </template>
              </div>

              <!-- Label + date -->
              <div class="flex-1">
                <p class="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">
                  {{ att.label || getFileName(att.file) }}
                </p>
                <p class="text-xs text-gray-400 mt-0.5">{{ formatDate(att.created_at) }}</p>
              </div>

              <!-- Actions -->
              <div class="flex gap-1">
                <a
                  :href="att.file"
                  target="_blank"
                  class="flex-1 text-center text-xs py-1 rounded bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition-colors"
                >
                  View
                </a>
                <button
                  @click="deleteAttachment(att)"
                  :disabled="deletingAttachmentId === att.id"
                  class="px-2 py-1 text-xs rounded bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-100 disabled:opacity-50 transition-colors"
                >
                  <svg v-if="deletingAttachmentId === att.id" class="animate-spin w-3 h-3" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  <span v-else>✕</span>
                </button>
              </div>
            </div>
          </div>

          <div v-else class="text-center py-8 text-gray-400 dark:text-gray-500">
            <svg class="mx-auto w-10 h-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
            <p class="text-sm">No attachments yet</p>
          </div>
        </div>

        <!-- ── History ────────────────────────────────────────────────── -->
        <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <button
            @click="toggleHistory"
            class="flex items-center justify-between w-full text-left"
          >
            <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              History
            </h2>
            <svg
              :class="['w-4 h-4 text-gray-400 transition-transform duration-200', historyExpanded ? 'rotate-180' : '']"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <div v-if="historyExpanded" class="mt-4">
            <HistoryTimeline :history-items="historyItems" :loading="historyLoading" type="expense" />
          </div>
        </div>

        <!-- ── Back button ──────────────────────────────────────────────── -->
        <div>
          <BaseButton variant="secondary" @click="router.push('/expenses')">
            ← Back to Expenses
          </BaseButton>
        </div>

      </div>
    </template>

    <!-- ── Edit Modal ─────────────────────────────────────────────────────── -->
    <ExpenseModal
      v-if="showEditModal"
      :expense="expense"
      :is-edit="true"
      @close="showEditModal = false"
      @save="handleEditSave"
    />

    <!-- ── Two-step Delete Dialog ──────────────────────────────────────────── -->
    <div v-if="deleteState.step === 'confirm'" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/50" @click="resetDelete" />
      <div class="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 w-full max-w-sm">
        <h3 class="text-base font-semibold text-gray-900 dark:text-white mb-2">Delete Expense</h3>
        <p class="text-sm text-gray-700 dark:text-gray-300 mb-1">
          Are you sure you want to delete
          <strong>{{ deleteState.info?.title }}</strong>
          (Rs. {{ parseFloat(deleteState.info?.amount ?? '0').toLocaleString('en-PK', { minimumFractionDigits: 2 }) }}
          — {{ deleteState.info?.category }})?
        </p>
        <p v-if="deleteState.info?.attachment_count" class="text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-lg px-3 py-2 mt-3 mb-1">
          This will also remove <strong>{{ deleteState.info.attachment_count }} attachment(s)</strong>.
        </p>
        <p class="text-xs text-red-600 dark:text-red-400 mt-2 mb-4">This action cannot be undone.</p>
        <div class="flex gap-3 justify-end">
          <button @click="resetDelete"
            class="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button @click="confirmDelete" :disabled="deleteState.loading"
            class="px-4 py-2 text-sm text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            <svg v-if="deleteState.loading" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Delete Permanently
          </button>
        </div>
      </div>
    </div>

  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import ExpenseModal from '@/components/modals/ExpenseModal.vue'
import HistoryTimeline from '@/components/common/HistoryTimeline.vue'
import { ExpenseHistoryService } from '@/services/ExpenseHistoryService'
import { useToast } from '@/composables/useToast'
import { ExpenseService, ExpenseAttachmentService } from '@/services/ExpenseService'
import type { Expense, ExpenseAttachment } from '@/types/api'
import { formatDate, formatDateTime } from '@/utils/form/util/date'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const expenseId = computed(() => Number(route.params.id))
const pageTitle = computed(() => expense.value?.title ?? 'Expense Detail')

// ── Main data ────────────────────────────────────────────────────────────────
const expense = ref<Expense | null>(null)
const loading = ref(false)
const fetchError = ref<string | null>(null)

const load = async () => {
  loading.value = true
  fetchError.value = null
  try {
    expense.value = await ExpenseService.getById(expenseId.value)
  } catch {
    fetchError.value = 'Failed to load expense. Please try again.'
  } finally {
    loading.value = false
  }
}

// ── Attachments ──────────────────────────────────────────────────────────────
const attachments = ref<ExpenseAttachment[]>([])
const attachmentsLoading = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)
const deletingAttachmentId = ref<number | null>(null)

interface UploadItem { name: string; status: 'uploading' | 'done' | 'error' }
const uploadQueue = ref<UploadItem[]>([])

const loadAttachments = async () => {
  attachmentsLoading.value = true
  try {
    attachments.value = await ExpenseAttachmentService.getByExpense(expenseId.value)
  } finally {
    attachmentsLoading.value = false
  }
}

const handleUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  if (!files.length) return

  uploadQueue.value = files.map((f) => ({ name: f.name, status: 'uploading' as const }))

  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const item = uploadQueue.value[i]
    try {
      const fd = new FormData()
      fd.append('expense', String(expenseId.value))
      fd.append('file', file)
      await ExpenseAttachmentService.create(fd)
      item.status = 'done'
    } catch {
      item.status = 'error'
    }
  }

  // Refresh attachment list
  await loadAttachments()

  // Clear queue after a short delay
  setTimeout(() => { uploadQueue.value = [] }, 2000)

  // Reset file input
  if (fileInputRef.value) fileInputRef.value.value = ''
}

const deleteAttachment = async (att: ExpenseAttachment) => {
  if (!confirm(`Delete attachment "${att.label || getFileName(att.file)}"?`)) return
  deletingAttachmentId.value = att.id
  try {
    await ExpenseAttachmentService.delete(att.id)
    attachments.value = attachments.value.filter((a) => a.id !== att.id)
    toast.success('Attachment deleted.')
  } catch {
    toast.error('Failed to delete attachment.')
  } finally {
    deletingAttachmentId.value = null
  }
}

// ── Edit ─────────────────────────────────────────────────────────────────────
const showEditModal = ref(false)
const openEdit = () => { showEditModal.value = true }
const handleEditSave = async (saved: Expense) => {
  showEditModal.value = false
  expense.value = saved
  toast.success('Expense updated successfully!')
}

// ── Two-step Delete ─────────────────────────────────────────────────────────
const deleteState = reactive<{
  step: 'idle' | 'confirm'
  info: { title: string; amount: string; category: string; attachment_count: number } | null
  loading: boolean
}>({ step: 'idle', info: null, loading: false })

const resetDelete = () => {
  deleteState.step = 'idle'
  deleteState.info = null
  deleteState.loading = false
}

const initiateDelete = async () => {
  if (!expense.value) return
  try {
    const result = await ExpenseService.delete(expenseId.value)
    deleteState.info = {
      title: result?.expense?.title ?? expense.value.title,
      amount: result?.expense?.amount ?? expense.value.amount,
      category: result?.expense?.category ?? expense.value.category_name,
      attachment_count: result?.expense?.attachment_count ?? attachments.value.length,
    }
    deleteState.step = 'confirm'
  } catch (error: any) {
    toast.error(error?.response?.data?.detail ?? 'Failed to initiate delete.')
  }
}

const confirmDelete = async () => {
  deleteState.loading = true
  try {
    await ExpenseService.delete(expenseId.value, true)
    toast.success('Expense deleted successfully.')
    router.push('/expenses')
  } catch (error: any) {
    toast.error(error?.response?.data?.detail ?? 'Failed to delete expense.')
  } finally {
    deleteState.loading = false
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────────
const PAYMENT_COLORS: Record<string, string> = {
  CASH: 'text-green-700 bg-green-100 dark:bg-green-900/30 dark:text-green-300',
  CHEQUE: 'text-blue-700 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300',
  CARD: 'text-purple-700 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300',
  ONLINE: 'text-indigo-700 bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300',
  OTHER: 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-300',
}
const PAYMENT_LABELS: Record<string, string> = {
  CASH: 'Cash', CHEQUE: 'Cheque', CARD: 'Card', ONLINE: 'Online', OTHER: 'Other',
}

const isImage = (url: string) => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url)
const getFileName = (url: string) => url.split('/').pop() ?? url

// ── History ─────────────────────────────────────────────────────────────────
const historyItems = ref<any[]>([])
const historyLoading = ref(false)
const historyExpanded = ref(false)

const toggleHistory = async () => {
  historyExpanded.value = !historyExpanded.value
  if (historyExpanded.value && historyItems.value.length === 0) {
    historyLoading.value = true
    try {
      const res = await ExpenseHistoryService.getAll({ expense: expenseId.value })
      historyItems.value = res.results
    } finally {
      historyLoading.value = false
    }
  }
}

onMounted(() => {
  load()
  loadAttachments()
})
</script>

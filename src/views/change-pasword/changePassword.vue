<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />

    <div
      class="max-w-md mx-auto mt-10 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 transition-all"
    >
      <h2 class="text-2xl font-semibold text-center text-gray-800 dark:text-gray-100 mb-6">
        🔐 Change Password
      </h2>

      <form @submit.prevent="handleSubmit" class="space-y-5">
        <!-- Current Password -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Current Password
          </label>
          <div class="relative">
            <input
              :type="showCurrent ? 'text' : 'password'"
              v-model="form.current_password"
              placeholder="Enter current password"
              :class="[
                'w-full border rounded-lg p-3 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition',
                form.errors.current_password
                  ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                  : 'border-gray-300 dark:border-gray-600',
              ]"
              required
            />
            <span
              class="absolute inset-y-0 right-3 flex items-center text-gray-400 cursor-pointer"
              @click="showCurrent = !showCurrent"
            >
              <i :class="showCurrent ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
            </span>
          </div>
          <p v-if="form.errors.current_password" class="text-sm text-red-500 mt-1">
            {{ form.errors.current_password }}
          </p>
        </div>

        <!-- New Password -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            New Password
          </label>
          <div class="relative">
            <input
              :type="showNew ? 'text' : 'password'"
              v-model="form.new_password"
              placeholder="Enter new password"
              :class="[
                'w-full border rounded-lg p-3 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition',
                form.errors.new_password
                  ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                  : 'border-gray-300 dark:border-gray-600',
              ]"
              required
            />
            <span
              class="absolute inset-y-0 right-3 flex items-center text-gray-400 cursor-pointer"
              @click="showNew = !showNew"
            >
              <i :class="showNew ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
            </span>
          </div>
          <p v-if="form.errors.new_password" class="text-sm text-red-500 mt-1">
            {{ form.errors.new_password }}
          </p>
        </div>

        <!-- Confirm Password -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Confirm Password
          </label>
          <div class="relative">
            <input
              :type="showConfirm ? 'text' : 'password'"
              v-model="form.confirm_password"
              placeholder="Re-enter new password"
              :class="[
                'w-full border rounded-lg p-3 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition',
                form.errors.confirm_password
                  ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                  : 'border-gray-300 dark:border-gray-600',
              ]"
              required
            />
            <span
              class="absolute inset-y-0 right-3 flex items-center text-gray-400 cursor-pointer"
              @click="showConfirm = !showConfirm"
            >
              <i :class="showConfirm ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
            </span>
          </div>
          <p v-if="form.errors.confirm_password" class="text-sm text-red-500 mt-1">
            {{ form.errors.confirm_password }}
          </p>
        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          class="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
        >
          Update Password
        </button>
      </form>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, inject, type Ref } from 'vue'
import { useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { UserService } from '@/services/UserService'
import Form from '@/utils/form/Form'
import { useToast } from '@/composables/useToast'

const currentPageTitle = ref('Change Password')
const router = useRouter()

// Toast injection
interface Toast {
  showToast: (message: string, type?: 'success' | 'error' | 'warning') => void
}

const toast = useToast()

// Form fields + error tracking
const form = ref({
  current_password: '',
  new_password: '',
  confirm_password: '',
  errors: {} as Record<string, string>,
})

// Password visibility toggles
const showCurrent = ref(false)
const showNew = ref(false)
const showConfirm = ref(false)

// Handle form submit
// Handle form submit
const handleSubmit = async () => {
  form.value.errors = {}

  // Check if new and confirm password match
  if (form.value.new_password !== form.value.confirm_password) {
    form.value.errors.confirm_password = 'Passwords do not match!'
    toast.error('Passwords do not match!')
    return
  }

  try {
    // Call API
    const response = await UserService.changePassword({
      current_password: form.value.current_password,
      new_password: form.value.new_password,
      confirm_password: form.value.confirm_password,
    })

    // Show success message from backend
    toast.success(response.detail || 'Password updated successfully!')

    // Clear form fields
    form.value.current_password = ''
    form.value.new_password = ''
    form.value.confirm_password = ''

    // Redirect to Dashboard after success
    setTimeout(() => {
      router.push('/')
    }, 1000)
  } catch (error: any) {
    const apiErrors = error?.response?.data || {}

    // Map API validation errors to form fields
    if (apiErrors.current_password) {
      form.value.errors.current_password = apiErrors.current_password[0]
    }
    if (apiErrors.new_password) {
      form.value.errors.new_password = apiErrors.new_password[0]
    }
    if (apiErrors.confirm_password) {
      form.value.errors.confirm_password = apiErrors.confirm_password[0]
    }

    // Show first available error or fallback message
    const message =
      apiErrors.detail ||
      apiErrors.current_password?.[0] ||
      apiErrors.new_password?.[0] ||
      apiErrors.confirm_password?.[0] ||
      error?.message ||
      'Failed to update password'

    toast.error(message)
  }
}
</script>

<style scoped>
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css');
</style>

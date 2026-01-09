<template>
  <div
    class="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"
  >
    <div
      class="w-full max-w-sm p-8 bg-white/80 dark:bg-gray-800/70 backdrop-blur-md shadow-xl rounded-2xl border border-gray-200 dark:border-gray-700"
    >
      <h2 class="text-3xl font-semibold text-center mb-8 text-gray-800 dark:text-white">
        🔐 Reset Your Password
      </h2>

      <form @submit.prevent="handleReset" class="space-y-5">
        <!-- New Password -->
        <div class="relative">
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            New Password
          </label>
          <input
            :type="showNewPassword ? 'text' : 'password'"
            v-model="new_password"
            placeholder="Enter new password"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:text-white"
            required
          />
          <button
            type="button"
            @click="showNewPassword = !showNewPassword"
            class="absolute inset-y-0 right-3 top-7 flex items-center text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <!-- 👁 Clean Eye Icon -->
            <svg
              v-if="!showNewPassword"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="2"
              stroke="currentColor"
              class="w-5 h-5"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.364 4.5 12 4.5c4.636 0 8.577 3.01 9.964 7.183.07.2.07.439 0 .639C20.577 16.49 16.636 19.5 12 19.5c-4.636 0-8.577-3.01-9.964-7.178z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>

            <!-- 🙈 Eye Off Icon -->
            <svg
              v-else
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="2"
              stroke="currentColor"
              class="w-5 h-5"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.185 7.244 19.5 12 19.5c1.715 0 3.332-.379 4.75-1.05M6.228 6.228L3 3m3.228 3.228L3 3m0 0l18 18m-3.228-3.228L21 21m-3.228-3.228A10.451 10.451 0 0022.066 12a10.45 10.45 0 00-1.192-2.985M12 4.5c1.322 0 2.59.263 3.75.737M9.88 9.88a3 3 0 104.24 4.24"
              />
            </svg>
          </button>
        </div>

        <!-- Confirm Password -->
        <div class="relative">
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Confirm Password
          </label>
          <input
            :type="showConfirmPassword ? 'text' : 'password'"
            v-model="confirm_new_password"
            placeholder="Confirm new password"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:text-white"
            required
          />
          <button
            type="button"
            @click="showConfirmPassword = !showConfirmPassword"
            class="absolute inset-y-0 right-3 top-7 flex items-center text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <!-- 👁 Clean Eye Icon -->
            <svg
              v-if="!showConfirmPassword"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="2"
              stroke="currentColor"
              class="w-5 h-5"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.364 4.5 12 4.5c4.636 0 8.577 3.01 9.964 7.183.07.2.07.439 0 .639C20.577 16.49 16.636 19.5 12 19.5c-4.636 0-8.577-3.01-9.964-7.178z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>

            <!-- 🙈 Eye Off Icon -->
            <svg
              v-else
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="2"
              stroke="currentColor"
              class="w-5 h-5"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.185 7.244 19.5 12 19.5c1.715 0 3.332-.379 4.75-1.05M6.228 6.228L3 3m3.228 3.228L3 3m0 0l18 18m-3.228-3.228L21 21m-3.228-3.228A10.451 10.451 0 0022.066 12a10.45 10.45 0 00-1.192-2.985M12 4.5c1.322 0 2.59.263 3.75.737M9.88 9.88a3 3 0 104.24 4.24"
              />
            </svg>

          </button>
        </div>

        <!-- Error -->
        <div v-if="error" class="text-red-600 text-sm text-center">{{ error }}</div>

        <!-- Button -->
        <button
          type="submit"
          class="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-all shadow-md hover:shadow-lg"
        >
          Reset Password
        </button>
      </form>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, type Ref, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { UserService } from '@/services/UserService'

// ✅ Toast interface same as your project
interface Toast {
  showToast: (message: string, type?: "success" | "error" | "warning") => void
}

// Injected toast
const toast = inject<Ref<Toast | null>>("toast")

const route = useRoute()
const router = useRouter()

// Form state
const new_password = ref('')
const confirm_new_password = ref('')
const uid = ref('')
const token = ref('')
const error = ref('')
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);
// ✅ Get uid and token from URL params
onMounted(() => {
  const { uid: uidParam, token: tokenParam } = route.params
  uid.value = uidParam as string
  token.value = tokenParam as string
})

const handleReset = async () => {
  error.value = ''

  if (!token.value) {
    toast?.value?.showToast('Invalid or missing token.', 'error')
    return
  }

  if (new_password.value !== confirm_new_password.value) {
    error.value = 'Passwords do not match.'
    toast?.value?.showToast(error.value, 'error')
    return
  }

  const payload = {
    token: token.value,
    new_password: new_password.value,
    confirm_new_password: confirm_new_password.value,
  }



  try {
    const response = await UserService.resetPasswordconfirm(payload)


    toast?.value?.showToast('Password reset successful!', 'success')
    router.push('/signin')
  } catch (err: any) {
    console.error('Reset error:', err)
    error.value = err.response?.data?.detail || 'Failed to reset password. Try again.'
    toast?.value?.showToast(error.value, 'error')
  }
}


</script>

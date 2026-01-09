<template>
  <FullScreenLayout>
    <div class="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
      <div class="w-full max-w-md p-6 bg-white rounded-lg shadow-lg dark:bg-gray-800">
        <h2 class="text-xl font-semibold text-gray-800 dark:text-white mb-2">Forgot Password</h2>
        <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Enter your registered email address and we'll send you a password reset link.
        </p>

        <form @submit.prevent="handleForgot">
          <div class="mb-4">
            <label
              for="email"
              class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Email Address
            </label>
            <input
              v-model="email"
              type="email"
              id="email"
              required
              class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-400 dark:bg-gray-900 dark:text-white"
              placeholder="you@example.com"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-brand-500 hover:bg-brand-600 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {{ loading ? 'Sending...' : 'Send Reset Link' }}
          </button>
        </form>

        <div class="text-center mt-4">
          <router-link to="/signin" class="text-sm text-brand-500 hover:text-brand-600">
            Back to Sign In
          </router-link>
        </div>

        <Toast ref="toast" />
      </div>
    </div>
  </FullScreenLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import FullScreenLayout from '@/components/layout/FullScreenLayout.vue'
import Toast from '@/components/common/Toast.vue'
import { UserService } from '@/services/UserService'

const email = ref('')
const loading = ref(false)
const toast = ref<InstanceType<typeof Toast> | null>(null)
const router = useRouter()

const handleForgot = async () => {
  if (!email.value) {
    toast.value?.showToast('Please enter your email address.', 'error')
    return
  }

  loading.value = true
  try {
    await UserService.forgotPassword(email.value)
    toast.value?.showToast('Password reset link sent to your email!', 'success')
  } catch (error: any) {
    console.error(error)
    toast.value?.showToast('Failed to send reset link. Please try again.', 'error')
  } finally {
    loading.value = false
  }
}
</script>

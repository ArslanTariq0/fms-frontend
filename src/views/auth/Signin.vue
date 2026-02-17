<template>
  <FullScreenLayout>
    <!-- Loading Overlay -->
    <Transition name="fade">
      <div
        v-if="isDashboardLoading"
        class="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-green-600 to-green-800"
      >
        <div class="text-center text-white">
          <div class="loading-spinner-large mb-4"></div>
          <div class="text-xl font-semibold mb-2">Welcome back!</div>
          <div class="text-green-100 opacity-90">Setting up your dashboard...</div>
        </div>
      </div>
    </Transition>

    <div
      class="relative min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800"
    >
      <div class="relative flex flex-col justify-center w-full min-h-screen lg:flex-row">
        <!-- Left Section - Login Form -->
        <div class="flex flex-col flex-1 w-full lg:w-1/2 px-6 py-12 lg:px-12">
          <div class="w-full max-w-md mx-auto">
            <!-- Logo and Title -->
            <div class="mb-8">
              <div class="flex items-center gap-3 mb-6">
                <!-- Custom Agriculture Logo -->
                <div class="relative">
                  <svg
                    width="48"
                    height="48"
                    viewBox="0 0 48 48"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <!-- Leaf shape background -->
                    <path
                      d="M24 4C24 4 8 10 8 24C8 32 12 40 24 44C36 40 40 32 40 24C40 10 24 4 24 4Z"
                      fill="#16a34a"
                      fill-opacity="0.1"
                    />

                    <!-- Main leaf -->
                    <path
                      d="M24 8C16 12 12 18 12 24C12 28 14 32 24 36C34 32 36 28 36 24C36 18 32 12 24 8Z"
                      fill="#16a34a"
                    />

                    <!-- Leaf veins -->
                    <path
                      d="M24 12V32M24 16L20 20M24 20L28 24M24 24L20 28M24 28L28 32"
                      stroke="white"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      opacity="0.6"
                    />

                    <!-- Seeds/dots -->
                    <circle cx="24" cy="18" r="1.5" fill="white" opacity="0.8" />
                    <circle cx="24" cy="24" r="1.5" fill="white" opacity="0.8" />
                    <circle cx="24" cy="30" r="1.5" fill="white" opacity="0.8" />
                  </svg>
                </div>
                <div>
                  <h1 class="text-2xl font-bold text-gray-900 dark:text-white">FMS-SMS</h1>
                  <p class="text-xs text-gray-500 dark:text-gray-400">Shop Management System</p>
                </div>
              </div>

              <!-- Header -->
              <div>
                <h2 class="mb-2 text-3xl font-bold text-gray-900 dark:text-white">Sign In</h2>
                <p class="text-sm text-gray-600 dark:text-gray-400">
                  Access your fertilizer, medicine & seeds inventory
                </p>
              </div>
            </div>

            <!-- Error Message -->
            <Transition name="slide-fade">
              <div
                v-if="errorMessage"
                class="mb-6 p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl dark:bg-red-900/20 dark:border-red-800 dark:text-red-300 flex items-start gap-3"
                role="alert"
              >
                <svg class="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clip-rule="evenodd"
                  />
                </svg>
                <span>{{ errorMessage }}</span>
              </div>
            </Transition>

            <!-- Login Form -->
            <form @submit.prevent="handleLogin" novalidate class="space-y-5">
              <!-- Email -->
              <div>
                <label
                  for="email"
                  class="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
                >
                  Username<span class="text-red-500 ml-1">*</span>
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg
                      class="w-5 h-5 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                      />
                    </svg>
                  </div>
                  <input
                    v-model="username"
                    type="email"
                    id="email"
                    placeholder="admin@fmssms.com"
                    autocomplete="email"
                    :disabled="isLoading"
                    :class="inputClass"
                    class="pl-12"
                    @focus="errorMessage = ''"
                  />
                </div>
              </div>

              <!-- Password -->
              <div>
                <label
                  for="password"
                  class="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
                >
                  Password<span class="text-red-500 ml-1">*</span>
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg
                      class="w-5 h-5 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                      />
                    </svg>
                  </div>
                  <input
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    id="password"
                    placeholder="Enter your password"
                    autocomplete="current-password"
                    :disabled="isLoading"
                    :class="inputClass"
                    class="pl-12 pr-12"
                    @focus="errorMessage = ''"
                  />
                  <button
                    type="button"
                    @click="showPassword = !showPassword"
                    :disabled="isLoading"
                    class="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50"
                  >
                    <svg
                      v-if="!showPassword"
                      class="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                    <svg
                      v-else
                      class="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Remember Me & Forgot Password -->
              <!--              <div class="flex items-center justify-between">-->
              <!--                <label class="flex items-center gap-2 cursor-pointer">-->
              <!--                  <input-->
              <!--                    type="checkbox"-->
              <!--                    class="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:ring-offset-0 dark:border-gray-600 dark:bg-gray-800"-->
              <!--                  />-->
              <!--                  <span class="text-sm text-gray-600 dark:text-gray-400">Remember me</span>-->
              <!--                </label>-->
              <!--                <router-link-->
              <!--                  to="/forgot-password"-->
              <!--                  class="text-sm font-medium text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 transition-colors"-->
              <!--                >-->
              <!--                  Forgot password?-->
              <!--                </router-link>-->
              <!--              </div>-->

              <!-- Submit Button -->
              <button
                type="submit"
                :disabled="isLoggingIn"
                class="w-full px-6 py-3.5 text-base font-semibold text-white transition-all rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-4 focus:ring-green-500/20 transform hover:-translate-y-0.5"
              >
                <span v-if="!isLoading" class="flex items-center justify-center gap-2">
                  Sign In
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </span>
                <span v-else class="flex items-center justify-center gap-2">
                  <svg class="w-5 h-5 animate-spin" viewBox="0 0 24 24">
                    <circle
                      class="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      stroke-width="4"
                      fill="none"
                    />
                    <path
                      class="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Signing In...
                </span>
              </button>
            </form>
          </div>
        </div>

        <!-- Right Section - Branding & Info -->
        <div
          class="hidden lg:flex flex-1 w-full lg:w-1/2 bg-gradient-to-br from-green-600 via-emerald-600 to-green-700 relative overflow-hidden"
        >
          <!-- Decorative Pattern -->
          <div class="absolute inset-0 opacity-10">
            <svg class="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <circle cx="5" cy="5" r="1" fill="white" />
              </pattern>
              <rect width="100" height="100" fill="url(#grid)" />
            </svg>
          </div>

          <!-- Decorative Shapes -->
          <div class="absolute top-20 right-20 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
          <div class="absolute bottom-20 left-20 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>

          <!-- Content -->
          <div
            class="relative z-10 flex flex-col items-center justify-center w-full h-full p-12 text-white"
          >
            <div class="max-w-md text-center">
              <!-- Large Logo -->
              <div class="mb-8 flex justify-center">
                <svg
                  width="120"
                  height="120"
                  viewBox="0 0 120 120"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <!-- Outer circle -->
                  <circle
                    cx="60"
                    cy="60"
                    r="58"
                    fill="white"
                    fill-opacity="0.1"
                    stroke="white"
                    stroke-width="2"
                    stroke-opacity="0.3"
                  />

                  <!-- Leaf shape -->
                  <path
                    d="M60 20C60 20 30 30 30 60C30 75 37.5 90 60 100C82.5 90 90 75 90 60C90 30 60 20 60 20Z"
                    fill="white"
                    fill-opacity="0.95"
                  />

                  <!-- Inner leaf details -->
                  <path
                    d="M60 30V85M60 40L47.5 52.5M60 50L72.5 62.5M60 60L47.5 72.5M60 70L72.5 82.5"
                    stroke="#16a34a"
                    stroke-width="3"
                    stroke-linecap="round"
                    opacity="0.7"
                  />

                  <!-- Seeds -->
                  <circle cx="60" cy="45" r="3" fill="#16a34a" />
                  <circle cx="60" cy="60" r="3" fill="#16a34a" />
                  <circle cx="60" cy="75" r="3" fill="#16a34a" />
                </svg>
              </div>

              <h2 class="text-4xl font-bold mb-4">Welcome to FMS-SMS</h2>
              <p class="text-xl text-green-100 mb-8">
                Complete Business Solution for Agricultural Supply Retail
              </p>

              <!-- Features List -->
              <div class="space-y-4 text-left">
                <div class="flex items-start gap-3">
                  <div
                    class="flex-shrink-0 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center mt-0.5"
                  >
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fill-rule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clip-rule="evenodd"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 class="font-semibold text-white">Real-time Inventory Management</h3>
                    <p class="text-sm text-green-100">
                      Track fertilizers, medicines, and seeds with automated stock control
                    </p>
                  </div>
                </div>

                <div class="flex items-start gap-3">
                  <div
                    class="flex-shrink-0 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center mt-0.5"
                  >
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fill-rule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clip-rule="evenodd"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 class="font-semibold text-white">Supplier & Customer Management</h3>
                    <p class="text-sm text-green-100">
                      Centralized database with complete transaction history
                    </p>
                  </div>
                </div>

                <div class="flex items-start gap-3">
                  <div
                    class="flex-shrink-0 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center mt-0.5"
                  >
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fill-rule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clip-rule="evenodd"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 class="font-semibold text-white">Financial Tracking & Reports</h3>
                    <p class="text-sm text-green-100">
                      Comprehensive business intelligence and analytics
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </FullScreenLayout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import api from '@/api'
import FullScreenLayout from '@/components/layout/FullScreenLayout.vue'
import { useToast } from '@/composables/useToast'

const toast = useToast()
const router = useRouter()
const userStore = useUserStore()
const isLoggingIn = ref(false) // for login request
const isDashboardLoading = ref(false) // for dashboard setup

// Form State
const username = ref('')
const password = ref('')
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

// Input styling
const inputClass = computed(
  () =>
    'h-12 w-full rounded-xl border bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-4 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all border-gray-300 focus:border-green-500 focus:ring-green-500/20 dark:border-gray-600 dark:focus:border-green-500',
)

async function handleLogin() {
  errorMessage.value = ''

  if (!username.value || !password.value) {
    errorMessage.value = 'Please enter both email and password'
    return
  }

  // isLoading.value = true
  isLoggingIn.value = true
  try {
    // 1. Login API call
    const response = await api.post('api/token/', {
      username: username.value,
      password: password.value,
    })

    // 2. Store tokens
    if (response.data.access) {
      localStorage.setItem('access', response.data.access)
    }
    if (response.data.refresh) {
      localStorage.setItem('refresh', response.data.refresh)
    }

    // 3. Reset store and initialize auth
    userStore.resetStore()
    await userStore.initializeAuth()
    isDashboardLoading.value = true
    // 4. Wait for store to be ready
    let attempts = 0
    while ((!userStore.isReady || !userStore.isAuthenticated) && attempts < 50) {
      await new Promise((resolve) => setTimeout(resolve, 100))
      attempts++
    }

    // 5. Small delay for smooth transition
    await new Promise((resolve) => setTimeout(resolve, 500))

    // 6. Show success toast
    toast.success('Login successful!')

    // 7. Navigate to dashboard
    let redirectPath = '/'
    await router.push(redirectPath)
  } catch (error: any) {
    console.error('Login error:', error)

    // Clear tokens on error
    localStorage.removeItem('refresh')

    // Specific error messages
    if (error.response?.status === 401) {
      errorMessage.value = 'Invalid email or password'
    } else if (error.response?.status === 400) {
      errorMessage.value = error.response?.data?.detail || 'Please check your credentials'
    } else if (error.code === 'ERR_NETWORK') {
      errorMessage.value = 'Network error. Please check your connection'
    } else {
      errorMessage.value = error.response?.data?.detail || 'An error occurred. Please try again'
    }

    toast.error(errorMessage.value)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.loading-spinner-large {
  width: 60px;
  height: 60px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
  margin: 0 auto;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.2s ease-in;
}

.slide-fade-enter-from {
  transform: translateY(-10px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateY(-5px);
  opacity: 0;
}
</style>

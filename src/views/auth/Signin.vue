<template>
  <FullScreenLayout>
    <!-- Loading Overlay -->
    <Transition name="fade">
      <div
        v-if="isLoading"
        class="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700"
      >
        <div class="text-center text-white">
          <div class="loading-spinner-large mb-4"></div>
          <div class="text-xl font-semibold mb-2">Welcome back!</div>
          <div class="text-brand-100 opacity-90">Setting up your dashboard...</div>
        </div>
      </div>
    </Transition>

    <div class="relative p-6 bg-white z-1 dark:bg-gray-900 sm:p-0">
      <div class="relative flex flex-col justify-center w-full h-screen lg:flex-row dark:bg-gray-900">

        <!-- Left Section - Login Form -->
        <div class="flex flex-col flex-1 w-full lg:w-1/2">
          <div class="w-full max-w-md pt-10 mx-auto">
            <router-link
              to="/"
              class="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            >
              <svg class="stroke-current" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M12.7083 5L7.5 10.2083L12.7083 15.4167" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Back to dashboard
            </router-link>
          </div>

          <div class="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
            <div>
              <!-- Header -->
              <div class="mb-5 sm:mb-8">
                <h1 class="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                  Sign In
                </h1>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                  Enter your email and password to sign in!
                </p>
              </div>

              <!-- Error Message -->
              <Transition name="slide-fade">
                <div
                  v-if="errorMessage"
                  class="mb-4 p-3 text-sm text-red-700 bg-red-100 border border-red-300 rounded-lg dark:bg-red-900/20 dark:border-red-800 dark:text-red-300"
                  role="alert"
                >
                  {{ errorMessage }}
                </div>
              </Transition>

              <!-- Login Form -->
              <form @submit.prevent="handleLogin" novalidate>
                <div class="space-y-5">

                  <!-- Email -->
                  <div>
                    <label for="email" class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                      Email<span class="text-error-500">*</span>
                    </label>
                    <input
                      v-model="email"
                      type="email"
                      id="email"
                      placeholder="info@gmail.com"
                      autocomplete="email"
                      :disabled="isLoading"
                      :class="inputClass"
                      @focus="errorMessage = ''"
                    />
                  </div>

                  <!-- Password -->
                 <div class="relative">
    <input
      v-model="password"
      :type="showPassword ? 'text' : 'password'"
      id="password"
      placeholder="Enter your password"
      autocomplete="current-password"
      :disabled="isLoading"
      :class="inputClass"
      @focus="errorMessage = ''"
    />
    <span
      @click="showPassword = !showPassword"
      :class="{ 'pointer-events-none opacity-50': isLoading }"
      class="absolute z-30 text-gray-500 -translate-y-1/2 cursor-pointer right-4 top-1/2 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
    >
      <!-- Eye Icon (Show Password) -->
      <svg
        v-if="!showPassword"
        class="fill-current"
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M10.0002 13.8619C7.23361 13.8619 4.86803 12.1372 3.92328 9.70241C4.86804 7.26761 7.23361 5.54297 10.0002 5.54297C12.7667 5.54297 15.1323 7.26762 16.0771 9.70243C15.1323 12.1372 12.7667 13.8619 10.0002 13.8619ZM10.0002 4.04297C6.48191 4.04297 3.49489 6.30917 2.4155 9.4593C2.3615 9.61687 2.3615 9.78794 2.41549 9.94552C3.49488 13.0957 6.48191 15.3619 10.0002 15.3619C13.5184 15.3619 16.5055 13.0957 17.5849 9.94555C17.6389 9.78797 17.6389 9.6169 17.5849 9.45932C16.5055 6.30919 13.5184 4.04297 10.0002 4.04297ZM9.99151 7.84413C8.96527 7.84413 8.13333 8.67606 8.13333 9.70231C8.13333 10.7286 8.96527 11.5605 9.99151 11.5605H10.0064C11.0326 11.5605 11.8646 10.7286 11.8646 9.70231C11.8646 8.67606 11.0326 7.84413 10.0064 7.84413H9.99151Z"
          fill="#98A2B3"
        />
      </svg>
      
      <!-- Eye Off Icon (Hide Password) -->
      <svg
        v-else
        class="fill-current"
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M4.63803 3.57709C4.34513 3.2842 3.87026 3.2842 3.57737 3.57709C3.28447 3.86999 3.28447 4.34486 3.57737 4.63775L4.85323 5.91362C3.74609 6.84199 2.89363 8.06395 2.4155 9.45936C2.3615 9.61694 2.3615 9.78801 2.41549 9.94558C3.49488 13.0957 6.48191 15.3619 10.0002 15.3619C11.255 15.3619 12.4422 15.0737 13.4994 14.5598L15.3625 16.4229C15.6554 16.7158 16.1302 16.7158 16.4231 16.4229C16.716 16.13 16.716 15.6551 16.4231 15.3622L4.63803 3.57709ZM12.3608 13.4212L10.4475 11.5079C10.3061 11.5423 10.1584 11.5606 10.0064 11.5606H9.99151C8.96527 11.5606 8.13333 10.7286 8.13333 9.70237C8.13333 9.5461 8.15262 9.39434 8.18895 9.24933L5.91885 6.97923C5.03505 7.69015 4.34057 8.62704 3.92328 9.70247C4.86803 12.1373 7.23361 13.8619 10.0002 13.8619C10.8326 13.8619 11.6287 13.7058 12.3608 13.4212ZM16.0771 9.70249C15.7843 10.4569 15.3552 11.1432 14.8199 11.7311L15.8813 12.7925C16.6329 11.9813 17.2187 11.0143 17.5849 9.94561C17.6389 9.78803 17.6389 9.61696 17.5849 9.45938C16.5055 6.30925 13.5184 4.04303 10.0002 4.04303C9.13525 4.04303 8.30244 4.17999 7.52218 4.43338L8.75139 5.66259C9.1556 5.58413 9.57311 5.54303 10.0002 5.54303C12.7667 5.54303 15.1323 7.26768 16.0771 9.70249Z"
          fill="#98A2B3"
        />
      </svg>
    </span>
  </div>
                  <!-- Forgot Password -->
                  <div class="text-end">
                    <router-link
                      to="/forgot-password"
                      class="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400 focus:outline-none focus:underline"
                    >
                      Forgot Password?
                    </router-link>
                  </div>

                  <!-- Submit Button -->
                  <button
                    type="submit"
                    :disabled="isLoading"
                    class="flex items-center justify-center w-full px-4 py-3 text-sm font-medium text-white transition rounded-lg bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-3 focus:ring-brand-500/20"
                  >
                    <svg v-if="isLoading" class="w-4 h-4 mr-2 animate-spin" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"/>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                    </svg>
                    {{ isLoading ? 'Signing In...' : 'Sign In' }}
                  </button>
                </div>
              </form>

              <!-- Sign Up Link -->
              <div class="mt-5">
                <p class="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                  Don't have an account?
                  <router-link
                    to="/signup"
                    class="text-brand-500 hover:text-brand-600 dark:text-brand-400 focus:outline-none focus:underline"
                  >
                    Sign Up
                  </router-link>
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Section - Branding -->
        <div class="relative items-center hidden w-full h-full lg:w-1/2 bg-brand-950 dark:bg-white/5 lg:grid">
          <div class="flex items-center justify-center z-1">
            <CommonGridShape />
            <div class="flex flex-col items-center max-w-xs">
              <router-link to="/" class="block mb-4">
                <img width="231" height="48" src="/images/logo/auth-logo.svg" alt="Logo" />
              </router-link>
              <p class="text-center text-gray-400 dark:text-white/60">
                Free and Open-Source Tailwind CSS Admin Dashboard Template
              </p>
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
import CommonGridShape from '@/components/common/CommonGridShape.vue'
import FullScreenLayout from '@/components/layout/FullScreenLayout.vue'
import { useToast } from '@/composables/useToast'
const toast = useToast()
const router = useRouter()
const userStore = useUserStore()

// Form State
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

// Input styling
const inputClass = computed(() =>
  'h-11 w-full rounded-lg border bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors border-gray-300 focus:border-brand-300 focus:ring-brand-500/10 dark:border-gray-700 dark:focus:border-brand-800'
)


async function handleLogin() {
  errorMessage.value = ''

  // if (!email.value || !password.value) {
  //   errorMessage.value = 'Please enter both email and password'
  //   return
  // }

  isLoading.value = true

  // try {
  //   // 1. Login API call
  //   const response = await api.post('api/token/', {
  //     email: email.value,
  //     password: password.value
  //   })

  //   // 2. Store tokens
  //   if (response.data.access) {
  //     localStorage.setItem('access', response.data.access)
  //   }
  //   if (response.data.refresh) {
  //     localStorage.setItem('refresh', response.data.refresh)
  //   }

  //   // 3. Reset store and initialize auth 
  //   userStore.resetStore()
  //   await userStore.initializeAuth()

  //   // 4. Wait for store to be ready
  //   let attempts = 0
  //   while ((!userStore.isReady || !userStore.isAuthenticated) && attempts < 50) {
  //     await new Promise(resolve => setTimeout(resolve, 100))
  //     attempts++
  //   }

  //   // 5. Small delay for smooth transition
  //   await new Promise(resolve => setTimeout(resolve, 500))
    
  //   // 6. Show success toast
  //   toast.success('Login successfully!')

  //   // 7. Get user and permissions
  //   const user = userStore.user
  //   const permissions = user?.permissions || []
  //   localStorage.setItem('permissions', JSON.stringify(permissions))

  //   // 8. Permission-based routing (agar aapko chahiye to)
  //   const permissionRoutes: Record<string, string> = {
  //     can_view_dashboard: '/',
  //    }

  //   let redirectPath = '/'

  //   // Check for specific permissions
  //   if (!permissions.includes('can_view_dashboard')) {
  //     for (const [perm, route] of Object.entries(permissionRoutes)) {
  //       if (permissions.includes(perm)) {
  //         redirectPath = route
  //         break
  //       }
  //     }
  //   }

  //   // 9. Navigate using Vue Router (NOT window.location)
  //   await router.push(redirectPath)

//   } catch (error: any) {
//     console.error('Login error:', error)

//     // Clear tokens on error
//     localStorage.removeItem('access')
//     localStorage.removeItem('refresh')

//     // Specific error messages
//     if (error.response?.status === 401) {
//       errorMessage.value = 'Invalid email or password'
//     } else if (error.response?.status === 400) {
//       errorMessage.value = error.response?.data?.detail || 'Please check your credentials'
//     } else if (error.code === 'ERR_NETWORK') {
//       errorMessage.value = 'Network error. Please check your connection'
//     } else {
//       errorMessage.value = error.response?.data?.detail || 'An error occurred. Please try again'
//     }

//     toast.error(errorMessage.value)
//   } finally {
//     isLoading.value = false
//   }
await router.push('/')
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
  to { transform: rotate(360deg); }
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

.slide-fade-enter-active {
  transition: all 0.2s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.15s ease-in;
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
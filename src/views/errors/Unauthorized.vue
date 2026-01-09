<!-- views/Errors/Unauthorized.vue -->
<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
    <div class="sm:mx-auto sm:w-full sm:max-w-md">
      <div class="text-center">
        <!-- Lock Icon -->
        <div class="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-red-100 dark:bg-red-900/20 mb-6">
          <svg class="h-12 w-12 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>

        <!-- Error Content -->
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Access Denied
        </h1>

        <p class="text-lg text-gray-600 dark:text-gray-400 mb-8">
          You don't have permission to access this resource.
        </p>

        <!-- User Info Card -->
        <div v-if="userStore.user" class="bg-white dark:bg-gray-800 shadow rounded-lg p-6 mb-8">
          <div class="flex items-center space-x-4">
            <div class="flex-shrink-0">
              <div class="h-12 w-12 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                <span class="text-lg font-semibold text-gray-600 dark:text-gray-300">
                  {{ userInitials }}
                </span>
              </div>
            </div>
            <div class="text-left">
              <h3 class="text-lg font-medium text-gray-900 dark:text-white">
                {{ userStore.fullName }}
              </h3>
              <p class="text-sm text-gray-500 dark:text-gray-400">
                {{ userStore.fullName }}
              </p>
              <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {{ userStore.user.email }}
              </p>
            </div>
          </div>
        </div>

        <!-- Permission Details -->
        <div class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-8">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg class="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
              </svg>
            </div>
            <div class="ml-3">
              <h3 class="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                Insufficient Permissions
              </h3>
              <p class="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                Your current role ({{ userStore.fullName }}) doesn't include the required permissions for this page.
              </p>
            </div>
          </div>
        </div>

        <!-- Current Permissions -->
        <div v-if="userStore.user?.permissions.length" class="text-left bg-white dark:bg-gray-800 shadow rounded-lg p-6 mb-8">
          <h4 class="text-sm font-medium text-gray-900 dark:text-white mb-3">Your Current Permissions:</h4>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="permission in userStore.userPermissions"
              :key="permission"
              class="inline-flex items-center px-[8px] py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300"
            >
              {{ formatPermission(permission) }}
            </span>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            @click="goBack"
            class="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Go Back
          </button>

          <router-link
            to="/"
            class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Go to Dashboard
          </router-link>
        </div>

        <!-- Contact Support -->
        <div class="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <p class="text-sm text-gray-500 dark:text-gray-400">
            Need access to this feature?
            <a href="mailto:admin@company.com" class="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300">
              Contact your administrator
            </a>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const userInitials = computed(() => {
  if (!userStore.user) return ''
  const firstName = userStore.user.first_name
  const lastName = userStore.user.last_name
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase()
})

const formatPermission = (permission: string): string => {
  return permission
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const goBack = () => {
  // Check if there's a previous page in history
  if (window.history.length > 1) {
    router.go(-1)
  } else {
    router.push('/')
  }
}
</script>

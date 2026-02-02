<template>
  <Transition name="fade">
    <div
      v-if="isLoading"
      class="fixed inset-0 z-99999 flex items-center justify-center bg-white dark:bg-gray-900"
    >
      <div class="text-center">
        <!-- Agriculture-themed animated loader -->
        <div class="relative inline-flex items-center justify-center mb-6">
          <div class="relative">
            <!-- Outer rotating circle -->
            <div class="w-20 h-20 border-4 border-brand-100 dark:border-brand-900 rounded-full animate-spin border-t-brand-600"></div>

            <!-- Inner leaf icon -->
            <div class="absolute inset-0 flex items-center justify-center">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" class="animate-pulse">
                <path d="M16 4C16 4 8 8 8 16C8 20 10 24 16 26C22 24 24 20 24 16C24 8 16 4 16 4Z" fill="#16a34a" fill-opacity="0.2"/>
                <path d="M16 6C12 8 10 12 10 16C10 18.5 11.5 21 16 23C20.5 21 22 18.5 22 16C22 12 20 8 16 6Z" fill="#16a34a"/>
                <path d="M16 9V21M16 11L13 14M16 13L19 16M16 16L13 19M16 19L19 21" stroke="white" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
                <circle cx="16" cy="12" r="1" fill="white" opacity="0.9"/>
                <circle cx="16" cy="16" r="1" fill="white" opacity="0.9"/>
                <circle cx="16" cy="20" r="1" fill="white" opacity="0.9"/>
              </svg>
            </div>
          </div>
        </div>

        <!-- Loading text -->
        <div class="space-y-2 animate-fadeIn">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
            Loading FMS-SMS
          </h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            Preparing your dashboard...
          </p>
        </div>

        <!-- Progress dots -->
        <div class="flex items-center justify-center gap-2 mt-6">
          <span class="w-2 h-2 rounded-full bg-brand-600 animate-bounce" style="animation-delay: 0ms"></span>
          <span class="w-2 h-2 rounded-full bg-brand-600 animate-bounce" style="animation-delay: 150ms"></span>
          <span class="w-2 h-2 rounded-full bg-brand-600 animate-bounce" style="animation-delay: 300ms"></span>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const isLoading = ref(true)

const checkLoadingState = () => {
  if (userStore.isReady) {
    isLoading.value = false
  } else {
    requestAnimationFrame(checkLoadingState)
  }
}

onMounted(() => {
  checkLoadingState()
})
</script>

<style scoped>
/* Custom animations for FMS-SMS theme */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 0.5s ease-out;
}

/* Green theme colors */
.bg-primary {
  background-color: #16a34a;
}

.text-primary {
  color: #16a34a;
}

.border-primary {
  border-color: #16a34a;
}

.border-t-primary {
  border-top-color: #16a34a;
}

.bg-stroke {
  background-color: #e2e8f0;
}

.dark .bg-strokedark {
  background-color: #2e3a47;
}

.text-body {
  color: #64748b;
}

.dark .text-bodydark {
  color: #aeb7c0;
}

.bg-boxdark {
  background-color: #24303f;
}

.bg-warning {
  background-color: #fbbf24;
}

.text-warning {
  color: #f59e0b;
}

.bg-warning\/10 {
  background-color: rgba(251, 191, 36, 0.1);
}

.border-warning {
  border-color: #fbbf24;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

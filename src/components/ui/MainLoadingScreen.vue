<template>
  <div v-if="isLoading" class="fixed inset-0 z-50 flex items-center justify-center bg-white dark:bg-boxdark">
    <!-- Loading Container -->
    <div class="flex flex-col items-center justify-center space-y-6">
      <!-- Logo/Brand Area -->
      <div class="mb-4">
        <div class="flex items-center space-x-3">
          <!-- You can replace this with your actual logo -->
          <div class="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
            <svg class="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
            </svg>
          </div>
          <h1 class="text-2xl font-bold text-black dark:text-white">TailAdmin</h1>
        </div>
      </div>

      <!-- Loading Spinner -->
      <div class="relative">
        <div class="h-16 w-16 rounded-full border-4 border-stroke dark:border-strokedark"></div>
        <div class="absolute top-0 h-16 w-16 animate-spin rounded-full border-4 border-transparent border-t-primary"></div>
      </div>

      <!-- Loading Text -->
      <div class="text-center">
        <h2 class="text-lg font-semibold text-black dark:text-white mb-2">
          {{ loadingText }}
        </h2>
        <p class="text-sm text-body dark:text-bodydark max-w-xs">
          Please wait while we authenticate your session and load your dashboard.
        </p>
      </div>

      <!-- Progress Dots -->
      <div class="flex space-x-1">
        <div
          v-for="dot in 3"
          :key="dot"
          class="h-2 w-2 rounded-full bg-primary animate-pulse"
          :style="{ animationDelay: `${(dot - 1) * 0.2}s` }"
        ></div>
      </div>
    </div>

    <!-- Timeout Message -->
    <div
      v-if="showTimeoutMessage"
      class="absolute bottom-10 left-1/2 transform -translate-x-1/2 max-w-md mx-auto"
    >
      <div class="bg-warning/10 border border-warning rounded-lg p-4 text-center">
        <p class="text-sm text-warning mb-2">Taking longer than usual...</p>
        <button
          @click="handleRetry"
          class="text-xs text-primary hover:text-primary/80 underline"
        >
          Retry Connection
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'

// Props
interface Props {
  isLoading: boolean
  timeoutDuration?: number // in milliseconds, default 15000 (15 seconds)
  onRetry?: () => void
}

const props = withDefaults(defineProps<Props>(), {
  timeoutDuration: 15000,
  onRetry: () => {}
})

// Emits
const emit = defineEmits<{
  retry: []
  timeout: []
}>()

// Reactive data
const loadingText = ref('Authenticating...')
const showTimeoutMessage = ref(false)
const timeoutTimer = ref<number | null>(null)
const textTimer = ref<number | null>(null)

// Loading text rotation
const loadingTexts = [
  'Authenticating...',
  'Loading user data...',
  'Setting up dashboard...',
  'Almost ready...'
]
let textIndex = 0

// Methods
const rotateLoadingText = (): void => {
  textIndex = (textIndex + 1) % loadingTexts.length
  loadingText.value = loadingTexts[textIndex]
}

const handleRetry = (): void => {
  showTimeoutMessage.value = false
  resetTimers()
  startTimers()
  emit('retry')
  if (props.onRetry) {
    props.onRetry()
  }
}

const startTimers = (): void => {
  // Text rotation timer
  textTimer.value = setInterval(rotateLoadingText, 2000)

  // Timeout timer
  timeoutTimer.value = setTimeout(() => {
    showTimeoutMessage.value = true
    emit('timeout')
  }, props.timeoutDuration)
}

const resetTimers = (): void => {
  if (textTimer.value) {
    clearInterval(textTimer.value)
    textTimer.value = null
  }
  if (timeoutTimer.value) {
    clearTimeout(timeoutTimer.value)
    timeoutTimer.value = null
  }
}

// Lifecycle
onMounted(() => {
  if (props.isLoading) {
    startTimers()
  }
})

onUnmounted(() => {
  resetTimers()
})

// Watch for loading state changes
const isLoadingComputed = computed(() => props.isLoading)
let previousLoading = props.isLoading

// Manual watcher since we can't use watch in setup without importing it
const checkLoadingState = () => {
  if (isLoadingComputed.value !== previousLoading) {
    if (isLoadingComputed.value) {
      resetTimers()
      startTimers()
      showTimeoutMessage.value = false
      textIndex = 0
      loadingText.value = loadingTexts[0]
    } else {
      resetTimers()
    }
    previousLoading = isLoadingComputed.value
  }
  requestAnimationFrame(checkLoadingState)
}

onMounted(() => {
  checkLoadingState()
})
</script>

<style scoped>
/* Custom animations for TailAdmin theme */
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

/* Ensure consistent styling with TailAdmin theme */
.bg-primary {
  background-color: #3c50e0;
}

.text-primary {
  color: #3c50e0;
}

.border-primary {
  border-color: #3c50e0;
}

.border-t-primary {
  border-top-color: #3c50e0;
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
</style>

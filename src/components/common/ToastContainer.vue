<template>
  <teleport to="body">
    <div class="toast-container fixed top-5 right-5 z-[99999] flex flex-col gap-3 pointer-events-none max-w-md">
      <transition-group name="toast-list" @before-enter="beforeEnter" @enter="enter" @leave="leave">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="toast-item pointer-events-auto"
          :data-type="toast.type"
        >
          <div
            class="relative flex items-start gap-3.5 rounded-lg shadow-lg border backdrop-blur-sm transition-all duration-300 overflow-hidden"
            :class="getContainerClass(toast.type)"
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
          >
            <!-- Animated Border Bottom - Using inline style for animation -->
            <div
              v-if="toast.duration && toast.duration > 0"
              class="absolute bottom-0 left-0 h-1 animate-border"
              :class="getProgressBarClass(toast.type)"
              :style="getAnimationStyle(toast.duration)"
            ></div>

            <!-- Icon with background -->
            <div class="flex-shrink-0 mt-0.5 ml-4 mt-3.5">
              <div
                class="flex h-9 w-9 items-center justify-center rounded-lg"
                :class="getIconBgClass(toast.type)"
              >
                <component :is="getIcon(toast.type)" :class="getIconColorClass(toast.type)" />
              </div>
            </div>

            <!-- Message Content -->
            <div class="flex-1 py-3.5 pr-2">
              <div class="flex items-center gap-2 mb-1">
                <h5 class="text-sm font-semibold" :class="getTitleClass(toast.type)">
                  {{ getTitle(toast.type) }}
                </h5>
              </div>
              <p class="text-sm leading-relaxed" :class="getMessageClass(toast.type)">
                {{ toast.message }}
              </p>
            </div>

            <!-- Close Button -->
            <button
              type="button"
              class="flex-shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors mr-3 mt-3"
              :class="getCloseButtonClass(toast.type)"
              @click="removeToast(toast.id)"
              aria-label="Close notification"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      </transition-group>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { h, watch, nextTick } from 'vue'
import { useToast } from '@/composables/useToast'

const { toasts, remove } = useToast()

// Ensure toasts array is watched for reactivity
watch(() => toasts.length, async (newLength) => {
  if (newLength > 0) {
    await nextTick()
  }
}, { immediate: true })

const removeToast = (id: string) => {
  remove(id)
}

// Get animation style with inline CSS
const getAnimationStyle = (duration: number) => {
  return {
    width: '100%',
    animation: `toast-shrink ${duration}ms linear forwards`,
    willChange: 'width'
  }
}

// Animation hooks for smooth transitions
const beforeEnter = (el: Element) => {
  const element = el as HTMLElement
  element.style.opacity = '0'
  element.style.transform = 'translateX(100px) scale(0.95)'
}

const enter = (el: Element, done: () => void) => {
  const element = el as HTMLElement
  setTimeout(() => {
    element.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
    element.style.opacity = '1'
    element.style.transform = 'translateX(0) scale(1)'
  }, 10)
  setTimeout(done, 310)
}

const leave = (el: Element, done: () => void) => {
  const element = el as HTMLElement
  element.style.transition = 'all 0.25s cubic-bezier(0.4, 0, 1, 1)'
  element.style.opacity = '0'
  element.style.transform = 'translateX(100px) scale(0.9)'
  setTimeout(done, 260)
}

// Get title based on type
const getTitle = (type: string) => {
  const titles = {
    success: 'Success',
    error: 'Error',
    warning: 'Warning',
    info: 'Information'
  }
  return titles[type as keyof typeof titles] || 'Notification'
}

// TailAdmin theme classes
const getContainerClass = (type: string) => {
  const classes = {
    success: 'bg-white dark:bg-gray-dark border-l-4 border-t border-r border-b border-success-500 dark:border-success-600',
    error: 'bg-white dark:bg-gray-dark border-l-4 border-t border-r border-b border-error-500 dark:border-error-600',
    warning: 'bg-white dark:bg-gray-dark border-l-4 border-t border-r border-b border-warning-500 dark:border-warning-600',
    info: 'bg-white dark:bg-gray-dark border-l-4 border-t border-r border-b border-brand-500 dark:border-brand-600'
  }
  return classes[type as keyof typeof classes] || classes.info
}

const getIconBgClass = (type: string) => {
  const classes = {
    success: 'bg-success-50 dark:bg-success-950',
    error: 'bg-error-50 dark:bg-error-950',
    warning: 'bg-warning-50 dark:bg-warning-950',
    info: 'bg-brand-50 dark:bg-brand-950'
  }
  return classes[type as keyof typeof classes] || classes.info
}

const getIconColorClass = (type: string) => {
  const classes = {
    success: 'text-success-600 dark:text-success-400 w-5 h-5',
    error: 'text-error-600 dark:text-error-400 w-5 h-5',
    warning: 'text-warning-600 dark:text-warning-400 w-5 h-5',
    info: 'text-brand-600 dark:text-brand-400 w-5 h-5'
  }
  return classes[type as keyof typeof classes] || classes.info
}

const getTitleClass = (type: string) => {
  const classes = {
    success: 'text-success-700 dark:text-success-300',
    error: 'text-error-700 dark:text-error-300',
    warning: 'text-warning-700 dark:text-warning-300',
    info: 'text-brand-700 dark:text-brand-300'
  }
  return classes[type as keyof typeof classes] || classes.info
}

const getMessageClass = (type: string) => {
  const classes = {
    success: 'text-gray-600 dark:text-gray-400',
    error: 'text-gray-600 dark:text-gray-400',
    warning: 'text-gray-600 dark:text-gray-400',
    info: 'text-gray-600 dark:text-gray-400'
  }
  return classes[type as keyof typeof classes] || classes.info
}

const getCloseButtonClass = (type: string) => {
  const classes = {
    success: 'text-success-500 hover:bg-success-100 dark:hover:bg-success-900/50 dark:text-success-400',
    error: 'text-error-500 hover:bg-error-100 dark:hover:bg-error-900/50 dark:text-error-400',
    warning: 'text-warning-500 hover:bg-warning-100 dark:hover:bg-warning-900/50 dark:text-warning-400',
    info: 'text-brand-500 hover:bg-brand-100 dark:hover:bg-brand-900/50 dark:text-brand-400'
  }
  return classes[type as keyof typeof classes] || classes.info
}

const getProgressBarClass = (type: string) => {
  const classes = {
    success: 'bg-success-500 dark:bg-success-600',
    error: 'bg-error-500 dark:bg-error-600',
    warning: 'bg-warning-500 dark:bg-warning-600',
    info: 'bg-brand-500 dark:bg-brand-600'
  }
  return classes[type as keyof typeof classes] || classes.info
}

// TailAdmin styled icons
const getIcon = (type: string) => {
  const icons = {
    success: () =>
      h(
        'svg',
        {
          class: 'w-5 h-5',
          fill: 'none',
          stroke: 'currentColor',
          viewBox: '0 0 24 24',
          xmlns: 'http://www.w3.org/2000/svg'
        },
        [
          h('path', {
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            'stroke-width': '2',
            d: 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
          })
        ]
      ),
    error: () =>
      h(
        'svg',
        {
          class: 'w-5 h-5',
          fill: 'none',
          stroke: 'currentColor',
          viewBox: '0 0 24 24',
          xmlns: 'http://www.w3.org/2000/svg'
        },
        [
          h('path', {
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            'stroke-width': '2',
            d: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z'
          })
        ]
      ),
    warning: () =>
      h(
        'svg',
        {
          class: 'w-5 h-5',
          fill: 'none',
          stroke: 'currentColor',
          viewBox: '0 0 24 24',
          xmlns: 'http://www.w3.org/2000/svg'
        },
        [
          h('path', {
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            'stroke-width': '2',
            d: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z'
          })
        ]
      ),
    info: () =>
      h(
        'svg',
        {
          class: 'w-5 h-5',
          fill: 'none',
          stroke: 'currentColor',
          viewBox: '0 0 24 24',
          xmlns: 'http://www.w3.org/2000/svg'
        },
        [
          h('path', {
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            'stroke-width': '2',
            d: 'M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z'
          })
        ]
      )
  }
  return icons[type as keyof typeof icons] || icons.info
}
</script>

<style>
/* Global keyframes - NOT scoped so animation works properly */
@keyframes toast-shrink {
  from {
    width: 100%;
  }
  to {
    width: 0%;
  }
}
</style>

<style scoped>
/* Toast list animations */
.toast-list-move {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Animate border class */
.animate-border {
  will-change: width;
}

/* Ensure smooth stacking */
.toast-item {
  transform-origin: top right;
}

/* TailAdmin shadow enhancement */
.toast-item > div {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.dark .toast-item > div {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2);
}

/* Responsive sizing */
@media (max-width: 640px) {
  .toast-container {
    left: 1rem;
    right: 1rem;
    top: 1rem;
    max-width: calc(100vw - 2rem);
  }
}
</style>

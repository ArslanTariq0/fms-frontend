<template>
  <!--
    AppModal  –  shared shell for every modal in the app
    ────────────────────────────────────────────────────
    Slots
      default      body content
      header-icon  optional coloured icon before the title
      subtitle     small grey subtitle under the title
      footer       sticky action-button row

    Props
      title        header title text
      show         drives enter/leave transition
      maxWidth     Tailwind max-w-* class  (default: max-w-2xl)
      maxHeight    Tailwind max-h-* class  (default: max-h-[80vh])
      disabled     disables the ✕ / backdrop close while processing
      offsetRight  desktop sidebar offset  (lg: right: -112px)
      noPadding    removes default body padding (for full-bleed layouts)
      accentColor  tailwind color key for the icon badge  (default: blue)

    Events
      close
  -->
  <Teleport to="body">
    <div class="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">

      <!-- Backdrop -->
      <Transition
        enter-active-class="transition-opacity duration-300"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-200"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="show"
          class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm"
          @click="!disabled && $emit('close')"
        />
      </Transition>

      <!-- Card wrapper -->
      <div
        class="flex min-h-full items-center justify-center p-4 sm:p-6"
        :class="offsetRight ? 'lg:modal-offset' : ''"
      >
        <Transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="opacity-0 scale-95 translate-y-4"
          enter-to-class="opacity-100 scale-100 translate-y-0"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="opacity-100 scale-100 translate-y-0"
          leave-to-class="opacity-0 scale-95 translate-y-4"
        >
          <div
            v-if="show"
            class="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full overflow-hidden flex flex-col"
            :class="[maxWidth, maxHeight]"
          >

            <!-- ── Header ──────────────────────────────────────────────── -->
            <div
              class="sticky top-0 z-10 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 sm:px-6 sm:py-4 rounded-t-lg flex-shrink-0">
              <div class="flex items-center justify-between gap-3">

                <div class="flex items-center gap-3 min-w-0">
                  <!-- Icon badge -->
                  <div
                    v-if="$slots['header-icon']"
                    :class="`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-${accentColor}-100 dark:bg-${accentColor}-900/40`"
                  >
                    <slot name="header-icon" />
                  </div>

                  <div class="min-w-0">
                    <h3 class="text-lg font-semibold text-gray-900 dark:text-white truncate">
                      {{ title }}
                    </h3>
                    <p v-if="$slots.subtitle"
                       class="text-sm text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                      <slot name="subtitle" />
                    </p>
                  </div>
                </div>

                <!-- Close button -->
                <button
                  type="button"
                  @click="$emit('close')"
                  :disabled="disabled"
                  class="flex-shrink-0 p-1.5 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Close"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- ── Body ───────────────────────────────────────────────── -->
            <div
              class="flex-1 overflow-y-auto modal-scrollbar"
              :class="noPadding ? '' : 'p-4 sm:p-6'"
            >
              <slot />
            </div>

            <!-- ── Footer ─────────────────────────────────────────────── -->
            <div
              v-if="$slots.footer"
              class="flex-shrink-0 sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-3 sm:px-6 sm:py-4 rounded-b-lg"
            >
              <slot name="footer" />
            </div>

          </div>
        </Transition>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    show: boolean
    maxWidth?: string
    maxHeight?: string
    disabled?: boolean
    offsetRight?: boolean
    noPadding?: boolean
    accentColor?: string
  }>(),
  {
    maxWidth: 'max-w-2xl',
    maxHeight: 'max-h-[80vh]',
    accentColor: 'blue'
  }
)

defineEmits<{ close: [] }>()
</script>

<style scoped>
/* Desktop sidebar offset */
@media (min-width: 1024px) {
  .lg\:modal-offset {
    position: relative;
    right: -112px;
  }
}

/* Thin scrollbar inside modal body */
.modal-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.modal-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.modal-scrollbar::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 3px;
}

.modal-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}
</style>

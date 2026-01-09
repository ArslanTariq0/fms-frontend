<template>
  <transition name="fade">
    <div
      v-if="visible"
      class="fixed top-5 right-5 z-[999999999999] flex max-w-sm items-center rounded-lg bg-white px-4 py-3 shadow-lg border"
      :class="toastBorder"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <!-- Toast Message -->
      <div class="flex-1 text-gray-800 font-medium">
        {{ message }}
      </div>

      <!-- Close Button -->
      <button
        type="button"
        class="ml-3 inline-flex h-6 w-6 items-center justify-center rounded-full text-gray-500 hover:bg-gray-200 focus:outline-none"
        @click="closeToast"
      >
        ✕
      </button>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed } from "vue";

const visible = ref(false);
const message = ref("");
const type = ref("success");

const toastBorder = computed(() => {
  switch (type.value) {
    case "success":
      return "border-green-500";
    case "error":
      return "border-red-500";
    case "warning":
      return "border-yellow-500";
    default:
      return "border-blue-500";
  }
});

const showToast = (msg, toastType = "success") => {
  console.log("Toast triggered:", msg, toastType); 
  message.value = msg;
  type.value = toastType;
  visible.value = true;

  setTimeout(() => {
    visible.value = false;
  }, 4000);
};

const closeToast = () => {
  visible.value = false;
};

defineExpose({ showToast });
</script>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

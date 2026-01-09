<template>
  <ThemeProvider>
    <div v-if="appLoading" class="app-loading">
      <!-- Enhanced loading spinner -->
      <div class="loading-container">
        <div class="loading-spinner"></div>
        <div class="loading-text">Loading your dashboard...</div>
      </div>
    </div>
    <SidebarProvider v-else>
      <RouterView />
     
    </SidebarProvider>
     <ToastContainer />
  </ThemeProvider>
</template>

<script setup lang="ts">
import ThemeProvider from './components/layout/ThemeProvider.vue'
import SidebarProvider from './components/layout/SidebarProvider.vue'

import { ref, onMounted } from 'vue'

import { provide } from "vue";
import ToastContainer from '@/components/common/ToastContainer.vue'
import { useUserStore } from '@/stores/user'
const userStore = useUserStore()
const appLoading = ref(false)
const toastRef = ref(null);
provide("toast", toastRef);
// onMounted(async () => {
//   try {
//     // Ensure user store is initialized
//     await userStore.initializeAuth()

//     // Wait for any pending auth operations to complete
//     while (userStore.isLoading) {
//       await new Promise(resolve => setTimeout(resolve, 50))
//     }


//   } catch (error) {
//     console.error('Failed to initialize app:', error)
//   } finally {
//     // Small delay to prevent flash
//     setTimeout(() => {
//       appLoading.value = false
//     }, 100)
//   }
// })
</script>

<style scoped>
.app-loading {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.loading-container {
  text-align: center;
  color: white;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
  margin: 0 auto 20px;
}

.loading-text {
  font-size: 18px;
  font-weight: 500;
  opacity: 0.9;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 0.9;
  }
  50% {
    opacity: 0.6;
  }
}
</style>
 
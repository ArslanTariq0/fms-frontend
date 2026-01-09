// main.ts
import './assets/main.css'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'jsvectormap/dist/jsvectormap.css'
import 'flatpickr/dist/flatpickr.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import VueApexCharts from 'vue3-apexcharts'
import { createPinia } from 'pinia'

// Permission system imports
import PermissionDirective from '@/directives/permission.ts'
import PermissionComponent from '@/components/common/PermissionComponent.vue'

async function initializeApp() {
  try {
    const app = createApp(App)
    const pinia = createPinia()

    // Initialize Pinia first
    app.use(pinia)

    // Register permission system
    app.use(PermissionDirective)
    app.component('PermissionComponent', PermissionComponent)

    // Add router and other plugins
    app.use(router)
    app.component('apexchart', VueApexCharts)

    // Mount the app
    app.mount('#app')

    console.log('App initialized successfully')
  } catch (error) {
    console.error('Failed to initialize application:', error)
    // Show a basic error message to user
    document.body.innerHTML = `
      <div style="display: flex; justify-content: center; align-items: center; height: 100vh; font-family: Arial, sans-serif;">
        <div style="text-align: center; color: #ef4444;">
          <h1>Application Failed to Load</h1>
          <p>Please refresh the page or contact support if the problem persists.</p>
          <pre style="background: #f3f4f6; padding: 20px; border-radius: 8px; text-align: left; max-width: 600px; overflow: auto;">${error}</pre>
        </div>
      </div>
    `
  }
}

initializeApp()

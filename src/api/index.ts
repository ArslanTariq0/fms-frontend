// src\api\index.ts
import axios from 'axios'
import type { DjangoValidationError, ApiError } from '@/types/errors'
import { useUserStore } from '@/stores/user.ts'
// Create axios instance with base URL from environment variables
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000', // Default to Django's default port
  headers: {
    'Content-Type': 'application/json',
  },
})

// Debugging: print runtime baseURL so we can see where requests will go
try {
  // eslint-disable-next-line no-console
  console.debug('[api] import.meta.env.VITE_API_BASE_URL =', import.meta.env.VITE_API_BASE_URL)
  // eslint-disable-next-line no-console
  console.debug('[api] api.defaults.baseURL =', (api as any).defaults?.baseURL)
} catch (e) {
  // ignore in non-browser environments
}

// Request interceptor to add auth token to requests
api.interceptors.request.use(
  (config) => {
    // Debug each request full url
    try {
      const base = (api as any).defaults?.baseURL || ''
      const full = config.url?.startsWith('http') ? config.url : `${base.replace(/\/$/, '')}${config.url?.startsWith('/') ? '' : '/'}${config.url}`
      // eslint-disable-next-line no-console
      console.debug('[api] Request ->', config.method?.toUpperCase(), full)
    } catch (e) {
      // ignore
    }
    // Add X-Tenant-ID header from user data in localStorage
    const userData = localStorage.getItem('user')
    if (userData) {
      try {
        const user = JSON.parse(userData)
        if (user.tenant_id) {
          config.headers['X-Tenant-ID'] = user.tenant_id
        }
      } catch (error) {
        console.error('Failed to parse user data from localStorage:', error)
      }
    }

    const token = localStorage.getItem('access')
    if (token) {
      config.headers.Authorization = `Bearer ${token}` // Django uses "Token" prefix
    }


    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle common responses
// api.interceptors.response.use(
//   (response) => response,
//   async (error: unknown) => {
//     const err = error as ApiError
//     const userStore = useUserStore()

//     if (err.response?.status === 401) {
//       await userStore.logout()
//       window.location.href = '/signin'
//     }

//     // Convert Django validation errors to more readable format
//     if (err.response?.status === 400 && err.response.data) {
//       // const data = err.response.data as DjangoValidationError
//       return Promise.reject(err)
//       // console.log(data)
//       // if (data.non_field_errors) {
//       //   return Promise.reject(new Error(data.non_field_errors.join(', ')))
//       // }
//       // return Promise.reject(new Error('Validation error'))
//     }

//     return Promise.reject(error)
//   }
// )
// Response interceptor to handle common responses
api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    const err = error as ApiError
    const userStore = useUserStore()

    if (err.response?.status === 401) {

      const currentPath = window.location.pathname
      const isSigninPage = currentPath === '/signin' || currentPath.includes('signin')


      if (!isSigninPage) {
        await userStore.logout()
        window.location.href = '/signin'
      }

    }


    return Promise.reject(error)
  }
)
export default api

<template>
  <div class="relative" ref="dropdownRef">
    <button
      class="relative flex items-center justify-center text-gray-500 transition-colors bg-white border border-gray-200 rounded-full hover:text-dark-900 h-11 w-11 hover:bg-gray-100 hover:text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
      @click="toggleDropdown"
    >
      <span
        :class="{ hidden: !hasUnread, flex: hasUnread }"
        class="absolute right-0 top-0.5 z-1 h-2 w-2 rounded-full bg-orange-400"
      >
        <span
          class="absolute inline-flex w-full h-full bg-orange-400 rounded-full opacity-75 -z-1 animate-ping"
        ></span>
      </span>
      <svg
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
          d="M10.75 2.29248C10.75 1.87827 10.4143 1.54248 10 1.54248C9.58583 1.54248 9.25004 1.87827 9.25004 2.29248V2.83613C6.08266 3.20733 3.62504 5.9004 3.62504 9.16748V14.4591H3.33337C2.91916 14.4591 2.58337 14.7949 2.58337 15.2091C2.58337 15.6234 2.91916 15.9591 3.33337 15.9591H4.37504H15.625H16.6667C17.0809 15.9591 17.4167 15.6234 17.4167 15.2091C17.4167 14.7949 17.0809 14.4591 16.6667 14.4591H16.375V9.16748C16.375 5.9004 13.9174 3.20733 10.75 2.83613V2.29248ZM14.875 14.4591V9.16748C14.875 6.47509 12.6924 4.29248 10 4.29248C7.30765 4.29248 5.12504 6.47509 5.12504 9.16748V14.4591H14.875ZM8.00004 17.7085C8.00004 18.1228 8.33583 18.4585 8.75004 18.4585H11.25C11.6643 18.4585 12 18.1228 12 17.7085C12 17.2943 11.6643 16.9585 11.25 16.9585H8.75004C8.33583 16.9585 8.00004 17.2943 8.00004 17.7085Z"
          fill=""
        />
      </svg>
    </button>

    <!-- Dropdown Start -->
    <div
      v-if="dropdownOpen"
      class="absolute -right-[240px] mt-[17px] flex h-[480px] w-[350px] flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark sm:w-[361px] lg:right-0"
    >
      <div
        class="flex items-center justify-between pb-3 mb-3 border-b border-gray-100 dark:border-gray-800"
      >
        <h5 class="text-lg font-semibold text-gray-800 dark:text-white/90">
          Notifications
          <span v-if="unreadCount > 0" class="ml-2 text-sm font-normal text-gray-500">
            ({{ unreadCount }} unread)
          </span>
        </h5>

        <div class="flex items-center gap-2">
          <button
            v-if="unreadCount > 0"
            @click="markAllAsRead"
            class="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            title="Mark all as read"
          >
            Mark all read
          </button>
          <button @click="closeDropdown" class="text-gray-500 dark:text-gray-400">
            <svg
              class="fill-current"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M6.21967 7.28131C5.92678 6.98841 5.92678 6.51354 6.21967 6.22065C6.51256 5.92775 6.98744 5.92775 7.28033 6.22065L11.999 10.9393L16.7176 6.22078C17.0105 5.92789 17.4854 5.92788 17.7782 6.22078C18.0711 6.51367 18.0711 6.98855 17.7782 7.28144L13.0597 12L17.7782 16.7186C18.0711 17.0115 18.0711 17.4863 17.7782 17.7792C17.4854 18.0721 17.0105 18.0721 16.7176 17.7792L11.999 13.0607L7.28033 17.7794C6.98744 18.0722 6.51256 18.0722 6.21967 17.7794C5.92678 17.4865 5.92678 17.0116 6.21967 16.7187L10.9384 12L6.21967 7.28131Z"
                fill=""
              />
            </svg>
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex items-center justify-center h-full">
        <div class="w-8 h-8 border-4 border-gray-300 rounded-full border-t-blue-600 animate-spin"></div>
      </div>

      <!-- Empty State -->
      <div v-else-if="notifications.length === 0" class="flex flex-col items-center justify-center h-full text-gray-500">
        <svg class="w-16 h-16 mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        <p class="text-sm">No notifications yet</p>
      </div>

      <!-- Notifications List -->
      <ul v-else class="flex flex-col h-auto overflow-y-auto custom-scrollbar">
        <li
          v-for="notification in notifications"
          :key="notification.id"
          @click="handleItemClick(notification)"
          class="cursor-pointer"
        >
          <div
            class="flex gap-3 rounded-lg border-b border-gray-100 p-3 px-4.5 py-3 transition-colors"
            :class="[
              notification.is_read
                ? 'hover:bg-gray-50 dark:hover:bg-white/5'
                : 'bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/30',
            ]"
          >
            <!-- Priority Indicator -->
            <div class="flex items-start flex-shrink-0 pt-1">
              <span
                class="w-2 h-2 rounded-full"
                :class="getPriorityClass(notification.priority)"
              ></span>
            </div>

            <div class="flex-1 min-w-0">
              <h6
                class="mb-1 text-sm font-medium text-gray-800 truncate dark:text-white/90"
                :class="{ 'font-semibold': !notification.is_read }"
              >
                {{ notification.title }}
              </h6>

              <p class="mb-2 text-xs text-gray-600 line-clamp-2 dark:text-gray-400">
                {{ notification.message }}
              </p>

              <div class="flex items-center gap-2 text-gray-500 text-theme-xs dark:text-gray-400">
                <span class="px-1 py-0.5 text-xs rounded bg-gray-100 dark:bg-gray-800">
                  {{ notification.category }}
                </span>
                <span class="w-1 h-1 bg-gray-400 rounded-full"></span>
                <span>{{ notification.time_ago }}</span>
              </div>
            </div>

            <!-- Mark as read/unread button -->
            <button
              @click.stop="toggleReadStatus(notification)"
              class="flex-shrink-0 p-1 text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-300"
              :title="notification.is_read ? 'Mark as unread' : 'Mark as read'"
            >
              <svg
                v-if="notification.is_read"
                class="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-1.14.76a2 2 0 01-2.22 0l-1.14-.76"
                />
              </svg>
              <svg v-else class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
              </svg>
            </button>
          </div>
        </li>
      </ul>

      <router-link
        to="/notifications"
        class="mt-3 flex justify-center rounded-lg border border-gray-300 bg-white p-3 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
        @click="handleViewAllClick"
      >
        View All Notifications
      </router-link>
    </div>
    <!-- Dropdown End -->
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, inject } from 'vue'
import { RouterLink } from 'vue-router'
import { NotificationService } from '@/services/NotificationService'

const dropdownRef = ref<HTMLElement | null>(null)
const dropdownOpen = ref(false)
const notifications = ref<Notification[]>([])
const loading = ref(false)
const unreadCount = ref(0)

const toast = inject('toast') as any

const hasUnread = computed(() => unreadCount.value > 0)

const getPriorityClass = (priority: string) => {
  const classes = {
    low: 'bg-gray-400',
    medium: 'bg-blue-500',
    high: 'bg-orange-500',
    urgent: 'bg-red-500',
  }
  return classes[priority as keyof typeof classes] || 'bg-gray-400'
}

const loadNotifications = async () => {
  loading.value = true
  try {
    const data = await NotificationService.getUnread(50)
    notifications.value = data
    unreadCount.value = data.filter((n) => !n.is_read).length
  } catch (error) {
    console.error('Failed to load notifications:', error)
    toast?.value?.show({
      type: 'error',
      message: 'Failed to load notifications',
    })
  } finally {
    loading.value = false
  }
}

const toggleDropdown = () => {
  dropdownOpen.value = !dropdownOpen.value
  if (dropdownOpen.value && notifications.value.length === 0) {
    // loadNotifications()
  }
}

const closeDropdown = () => {
  dropdownOpen.value = false
}

const handleItemClick = async (notification: Notification) => {
  if (!notification.is_read) {
    await toggleReadStatus(notification)
  }
}

const toggleReadStatus = async (notification: Notification) => {
  try {
    if (notification.is_read) {
      await NotificationService.markAsUnread(notification.id)
      notification.is_read = false
      notification.read_at = null
      unreadCount.value++
    } else {
      await NotificationService.markAsRead(notification.id)
      notification.is_read = true
      notification.read_at = new Date().toISOString()
      unreadCount.value--
    }
  } catch (error) {
    console.error('Failed to update notification status:', error)
    toast?.value?.show({
      type: 'error',
      message: 'Failed to update notification',
    })
  }
}

const markAllAsRead = async () => {
  try {
    await NotificationService.markMultipleAsRead({ mark_all: true })
    notifications.value.forEach((n) => {
      n.is_read = true
      n.read_at = new Date().toISOString()
    })
    unreadCount.value = 0
    toast?.value?.show({
      type: 'success',
      message: 'All notifications marked as read',
    })
  } catch (error) {
    console.error('Failed to mark all as read:', error)
    toast?.value?.show({
      type: 'error',
      message: 'Failed to mark notifications as read',
    })
  }
}

const handleViewAllClick = (event: Event) => {
  closeDropdown()
}

const handleClickOutside = (event: MouseEvent) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    closeDropdown()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  // Load initial unread count
  // loadNotifications()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 3px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb {
  background: #4b5563;
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #6b7280;
}
</style>

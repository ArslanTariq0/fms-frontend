<template>
  <div class="relative" ref="dropdownRef">

    <!-- ── Bell Button ── -->
    <button
      @click="toggleDropdown"
      :class="[
        'relative flex items-center justify-center h-11 w-11 rounded-full border transition-all duration-200',
        'text-gray-500 bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700',
        'dark:bg-gray-900 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white',
        dropdownOpen ? 'bg-gray-50 dark:bg-gray-800 ring-2 ring-blue-500/20' : '',
      ]"
    >
      <span
        v-if="unreadCount > 0"
        class="absolute -top-1 -right-1 z-10 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center leading-none select-none ring-2 ring-white dark:ring-gray-900"
      >
        {{ unreadCount > 99 ? '99+' : unreadCount }}
      </span>
      <svg
        :class="['fill-current transition-transform', unreadCount > 0 ? 'animate-bell' : '']"
        width="20" height="20" viewBox="0 0 20 20"
      >
        <path fill-rule="evenodd" clip-rule="evenodd"
          d="M10.75 2.29248C10.75 1.87827 10.4143 1.54248 10 1.54248C9.58583 1.54248 9.25004 1.87827 9.25004 2.29248V2.83613C6.08266 3.20733 3.62504 5.9004 3.62504 9.16748V14.4591H3.33337C2.91916 14.4591 2.58337 14.7949 2.58337 15.2091C2.58337 15.6234 2.91916 15.9591 3.33337 15.9591H4.37504H15.625H16.6667C17.0809 15.9591 17.4167 15.6234 17.4167 15.2091C17.4167 14.7949 17.0809 14.4591 16.6667 14.4591H16.375V9.16748C16.375 5.9004 13.9174 3.20733 10.75 2.83613V2.29248ZM14.875 14.4591V9.16748C14.875 6.47509 12.6924 4.29248 10 4.29248C7.30765 4.29248 5.12504 6.47509 5.12504 9.16748V14.4591H14.875ZM8.00004 17.7085C8.00004 18.1228 8.33583 18.4585 8.75004 18.4585H11.25C11.6643 18.4585 12 18.1228 12 17.7085C12 17.2943 11.6643 16.9585 11.25 16.9585H8.75004C8.33583 16.9585 8.00004 17.2943 8.00004 17.7085Z"
        />
      </svg>
    </button>

    <!-- ── Panel ── -->
    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-2 scale-[0.97]"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 translate-y-2 scale-[0.97]"
    >
      <div
        v-if="dropdownOpen"
        class="absolute right-0 mt-2 w-[420px] flex flex-col bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl overflow-hidden origin-top-right"
        style="max-height: 580px"
      >

        <!-- ── Header ── -->
        <div class="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <div class="flex items-center gap-2.5">
            <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <svg class="w-4 h-4 text-blue-600 dark:text-blue-400 fill-current" viewBox="0 0 20 20">
                <path fill-rule="evenodd" clip-rule="evenodd"
                  d="M10.75 2.29248C10.75 1.87827 10.4143 1.54248 10 1.54248C9.58583 1.54248 9.25004 1.87827 9.25004 2.29248V2.83613C6.08266 3.20733 3.62504 5.9004 3.62504 9.16748V14.4591H3.33337C2.91916 14.4591 2.58337 14.7949 2.58337 15.2091C2.58337 15.6234 2.91916 15.9591 3.33337 15.9591H4.37504H15.625H16.6667C17.0809 15.9591 17.4167 15.6234 17.4167 15.2091C17.4167 14.7949 17.0809 14.4591 16.6667 14.4591H16.375V9.16748C16.375 5.9004 13.9174 3.20733 10.75 2.83613V2.29248ZM14.875 14.4591V9.16748C14.875 6.47509 12.6924 4.29248 10 4.29248C7.30765 4.29248 5.12504 6.47509 5.12504 9.16748V14.4591H14.875ZM8.00004 17.7085C8.00004 18.1228 8.33583 18.4585 8.75004 18.4585H11.25C11.6643 18.4585 12 18.1228 12 17.7085C12 17.2943 11.6643 16.9585 11.25 16.9585H8.75004C8.33583 16.9585 8.00004 17.2943 8.00004 17.7085Z"/>
              </svg>
            </div>
            <div>
              <h5 class="text-sm font-semibold text-gray-900 dark:text-white leading-none">Stock Alerts</h5>
              <p class="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 leading-none">
                {{ unreadCount > 0 ? `${unreadCount} unread alert${unreadCount > 1 ? 's' : ''}` : 'All caught up' }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              v-if="unreadCount > 0"
              @click="markAllAsRead"
              :disabled="markingAll"
              class="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors disabled:opacity-40"
            >
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/>
              </svg>
              {{ markingAll ? 'Marking…' : 'Mark all read' }}
            </button>
            <button
              @click="closeDropdown"
              class="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-300 dark:hover:bg-gray-800 transition-colors"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- ── Urgency Summary Strip ── -->
        <div
          v-if="!loading && notifications.length > 0"
          class="flex items-center gap-2 px-4 py-2 bg-gray-50 dark:bg-gray-800/60 border-b border-gray-100 dark:border-gray-800 shrink-0"
        >
          <span class="text-[10px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500 mr-1">Filter:</span>
          <!-- All -->
          <button
            @click="typeFilter = 'all'"
            :class="[
              'px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
              typeFilter === 'all'
                ? 'bg-gray-800 text-white dark:bg-gray-200 dark:text-gray-900'
                : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:border-gray-300',
            ]"
          >All</button>
          <!-- Expired -->
          <button
            v-if="typeCounts.expired > 0"
            @click="typeFilter = 'EXPIRY_EXPIRED'"
            :class="[
              'flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
              typeFilter === 'EXPIRY_EXPIRED'
                ? 'bg-gray-700 text-white dark:bg-gray-300 dark:text-gray-900'
                : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:border-gray-400',
            ]"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-gray-400"></span>
            Expired
            <span class="font-bold">{{ typeCounts.expired }}</span>
          </button>
          <!-- Critical -->
          <button
            v-if="typeCounts.critical > 0"
            @click="typeFilter = 'EXPIRY_CRITICAL'"
            :class="[
              'flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
              typeFilter === 'EXPIRY_CRITICAL'
                ? 'bg-red-600 text-white'
                : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30',
            ]"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            Critical
            <span class="font-bold">{{ typeCounts.critical }}</span>
          </button>
          <!-- Warning -->
          <button
            v-if="typeCounts.warning > 0"
            @click="typeFilter = 'EXPIRY_WARNING'"
            :class="[
              'flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
              typeFilter === 'EXPIRY_WARNING'
                ? 'bg-amber-500 text-white'
                : 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/30',
            ]"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            Warning
            <span class="font-bold">{{ typeCounts.warning }}</span>
          </button>
        </div>

        <!-- ── Tabs ── -->
        <div class="flex gap-1 px-2 pt-1.5 pb-0 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <button
            v-for="tab in tabs" :key="tab.key"
            @click="switchTab(tab.key)"
            :class="[
              'flex-1 flex items-center justify-center gap-1.5 pb-2 pt-1 px-3 text-xs font-medium rounded-t-md transition-all duration-150 border-b-2',
              activeTab === tab.key
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            ]"
          >
            {{ tab.label }}
            <span
              v-if="tab.key === 'unread' && unreadCount > 0"
              class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500 text-white"
            >
              {{ unreadCount }}
            </span>
          </button>
        </div>

        <!-- ── Skeleton Loading ── -->
        <div v-if="loading" class="flex-1 overflow-hidden divide-y divide-gray-50 dark:divide-gray-800">
          <div v-for="i in 3" :key="i" class="flex gap-3 px-5 py-4 animate-pulse">
            <div class="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0"></div>
            <div class="flex-1 space-y-2 pt-0.5">
              <div class="flex justify-between items-center gap-3">
                <div class="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-2/5"></div>
                <div class="h-4 bg-gray-100 dark:bg-gray-800 rounded-full w-16"></div>
              </div>
              <div class="h-2.5 bg-gray-100 dark:bg-gray-800 rounded w-3/5"></div>
              <div class="h-2.5 bg-gray-100 dark:bg-gray-800 rounded w-full"></div>
              <div class="flex justify-between mt-1">
                <div class="h-2 bg-gray-100 dark:bg-gray-800 rounded w-1/4"></div>
                <div class="h-5 bg-gray-100 dark:bg-gray-800 rounded-lg w-20"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- ── Empty State ── -->
        <div
          v-else-if="displayedNotifications.length === 0"
          class="flex-1 flex flex-col items-center justify-center py-12 px-8 text-center"
        >
          <div class="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
            <svg class="w-7 h-7 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
          </div>
          <p class="text-sm font-semibold text-gray-600 dark:text-gray-300">
            {{ activeTab === 'unread' ? "You're all caught up!" : 'No alerts found' }}
          </p>
          <p class="text-xs text-gray-400 dark:text-gray-500 mt-1 leading-relaxed">
            {{ activeTab === 'unread'
              ? 'No new stock alerts to review.'
              : typeFilter !== 'all'
                ? 'Try switching to "All" to see every alert.'
                : 'Stock expiry alerts will appear here automatically.' }}
          </p>
          <button
            v-if="typeFilter !== 'all'"
            @click="typeFilter = 'all'"
            class="mt-3 text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >Clear filter</button>
        </div>

        <!-- ── Notifications List ── -->
        <ul v-else class="overflow-y-auto custom-scrollbar flex-1">
          <li
            v-for="n in displayedNotifications"
            :key="n.id"
            class="relative group transition-colors duration-150"
            :class="getRowBg(n)"
          >
            <!-- Urgency accent bar -->
            <div class="absolute left-0 top-0 bottom-0 w-[3px]" :class="getTypeAccentClass(n.notification_type)"></div>

            <div class="flex gap-3 pl-5 pr-4 py-3.5">

              <!-- Icon -->
              <div class="shrink-0 w-9 h-9 rounded-full flex items-center justify-center mt-0.5" :class="getTypeIconBg(n.notification_type)">
                <svg v-if="n.notification_type === 'EXPIRY_CRITICAL'"
                  class="w-[17px] h-[17px] text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                </svg>
                <svg v-else-if="n.notification_type === 'EXPIRY_EXPIRED'"
                  class="w-[17px] h-[17px] text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/>
                </svg>
                <svg v-else
                  class="w-[17px] h-[17px] text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                </svg>
              </div>

              <!-- Content -->
              <div class="flex-1 min-w-0">

                <!-- Row 1: Product name + days-left badge -->
                <div class="flex items-start justify-between gap-2">
                  <p
                    class="text-sm leading-snug truncate"
                    :class="n.is_read
                      ? 'font-medium text-gray-700 dark:text-gray-300'
                      : 'font-semibold text-gray-900 dark:text-white'"
                  >
                    {{ n.purchase_item_product ?? 'Stock Alert' }}
                  </p>
                  <span
                    v-if="n.expiry_date"
                    class="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap"
                    :class="getDaysLeftBadgeClass(n.expiry_date)"
                  >
                    {{ formatDaysLeft(getDaysLeft(n.expiry_date)) }}
                  </span>
                </div>

                <!-- Row 2: Expiry date + type label -->
                <div class="flex items-center gap-1.5 mt-0.5">
                  <svg v-if="n.expiry_date" class="w-3 h-3 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                  </svg>
                  <span class="text-xs text-gray-500 dark:text-gray-400">
                    {{ n.expiry_date ? `Expires ${formatDate(n.expiry_date)}` : n.title }}
                  </span>
                  <span class="w-[3px] h-[3px] rounded-full bg-gray-300 dark:bg-gray-600 shrink-0"></span>
                  <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0" :class="getTypeBadgeClass(n.notification_type)">
                    {{ getTypeLabel(n.notification_type) }}
                  </span>
                  <!-- Stale unread indicator -->
                  <span
                    v-if="!n.is_read && isStale(n.created_at)"
                    class="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400 shrink-0"
                  >Overdue</span>
                </div>

                <!-- Row 3: Footer — time + action -->
                <div class="flex items-center justify-between gap-2 mt-2">
                  <div class="flex items-center gap-1.5">
                    <span class="text-[10px] text-gray-400 dark:text-gray-500 tabular-nums">{{ timeAgo(n.created_at) }}</span>
                    <span v-if="!n.is_read" class="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></span>
                  </div>
                  <button
                    @click.stop="handleViewPurchase(n)"
                    class="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 dark:hover:bg-blue-900/20 dark:hover:border-blue-700 dark:hover:text-blue-400"
                  >
                    View Purchase
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                    </svg>
                  </button>
                </div>

              </div>
            </div>

            <!-- Divider -->
            <div class="h-px bg-gray-100 dark:bg-gray-800 mx-5"></div>
          </li>
        </ul>

        <!-- ── Load More ── -->
        <div v-if="hasMore && !loading" class="shrink-0 px-4 py-3 border-t border-gray-100 dark:border-gray-800">
          <button
            @click="loadMore"
            :disabled="loadingMore"
            class="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors disabled:opacity-50"
          >
            <svg v-if="loadingMore" class="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            {{ loadingMore ? 'Loading…' : 'Load more alerts' }}
          </button>
        </div>

      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { NotificationService } from '@/services/NotificationService'
import type { Notification } from '@/services/NotificationService'

const router = useRouter()

// ── State ──────────────────────────────────────────────────────────────────────
const dropdownRef   = ref<HTMLElement | null>(null)
const dropdownOpen  = ref(false)
const loading       = ref(false)
const loadingMore   = ref(false)
const markingAll    = ref(false)
const notifications = ref<Notification[]>([])
const unreadCount   = ref(0)
const activeTab     = ref<'all' | 'unread'>('all')
const typeFilter    = ref<'all' | 'EXPIRY_EXPIRED' | 'EXPIRY_CRITICAL' | 'EXPIRY_WARNING'>('all')
const currentPage   = ref(1)
const hasMore       = ref(false)
let   pollInterval: ReturnType<typeof setInterval> | null = null

const tabs = [
  { key: 'all'    as const, label: 'All'    },
  { key: 'unread' as const, label: 'Unread' },
]

// ── Urgency order (EXPIRED first → CRITICAL → WARNING) ────────────────────────
function urgencyOrder(type: string): number {
  if (type === 'EXPIRY_EXPIRED')  return 0
  if (type === 'EXPIRY_CRITICAL') return 1
  return 2
}

// ── Sorted + filtered list ─────────────────────────────────────────────────────
const displayedNotifications = computed(() => {
  let list = notifications.value
  if (typeFilter.value !== 'all') {
    list = list.filter(n => n.notification_type === typeFilter.value)
  }
  return [...list].sort((a, b) => {
    const urgencyDiff = urgencyOrder(a.notification_type) - urgencyOrder(b.notification_type)
    if (urgencyDiff !== 0) return urgencyDiff
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })
})

// ── Counts by type (from loaded data) ─────────────────────────────────────────
const typeCounts = computed(() => ({
  expired:  notifications.value.filter(n => n.notification_type === 'EXPIRY_EXPIRED').length,
  critical: notifications.value.filter(n => n.notification_type === 'EXPIRY_CRITICAL').length,
  warning:  notifications.value.filter(n => n.notification_type === 'EXPIRY_WARNING').length,
}))

// ── Type styling helpers ───────────────────────────────────────────────────────
function getTypeAccentClass(type: string) {
  if (type === 'EXPIRY_CRITICAL') return 'bg-red-500'
  if (type === 'EXPIRY_EXPIRED')  return 'bg-gray-500'
  return 'bg-amber-400'
}

function getTypeIconBg(type: string) {
  if (type === 'EXPIRY_CRITICAL') return 'bg-red-100 dark:bg-red-900/30'
  if (type === 'EXPIRY_EXPIRED')  return 'bg-gray-200 dark:bg-gray-700'
  return 'bg-amber-100 dark:bg-amber-900/30'
}

function getTypeBadgeClass(type: string) {
  if (type === 'EXPIRY_CRITICAL') return 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
  if (type === 'EXPIRY_EXPIRED')  return 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
  return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
}

function getTypeLabel(type: string) {
  if (type === 'EXPIRY_CRITICAL') return 'Critical'
  if (type === 'EXPIRY_EXPIRED')  return 'Expired'
  return 'Warning'
}

function getRowBg(n: Notification) {
  if (n.notification_type === 'EXPIRY_EXPIRED') {
    return n.is_read
      ? 'bg-white dark:bg-gray-900 hover:bg-gray-50/80 dark:hover:bg-gray-800/50'
      : 'bg-gray-50/60 dark:bg-gray-800/40 hover:bg-gray-100/60 dark:hover:bg-gray-800/60'
  }
  if (n.notification_type === 'EXPIRY_CRITICAL') {
    return n.is_read
      ? 'bg-white dark:bg-gray-900 hover:bg-gray-50/80 dark:hover:bg-gray-800/50'
      : 'bg-red-50/30 dark:bg-red-950/15 hover:bg-red-50/60 dark:hover:bg-red-950/25'
  }
  return n.is_read
    ? 'bg-white dark:bg-gray-900 hover:bg-gray-50/80 dark:hover:bg-gray-800/50'
    : 'bg-amber-50/20 dark:bg-amber-950/10 hover:bg-amber-50/40 dark:hover:bg-amber-950/20'
}

// ── Days-left helpers ─────────────────────────────────────────────────────────
function getDaysLeft(expiryDate: string | null): number | null {
  if (!expiryDate) return null
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const expiry = new Date(expiryDate); expiry.setHours(0, 0, 0, 0)
  return Math.floor((expiry.getTime() - today.getTime()) / 86_400_000)
}

function formatDaysLeft(days: number | null): string {
  if (days === null) return ''
  if (days <= 0)  return 'EXPIRED'
  if (days === 1) return '1 day left'
  return `${days} days left`
}

function getDaysLeftBadgeClass(expiryDate: string | null): string {
  const days = getDaysLeft(expiryDate)
  if (days === null) return ''
  if (days <= 0)     return 'bg-gray-800 text-white dark:bg-gray-200 dark:text-gray-900'
  if (days <= 7)     return 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
  if (days <= 30)    return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
  return 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
}

// ── Date / time helpers ───────────────────────────────────────────────────────
function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1)  return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)  return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7)  return `${days}d ago`
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function isStale(iso: string): boolean {
  return Date.now() - new Date(iso).getTime() > 48 * 60 * 60 * 1000
}

// ── API calls ─────────────────────────────────────────────────────────────────
async function fetchUnreadCount() {
  try {
    unreadCount.value = await NotificationService.getUnreadCount()
  } catch { /* badge stays stale */ }
}

async function fetchNotifications(page = 1) {
  if (page === 1) loading.value = true
  else            loadingMore.value = true
  try {
    const params = activeTab.value === 'unread' ? { is_read: false, page } : { page }
    const res    = await NotificationService.getAll(params)
    notifications.value = page === 1 ? res.results : [...notifications.value, ...res.results]
    hasMore.value     = !!res.next
    currentPage.value = page
  } catch (err) {
    console.error('Failed to load notifications', err)
  } finally {
    loading.value     = false
    loadingMore.value = false
  }
}

// ── Toggle / tabs / pagination ────────────────────────────────────────────────
function toggleDropdown() {
  dropdownOpen.value = !dropdownOpen.value
  if (dropdownOpen.value) {
    activeTab.value   = 'all'
    typeFilter.value  = 'all'
    currentPage.value = 1
    fetchNotifications(1)
  }
}

function closeDropdown() { dropdownOpen.value = false }

function switchTab(tab: 'all' | 'unread') {
  if (activeTab.value === tab) return
  activeTab.value   = tab
  typeFilter.value  = 'all'
  currentPage.value = 1
  fetchNotifications(1)
}

function loadMore() { fetchNotifications(currentPage.value + 1) }

// ── Mark as read ──────────────────────────────────────────────────────────────
async function handleItemClick(n: Notification) {
  if (n.is_read) return
  n.is_read = true
  unreadCount.value = Math.max(0, unreadCount.value - 1)
  try {
    await NotificationService.markAsRead(n.id)
  } catch {
    n.is_read = false
    unreadCount.value++
  }
  if (activeTab.value === 'unread') {
    notifications.value = notifications.value.filter(x => x.id !== n.id)
  }
}

async function markAllAsRead() {
  if (markingAll.value) return
  markingAll.value = true
  try {
    await NotificationService.markAllAsRead()
    notifications.value.forEach(n => { n.is_read = true })
    unreadCount.value = 0
    if (activeTab.value === 'unread') notifications.value = []
  } catch (err) {
    console.error('Failed to mark all as read', err)
  } finally {
    markingAll.value = false
  }
}

// ── View purchase action ──────────────────────────────────────────────────────
async function handleViewPurchase(n: Notification) {
  // Mark as read silently when navigating
  if (!n.is_read) {
    n.is_read = true
    unreadCount.value = Math.max(0, unreadCount.value - 1)
    NotificationService.markAsRead(n.id).catch(() => {
      n.is_read = false
      unreadCount.value++
    })
  }
  closeDropdown()
  await router.push('/purchases')
}

// ── Click outside ─────────────────────────────────────────────────────────────
function handleClickOutside(e: MouseEvent) {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target as Node)) {
    closeDropdown()
  }
}

// ── Lifecycle ─────────────────────────────────────────────────────────────────
onMounted(() => {
  fetchUnreadCount()
  pollInterval = setInterval(fetchUnreadCount, 60_000)
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  if (pollInterval) clearInterval(pollInterval)
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar        { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track  { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb  { background: #e5e7eb; border-radius: 4px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d1d5db; }
.dark .custom-scrollbar::-webkit-scrollbar-thumb { background: #374151; }
.dark .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #4b5563; }

@keyframes bell-ring {
  0%, 100% { transform: rotate(0deg); }
  10%       { transform: rotate(12deg); }
  20%       { transform: rotate(-10deg); }
  30%       { transform: rotate(8deg); }
  40%       { transform: rotate(-6deg); }
  50%       { transform: rotate(4deg); }
  60%       { transform: rotate(-2deg); }
  70%       { transform: rotate(0deg); }
}
.animate-bell {
  animation: bell-ring 3s ease-in-out infinite;
  transform-origin: top center;
}
</style>
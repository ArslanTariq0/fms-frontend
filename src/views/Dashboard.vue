<template>
  <admin-layout>
    <div class="space-y-6">
      <!-- Page Header -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
            Dashboard
          </h1>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Welcome back! Here's what's happening with your shop today.
          </p>
        </div>
        <div class="flex items-center gap-3">
          <button
            @click="refreshDashboard"
            :disabled="isRefreshing"
            class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <svg
              :class="{ 'animate-spin': isRefreshing }"
              class="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      <!-- KPI Cards -->
      <KPICards :data="kpiData" :loading="isLoading" />

      <!-- Charts Section -->
      <div class="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <!-- Sales Trend Chart -->
        <SalesTrendChart :data="salesTrendData" :loading="isLoading" />

        <!-- Top Selling Products Chart -->
        <TopSellingProductsChart :data="topProductsData" :loading="isLoading" />
      </div>

      <!-- Monthly Comparison Chart -->
      <MonthlyComparisonChart :data="monthlyComparisonData" :loading="isLoading" />

      <!-- Recent Activity Section -->
      <div class="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <!-- Recent Sales -->
        <RecentSales :data="recentSalesData" :loading="isLoading" />

        <!-- Recent Purchases -->
        <RecentPurchases :data="recentPurchasesData" :loading="isLoading" />
      </div>

      <!-- Expense Summary -->
      <ExpenseSummary :data="expenseData" :loading="isLoading" />
    </div>
  </admin-layout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import KPICards from '@/components/dashboard/KPICards.vue'
import SalesTrendChart from '@/components/dashboard/SalesTrendChart.vue'
import TopSellingProductsChart from '@/components/dashboard/TopSellingProductsChart.vue'
import MonthlyComparisonChart from '@/components/dashboard/MonthlyComparisonChart.vue'
import RecentSales from '@/components/dashboard/RecentSales.vue'
import RecentPurchases from '@/components/dashboard/RecentPurchases.vue'
import ExpenseSummary from '@/components/dashboard/ExpenseSummary.vue'
import { useToast } from '@/composables/useToast'
import { DashboardService } from '@/services/DashboardService'
import type { SaleData, PurchaseData } from '@/services/DashboardService'

const toast = useToast()

// Loading states
const isLoading = ref(true)
const isRefreshing = ref(false)

// Data refs
const kpiData = ref({
  todaysSales: { value: 0, change: 0, previousValue: 0 },
  lowStockItems: { count: 0 },
  inventoryValue: { value: 0 },
  pendingPayments: { amount: 0, invoiceCount: 0 },
  netProfitOverall: { value: 0, revenue: 0, cogs: 0, expenses: 0 },
  netProfitCurrentYear: { value: 0, year: new Date().getFullYear(), change: 0, previousValue: 0 },
  netProfitLastMonth: { value: 0, month: '' },
})

const salesTrendData = ref([])
const topProductsData = ref([])
const monthlyComparisonData = ref({ current: [], previous: [] })
const recentSalesData = ref([])
const recentPurchasesData = ref([])
const expenseData = ref(null)

// Fetch dashboard data using DashboardService
const fetchDashboardData = async () => {
  try {
    // Fetch complete dashboard data from single endpoint
    const data = await DashboardService.getAll()

    // Map KPI data
    kpiData.value = {
      todaysSales: {
        value: data.kpi_data.todaysSales.value || 0,
        change: data.kpi_data.todaysSales.change || 0,
        previousValue: data.kpi_data.todaysSales.previousValue || 0
      },
      lowStockItems: {
        count: data.kpi_data.lowStockItems.count || 0
      },
      inventoryValue: {
        value: data.kpi_data.inventoryValue.value || 0
      },
      pendingPayments: {
        amount: data.kpi_data.pendingPayments.amount || 0,
        invoiceCount: data.kpi_data.pendingPayments.invoiceCount || 0
      },
      netProfitOverall: {
        value: data.kpi_data.netProfitOverall?.value || 0,
        revenue: data.kpi_data.netProfitOverall?.revenue || 0,
        cogs: data.kpi_data.netProfitOverall?.cogs || 0,
        expenses: data.kpi_data.netProfitOverall?.expenses || 0,
      },
      netProfitCurrentYear: {
        value: data.kpi_data.netProfitCurrentYear?.value || 0,
        year: data.kpi_data.netProfitCurrentYear?.year || new Date().getFullYear(),
        change: data.kpi_data.netProfitCurrentYear?.change || 0,
        previousValue: data.kpi_data.netProfitCurrentYear?.previousValue || 0,
      },
      netProfitLastMonth: {
        value: data.kpi_data.netProfitLastMonth?.value || 0,
        month: data.kpi_data.netProfitLastMonth?.month || '',
      },
    }

    // Map sales trend data
    salesTrendData.value = data.sales_trend_data || []

    // Map top products data
    topProductsData.value = data.top_products_data || []

    // Map monthly comparison data
    monthlyComparisonData.value = {
      current: data.monthly_comparison_data.current || [],
      previous: data.monthly_comparison_data.previous || []
    }

    // Map recent sales with status conversion and ID formatting
    recentSalesData.value = (data.recent_sales_data || []).map((sale: SaleData) => ({
      id: formatSaleId(sale.id),
      customer: sale.customer,
      amount: sale.amount,
      status: convertStatus(sale.status),
      date: sale.date,
      items: sale.items
    }))

    // Map expense data
    expenseData.value = data.expense_data ?? null

    // Map recent purchases with status conversion and ID formatting
    recentPurchasesData.value = (data.recent_purchases_data || []).map((purchase: PurchaseData) => ({
      id: formatPurchaseId(purchase.id),
      supplier: purchase.supplier,
      amount: purchase.amount,
      status: convertPurchaseStatus(purchase.status),
      date: purchase.date,
      items: purchase.items
    }))

  } catch (error: any) {
    console.error('Error fetching dashboard data:', error)
    handleApiError(error)
  } finally {
    isLoading.value = false
    isRefreshing.value = false
  }
}

// Format sale ID to display format (e.g., SAL-2026-001)
const formatSaleId = (id: number): string => {
  const year = new Date().getFullYear()
  return `SAL-${year}-${String(id).padStart(3, '0')}`
}

// Format purchase ID to display format (e.g., PUR-2026-001)
const formatPurchaseId = (id: number): string => {
  const year = new Date().getFullYear()
  return `PUR-${year}-${String(id).padStart(3, '0')}`
}

// Convert backend status (FULL, PARTIAL, PENDING) to frontend status for sales
const convertStatus = (backendStatus: string): 'paid' | 'pending' | 'partial' => {
  const statusMap: Record<string, 'paid' | 'pending' | 'partial'> = {
    'FULL': 'paid',
    'PARTIAL': 'partial',
    'PENDING': 'pending'
  }
  return statusMap[backendStatus] || 'pending'
}

// Convert backend status to frontend status for purchases
const convertPurchaseStatus = (backendStatus: string): 'received' | 'pending' | 'partial' => {
  const statusMap: Record<string, 'received' | 'pending' | 'partial'> = {
    'FULL': 'received',
    'PARTIAL': 'partial',
    'PENDING': 'pending'
  }
  return statusMap[backendStatus] || 'pending'
}

// Handle API errors with appropriate user messages
const handleApiError = (error: any) => {
  if (error.response?.status === 401) {
    toast.error('Session expired. Please login again.')
  } else if (error.response?.status === 500) {
    toast.error('Server error. Please try again later.')
  } else if (error.code === 'ERR_NETWORK') {
    toast.error('Network error. Please check your connection.')
  } else {
    toast.error('Failed to load dashboard data')
  }
}

// Refresh dashboard
const refreshDashboard = async () => {
  isRefreshing.value = true
  await fetchDashboardData()

  if (!isLoading.value) {
    toast.success('Dashboard refreshed successfully')
  }
}

// Lifecycle hooks
onMounted(() => {
  fetchDashboardData()
})
</script>

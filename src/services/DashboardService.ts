// services/DashboardService.ts
import api from '@/api'

// Type definitions based on API documentation
export interface KPIData {
  todaysSales: {
    value: number
    change: number
    previousValue: number
  }
  lowStockItems: {
    count: number
  }
  inventoryValue: {
    value: number
  }
  pendingPayments: {
    amount: number
    invoiceCount: number
  }
  netProfitOverall: {
    value: number
    revenue: number
    cogs: number
  }
  netProfitCurrentYear: {
    value: number
    year: number
    change: number
    previousValue: number
  }
  netProfitLastMonth: {
    value: number
    month: string
  }
}

export interface SalesTrendDataPoint {
  date: string
  sales: number
}

export interface TopProductData {
  name: string
  revenue: number
  quantity: number
}

export interface CategoryData {
  category: string
  value: number
}

export interface MonthlyComparisonData {
  current: CategoryData[]
  previous: CategoryData[]
}

export interface SaleData {
  id: number
  customer: string
  amount: number
  status: 'FULL' | 'PARTIAL' | 'PENDING'
  date: string
  items: number
}

export interface PurchaseData {
  id: number
  supplier: string
  amount: number
  status: 'FULL' | 'PARTIAL' | 'PENDING'
  date: string
  items: number
}

export interface DashboardData {
  kpi_data: KPIData
  sales_trend_data: SalesTrendDataPoint[]
  top_products_data: TopProductData[]
  monthly_comparison_data: MonthlyComparisonData
  recent_sales_data: SaleData[]
  recent_purchases_data: PurchaseData[]
}

export interface RecentActivityData {
  recent_sales: SaleData[]
  recent_purchases: PurchaseData[]
}

export class DashboardService {
  private static readonly baseUrl = '/api/dashboard'

  /**
   * Get complete dashboard data in a single request
   * @returns Promise<DashboardData>
   */
  static async getAll(): Promise<DashboardData> {
    const response = await api.get(`${this.baseUrl}/`)
    return response.data
  }

  /**
   * Get only KPI metrics
   * @returns Promise<KPIData>
   */
  static async getKPIData(): Promise<KPIData> {
    const response = await api.get(`${this.baseUrl}/kpi/`)
    return response.data
  }

  /**
   * Get sales trend data
   * @param days - Number of days to retrieve (default: 30, min: 7, max: 365)
   * @returns Promise<SalesTrendDataPoint[]>
   */
  static async getSalesTrend(days: number = 30): Promise<SalesTrendDataPoint[]> {
    const response = await api.get(`${this.baseUrl}/sales-trend/`, {
      params: { days }
    })
    return response.data
  }

  /**
   * Get top selling products by revenue
   * @param limit - Number of products to return (default: 5, min: 1, max: 20)
   * @returns Promise<TopProductData[]>
   */
  static async getTopProducts(limit: number = 5): Promise<TopProductData[]> {
    const response = await api.get(`${this.baseUrl}/top-products/`, {
      params: { limit }
    })
    return response.data
  }

  /**
   * Get monthly comparison data
   * @returns Promise<MonthlyComparisonData>
   */
  static async getMonthlyComparison(): Promise<MonthlyComparisonData> {
    const response = await api.get(`${this.baseUrl}/monthly-comparison/`)
    return response.data
  }

  /**
   * Get recent sales and purchases
   * @param limit - Number of records per type (default: 5, min: 1, max: 20)
   * @returns Promise<RecentActivityData>
   */
  static async getRecentActivity(limit: number = 5): Promise<RecentActivityData> {
    const response = await api.get(`${this.baseUrl}/recent-activity/`, {
      params: { limit }
    })
    return response.data
  }
}

import api from '@/api'
import { buildParams } from '@/utils/reports'

// ── Common Types ──────────────────────────────────────────────────────────────

export interface ReportPeriod { start: string; end: string }
export interface ReportPagination { total: number; page: number; page_size: number; total_pages: number }

// ── 1. Profit & Loss ──────────────────────────────────────────────────────────

export interface PLExpenseBreakdown { category: string; amount: number }
export interface PLSummary {
  gross_revenue: number; sales_returns: number; net_revenue: number; cogs: number
  gross_profit: number; gross_margin_pct: number; operating_expenses: number
  expense_breakdown: PLExpenseBreakdown[]; net_profit: number; net_margin_pct: number
  total_purchases: number; purchase_returns: number; net_purchases: number
}
export interface PLMonthRow {
  month: string; start: string; end: string; gross_revenue: number; sales_returns: number
  net_revenue: number; cogs: number; gross_profit: number; gross_margin_pct: number
  operating_expenses: number; net_profit: number; net_margin_pct: number
}
export interface PLReport { period: ReportPeriod; summary: PLSummary; monthly_breakdown: PLMonthRow[] }
export interface PLParams { start_date?: string; end_date?: string; breakdown?: boolean }

export const fetchProfitLoss = (p: PLParams = {}): Promise<PLReport> =>
  api.get(`/api/reports/profit-loss/?${buildParams(p)}`).then(r => r.data)

// ── 2. Sales Report ───────────────────────────────────────────────────────────

export interface SaleItem { product_id: number; product_name: string; category: string; quantity: number; unit_price: number; line_total: number }
export interface SaleRow {
  id: number; sale_date: string; customer: { id: number; name: string }; payment_status: string
  subtotal: number; discount: number; total: number; approved_returns: number; net_total: number
  amount_paid: number; balance_due: number; items: SaleItem[]
}
export interface SalesSummary {
  total_sales: number; gross_revenue: number; total_discount: number; sales_returns: number
  net_revenue: number; total_paid: number; outstanding: number
  by_payment_status: { status: string; count: number; amount: number }[]
  by_payment_method: { method: string; count: number; amount: number }[]
}
export interface SalesReport { period: ReportPeriod; summary: SalesSummary; pagination: ReportPagination; sales: SaleRow[] }
export interface SalesParams { start_date?: string; end_date?: string; customer_id?: number | ''; product_id?: number | ''; category?: string; payment_status?: string; page?: number; page_size?: number }

export const fetchSalesReport = (p: SalesParams = {}): Promise<SalesReport> =>
  api.get(`/api/reports/sales/?${buildParams(p)}`).then(r => r.data)

// ── 3. Purchase Report ────────────────────────────────────────────────────────

export interface PurchaseItem { product_id: number; product_name: string; category: string; quantity: number; unit_price: number; line_total: number; expiry_date?: string | null }
export interface PurchaseRow {
  id: number; purchase_date: string; supplier: { id: number; name: string }; payment_status: string
  subtotal: number; discount: number; total: number; approved_returns: number; net_total: number
  amount_paid: number; balance_due: number; items: PurchaseItem[]
}
export interface PurchaseSummary {
  total_purchases: number; gross_amount: number; total_discount: number; purchase_returns: number
  net_amount: number; total_paid: number; outstanding: number
  by_payment_status: { status: string; count: number; amount: number }[]
  by_payment_method: { method: string; count: number; amount: number }[]
}
export interface PurchaseReport { period: ReportPeriod; summary: PurchaseSummary; pagination: ReportPagination; purchases: PurchaseRow[] }
export interface PurchaseParams { start_date?: string; end_date?: string; supplier_id?: number | ''; product_id?: number | ''; category?: string; payment_status?: string; page?: number; page_size?: number }

export const fetchPurchaseReport = (p: PurchaseParams = {}): Promise<PurchaseReport> =>
  api.get(`/api/reports/purchases/?${buildParams(p)}`).then(r => r.data)

// ── 4. Accounts Receivable ────────────────────────────────────────────────────

export interface ARInvoice { sale_id: number; sale_date: string; total: number; approved_returns: number; net_invoice: number; paid: number; balance: number; age_days: number; bucket: string }
export interface ARCustomer { customer: { id: number; name: string }; total_outstanding: number; current: number; days_31_60: number; days_61_90: number; over_90: number; invoices: ARInvoice[] }
export interface ARSummary { total_outstanding: number; current: number; days_31_60: number; days_61_90: number; over_90: number; customer_count: number }
export interface ARReport { as_of_date: string; summary: ARSummary; customers: ARCustomer[] }
export interface ARParams { as_of_date?: string; customer_id?: number | '' }

export const fetchReceivables = (p: ARParams = {}): Promise<ARReport> =>
  api.get(`/api/reports/receivables/?${buildParams(p)}`).then(r => r.data)

// ── 5. Accounts Payable ───────────────────────────────────────────────────────

export interface APInvoice { purchase_id: number; purchase_date: string; invoice_number?: string; total: number; approved_returns: number; net_invoice: number; paid: number; balance: number; age_days: number; bucket: string }
export interface APSupplier { supplier: { id: number; name: string }; total_outstanding: number; current: number; days_31_60: number; days_61_90: number; over_90: number; invoices: APInvoice[] }
export interface APSummary { total_outstanding: number; current: number; days_31_60: number; days_61_90: number; over_90: number; supplier_count: number }
export interface APReport { as_of_date: string; summary: APSummary; suppliers: APSupplier[] }
export interface APParams { as_of_date?: string; supplier_id?: number | '' }

export const fetchPayables = (p: APParams = {}): Promise<APReport> =>
  api.get(`/api/reports/payables/?${buildParams(p)}`).then(r => r.data)

// ── 6. Stock Status ───────────────────────────────────────────────────────────

export interface StockProduct { product_id: number; product_name: string; sku: string; category: string; unit_of_measure: string; quantity: number; inventory_value: number; status: 'NORMAL' | 'LOW' | 'OUT_OF_STOCK' }
export interface StockStatusSummary { total_products: number; normal_count: number; low_stock_count: number; out_of_stock: number; total_inventory_value: number; low_stock_threshold: number }
export interface StockStatusReport { summary: StockStatusSummary; products: StockProduct[] }
export interface StockStatusParams { category?: string; low_stock_only?: boolean; low_stock_threshold?: number }

export const fetchStockStatus = (p: StockStatusParams = {}): Promise<StockStatusReport> =>
  api.get(`/api/reports/stock-status/?${buildParams(p)}`).then(r => r.data)

// ── 7. Stock Valuation ────────────────────────────────────────────────────────

export interface StockBatch { ledger_id: number; entry_type: string; date: string; supplier?: string; inventory?: string; remaining_quantity: number; unit_price: number; batch_value: number }
export interface StockValuationProduct { product_id: number; product_name: string; sku: string; category: string; unit_of_measure: string; total_quantity: number; total_value: number; avg_unit_cost: number; batches: StockBatch[] }
export interface StockValuationSummary { total_products: number; total_quantity: number; total_value: number }
export interface StockValuationReport { summary: StockValuationSummary; products: StockValuationProduct[] }
export interface StockValuationParams { inventory_id?: number | ''; product_id?: number | ''; category?: string }

export const fetchStockValuation = (p: StockValuationParams = {}): Promise<StockValuationReport> =>
  api.get(`/api/reports/stock-valuation/?${buildParams(p)}`).then(r => r.data)

// ── 8. Stock Movement ─────────────────────────────────────────────────────────

export interface MovementRow { id: number; date: string; entry_type: string; product_id: number; product_name: string; category: string; inventory: string; supplier?: string | null; quantity: number; unit_price: number; total_price: number; remaining_quantity: number; reference: string }
export interface MovementSummary { total_entries: number; total_in: number; total_out: number; net_movement: number; total_value: number; by_entry_type: { entry_type: string; count: number; total_qty: number; total_value: number }[] }
export interface StockMovementReport { period: ReportPeriod; summary: MovementSummary; pagination: ReportPagination; movements: MovementRow[] }
export interface StockMovementParams { start_date?: string; end_date?: string; product_id?: number | ''; inventory_id?: number | ''; entry_type?: string; page?: number; page_size?: number }

export const fetchStockMovement = (p: StockMovementParams = {}): Promise<StockMovementReport> =>
  api.get(`/api/reports/stock-movement/?${buildParams(p)}`).then(r => r.data)

// ── 9. Expiry Report ──────────────────────────────────────────────────────────

export interface ExpiryItem { purchase_item_id: number; purchase_id: number; product_id: number; product_name: string; category: string; sku: string; supplier: string; quantity_purchased: number; unit_price: number; expiry_date: string; days_to_expiry: number; urgency: 'CRITICAL' | 'WARNING' | 'EXPIRED' }
export interface ExpiryReportSummary { expiring_soon_count: number; critical_count: number; expired_count: number }
export interface ExpiryReport { as_of_date: string; days_ahead: number; summary: ExpiryReportSummary; expiring_soon: ExpiryItem[]; expired: ExpiryItem[] }
export interface ExpiryParams { days_ahead?: number; include_expired?: boolean; category?: string }

export const fetchExpiryReport = (p: ExpiryParams = {}): Promise<ExpiryReport> =>
  api.get(`/api/reports/expiry/?${buildParams(p)}`).then(r => r.data)

// ── 10. Expense Report ────────────────────────────────────────────────────────

export interface ExpenseReportRow { id: number; expense_date: string; category_id: number; category_name: string; title: string; amount: number; payment_method: string; reference_number?: string; notes?: string }
export interface ExpenseReportSummary {
  total_amount: number; total_count: number
  by_category: { category_id: number; category_name: string; total: number; count: number }[]
  by_payment_method: { method: string; total: number; count: number }[]
  monthly_trend: { month: string; total: number; count: number }[]
}
export interface ExpenseReportData { period: ReportPeriod; summary: ExpenseReportSummary; pagination: ReportPagination; expenses: ExpenseReportRow[] }
export interface ExpenseReportParams { start_date?: string; end_date?: string; category_id?: number | ''; payment_method?: string; page?: number; page_size?: number }

export const fetchExpenseReport = (p: ExpenseReportParams = {}): Promise<ExpenseReportData> =>
  api.get(`/api/reports/expenses/?${buildParams(p)}`).then(r => r.data)

// ── 11. Customer Ledger ───────────────────────────────────────────────────────

export interface LedgerTransaction { date: string; type: string; reference: string; total: number; approved_returns: number; net_invoice: number; paid: number; balance: number; status: string }
export interface CustomerLedgerSummary { total_invoiced: number; total_returned: number; total_paid: number; net_receivable: number; transaction_count: number }
export interface CustomerLedgerReport { customer: { id: number; name: string }; period: ReportPeriod; summary: CustomerLedgerSummary; transactions: LedgerTransaction[] }
export interface LedgerParams { customer_id: number; start_date?: string; end_date?: string }

export const fetchCustomerLedger = (p: LedgerParams): Promise<CustomerLedgerReport> =>
  api.get(`/api/reports/customer-ledger/?${buildParams(p)}`).then(r => r.data)

// ── 12. Supplier Ledger ───────────────────────────────────────────────────────

export interface SupplierLedgerSummary { total_purchased: number; total_returned: number; total_paid: number; net_payable: number; transaction_count: number }
export interface SupplierLedgerReport { supplier: { id: number; name: string }; period: ReportPeriod; summary: SupplierLedgerSummary; transactions: LedgerTransaction[] }
export interface SupplierLedgerParams { supplier_id: number; start_date?: string; end_date?: string }

export const fetchSupplierLedger = (p: SupplierLedgerParams): Promise<SupplierLedgerReport> =>
  api.get(`/api/reports/supplier-ledger/?${buildParams(p)}`).then(r => r.data)

// ── 13. Product Performance ───────────────────────────────────────────────────

export interface ProductPerfRow { product_id: number; product_name: string; sku: string; category: string; unit_of_measure: string; quantity_sold: number; returns_qty: number; net_quantity: number; gross_revenue: number; returns_amount: number; net_revenue: number; cogs: number; gross_profit: number; gross_margin_pct: number }
export interface ProductPerfSummary { total_products: number; total_quantity: number; total_revenue: number; total_cogs: number; total_gross_profit: number; avg_gross_margin_pct: number }
export interface ProductPerfReport { period: ReportPeriod; summary: ProductPerfSummary; products: ProductPerfRow[] }
export interface ProductPerfParams { start_date?: string; end_date?: string; category?: string; sort_by?: 'revenue' | 'gross_profit' | 'quantity' }

export const fetchProductPerformance = (p: ProductPerfParams = {}): Promise<ProductPerfReport> =>
  api.get(`/api/reports/product-performance/?${buildParams(p)}`).then(r => r.data)

// ── 14. Dead Stock ────────────────────────────────────────────────────────────

export interface DeadStockRow { product_id: number; product_name: string; sku: string; category: string; unit_of_measure: string; quantity_on_hand: number; inventory_value: number; last_movement_date: string | null; days_without_movement: number }
export interface DeadStockSummary { dead_stock_products: number; total_quantity: number; total_value_at_risk: number }
export interface DeadStockReport { as_of_date: string; days_threshold: number; summary: DeadStockSummary; products: DeadStockRow[] }
export interface DeadStockParams { days?: number; category?: string }

export const fetchDeadStock = (p: DeadStockParams = {}): Promise<DeadStockReport> =>
  api.get(`/api/reports/dead-stock/?${buildParams(p)}`).then(r => r.data)

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
  total_pages: number
  current_page: number
  page_size: number
}

export interface User {
  id: number
  email: string
  first_name: string
  last_name: string
  phone: string
  designation: string
  designation_display: string
  roles: Role[]
  permissions: string[]
  is_staff: boolean
  is_superuser: boolean
  is_active: boolean
  date_joined: string
  last_login: string
}
export interface ProductCatalog {
  id: number
  name: string
  category: 'fertilizer' | 'medicine' | 'seeds'
  unit: 'kg' | 'liter' | 'packet' | 'piece'
  price: number
  sku?: string | null
  // Status
  is_active: boolean
  // Timestamps
  created_at: string
  updated_at: string
  clearFormData?: () => void
}
// types/purchase.ts

export interface PurchaseItem {
  id?: number              // optional, if already exists in DB
  product_id?: number      // optional if using product_name only
  product_name: string
  quantity: number
  purchase_price: number
}

export interface Purchase {
  id: number
  supplier_id: number
  inventory_id?: number
  purchase_date: string          // ISO date string, e.g. '2026-01-26'
  items: PurchaseItem[]
  discount?: number              // optional discount
  payment_method: 'CASH' | 'CARD' | 'ONLINE'
  payment_status: 'FULL' | 'PARTIAL' | 'PENDING'
  paid_amount: number
  remaining_balance: number
  subtotal: number
  total: number
  created_at: string             // ISO date string
  updated_at: string             // ISO date string
  clearFormData?: () => void     // optional helper method
}

export interface InventoryLedger {
  id: number
  product_id: number
  product_name: string
  transaction_type: 'purchase' | 'sale' | 'adjustment'  // +, -, +/-
  quantity: number
  transaction_date: string  // ISO date string
  current_stock: number
  remarks?: string
  // Status (optional, if needed)
  is_active?: boolean
  // Timestamps
  created_at: string
  updated_at: string
  clearFormData?: () => void
}
export interface Customer {
  id: number
  customer_id: number
  customer_name: string
  transaction_type: 'debit' | 'credit' | 'adjustment' 
  amount: number
  transaction_date: string // ISO date string

  current_balance: number
  remarks?: string
  is_active?: boolean
  created_at: string
  updated_at: string
  clearFormData?: () => void
}

export interface Supplier {
  id: number
  name: string
  contact: string
  address: string
  historicalPurchases: number
  is_active: boolean
  created_at: string
  updated_at: string
  clearFormData?: () => void
}
export interface Sales {
  sale_id: number
  sale_code: string // SAL-YYYY-###
  customer_id: number | null
  total_amount: number
  paid_amount: number
  remaining_balance: number
  sale_type: 'cash' | 'credit'
  created_at: string
}

export interface Payment {
  payment_id: number           // Unique payment ID
  sale_id: number              // Related sale
  customer_id: number | null   // Customer
  amount: number               // Payment amount
  payment_date: string         // ISO date
  created_at: string           // Record creation date
}


export interface Client {
  id: number;
  created_at: string;
  updated_at: string;
  name: string;
  contact_email: string;
  contact_phone: string;
  company_name: string;
}


export interface Permission {
  id: number
  name: string
  codename: string
  content_type: number
}


export interface TableColumn {
  key: string
  label: string
  sortable?: boolean
  width?: string
  align?: 'left' | 'center' | 'right'
  render?: (value: any, row: any) => string | { component: string; props: any }
}

export interface TableAction {
  label: string
  icon?: string
  variant?: 'primary' | 'secondary' | 'danger'
  onClick: (row: any) => void
  show?: (row: any) => boolean
  permission?: string
}

export interface DataTableProps {
  columns: TableColumn[]
  data: any[]
  loading?: boolean
  pagination?: {
    currentPage: number
    totalPages: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
  }
  actions?: TableAction[]
  searchable?: boolean
  onSearch?: (query: string) => void
}

export interface SortState {
  field: string | null
  direction: 'asc' | 'desc' | null
}

export interface DjangoValidationError {
  [key: string]: string[] | string | undefined
  non_field_errors?: string[]
}

export interface ApiError {
  response?: {
    status: number
    data: DjangoValidationError | any
  }
  message?: string
}

export interface Role {
  id: number
  name: string
  display_name: string
  description?: string
  permissions: Permission[]
  permission_ids?: number[]
  is_system_role: boolean
  users_count: number
  is_active: boolean
  created_at: string
  updated_at: string
  created_by_name?: string
  clearFormData?: () => void
}
export interface UserRole {
  id: number
  name: string
  description: string
  permissions_detail: RolePermission[]
  employee_count: number
  created_at: string
  updated_at: string
}
export interface RolePermission {
  id: number
  name: string
  codename: string
  content_type: number
}

export interface Permission {
  id: number
  name: string
  codename: string
  full_permission_code: {
    permission_label: string
    permission_code: string
  }
  module_name: string
  app_label: string
  model: string
}

export interface ExpenseCategory {
  id: number
  name: string
  description?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ExpenseAttachment {
  id: number
  expense: number
  file: string
  label?: string
  created_at: string
}

export interface Expense {
  id: number
  category: number
  category_name: string
  category_description?: string
  title: string
  amount: string
  expense_date: string
  payment_method: 'CASH' | 'CHEQUE' | 'CARD' | 'ONLINE' | 'OTHER'
  reference_number?: string
  notes?: string
  attachments?: ExpenseAttachment[]
  attachment_count?: number
  created_at: string
  updated_at: string
}

export interface ExpenseStatistics {
  total_expenses: number
  total_amount: string
  by_category: { category_id: number; category_name: string; total: string; count: number }[]
  by_payment_method: { payment_method: string; total: string; count: number }[]
}

export interface GroupedPermissions {
  [app: string]: {
    [model: string]: {
      model_name: string
      permissions: Permission[]
    }
  }
}










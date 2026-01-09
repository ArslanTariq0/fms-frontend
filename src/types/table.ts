export interface TableColumn {
  key: string
  label: string
  width?: string
  align?: 'left' | 'center' | 'right'
  sortable?: boolean
  render?: (value: any, row: any) => any
}

export interface TableAction {
  label: string
  variant?: 'primary' | 'secondary' | 'danger' 
  icon?: string
  onClick: (row: any) => void
  show?: (row: any) => boolean
}

export interface DataTableProps {
  title?: string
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
  sort?: {
    field: string
    direction: 'asc' | 'desc'
  }
  rowKey?: string
}

export interface SortState {
  field: string
  direction: 'asc' | 'desc'
}

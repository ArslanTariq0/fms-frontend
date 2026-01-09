import { ref, reactive, computed } from 'vue'

interface FetchParams {
  page: number
  page_size: number
  search?: string
  ordering?: string
  [key: string]: any
}

interface FetchResponse<T> {
  results: T[]
  count: number
  total_pages: number
}

interface Config<T> {
  fetchData: (params: FetchParams) => Promise<FetchResponse<T>>
  pageSize?: number
  autoFetch?: boolean
  debounce?: number
}

export function useDataTable<T = any>(config: Config<T>) {
  const { fetchData, pageSize = 10, autoFetch = true, debounce = 500 } = config

  // State
  const data = ref<T[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const searchQuery = ref('')
  const filters = ref<Record<string, any>>({})
  let searchTimer: number | null = null

  const sort = reactive({
    field: null as string | null,
    direction: null as 'asc' | 'desc' | null
  })

  const pagination = reactive({
    currentPage: 1,
    totalPages: 0,
    pageSize,
    total: 0,
    onPageChange: (page: number) => goToPage(page)
  })

  // Computed
  const hasData = computed(() => data.value.length > 0)
  const isEmpty = computed(() => !loading.value && !hasData.value)

  // Build params
  const buildParams = (): FetchParams => {
    const params: FetchParams = {
      page: pagination.currentPage,
      page_size: pagination.pageSize
    }

    if (searchQuery.value.trim()) {
      params.search = searchQuery.value.trim()
    }

    if (sort.field && sort.direction) {
      params.ordering = `${sort.direction === 'desc' ? '-' : ''}${sort.field}`
    }

    return { ...params, ...filters.value }
  }

  // Fetch
  const fetch = async (showLoading = true) => {
    if (showLoading) loading.value = true
    error.value = null

    try {
      const params = buildParams()
      const response = await fetchData(params)

      data.value = response.results || []
      pagination.total = response.count || 0
      pagination.totalPages = response.total_pages || 0
    } catch (err: any) {
      console.error('Fetch error:', err)
      error.value = err.message || 'Failed to fetch data'
      data.value = []
      pagination.total = 0
      pagination.totalPages = 0
    } finally {
      loading.value = false
    }
  }

  // Public methods
  const refresh = (showLoading = true) => fetch(showLoading)

  const goToPage = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages && page !== pagination.currentPage) {
      pagination.currentPage = page
      fetch()
    }
  }

  const changePageSize = (newSize: number) => {
    pagination.pageSize = newSize
    pagination.currentPage = 1
    fetch()
  }

  const handleSearch = (query: string) => {
    searchQuery.value = query
    if (searchTimer) clearTimeout(searchTimer)

    searchTimer = setTimeout(() => {
      pagination.currentPage = 1
      fetch()
    }, debounce) as unknown as number
  }

  const handleSort = (newSort: { field: string; direction: 'asc' | 'desc' }) => {
    sort.field = newSort.field
    sort.direction = newSort.direction
    pagination.currentPage = 1
    fetch()
  }

  const updateFilters = (newFilters: Record<string, any>) => {
    filters.value = { ...newFilters }
    pagination.currentPage = 1
    fetch()
  }

  const clearFilters = () => {
    filters.value = {}
    searchQuery.value = ''
    sort.field = null
    sort.direction = null
    pagination.currentPage = 1
    fetch()
  }

  // Auto-fetch on init
  if (autoFetch) fetch()

  return {
    // State
    data,
    loading,
    error,
    searchQuery,
    sort,
    pagination,
    filters,

    // Computed
    hasData,
    isEmpty,

    // Methods
    refresh,
    goToPage,
    changePageSize,
    handleSearch,
    handleSort,
    updateFilters,
    clearFilters
  }
}

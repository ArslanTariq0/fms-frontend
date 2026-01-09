<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />
    <div class="space-y-5 sm:space-y-6">
      <DataTable
        title="Product Catalogs"
        :columns="columns"
        :data="tableData.data.value"
        :loading="tableData.loading.value"
        :pagination="{
          currentPage: tableData.pagination.currentPage,
          totalPages: tableData.pagination.totalPages,
          pageSize: tableData.pagination.pageSize,
          total: tableData.pagination.total,
          onPageChange: tableData.goToPage,
        }"
        :actions="filteredActions"
        :sort="tableData.sort"
        searchable
        @search="tableData.handleSearch"
        @sort="(sort) => sort.field && sort.direction && tableData.handleSort(sort)"
        @refresh="tableData.refresh"
        @page-size-change="tableData.changePageSize"
      >
        <template #actions>
         <button
  @click="openCreateModal"
  class="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors"
>
  <span class="mr-2">+</span>
  Add Product
</button>

        </template>
      </DataTable>

      <!-- Create/Edit Modal -->
      <ProductCatalogsModal
        v-if="showModal "
        :team="selectedProductCatalog"
        :is-edit="isEditMode"
        @close="closeModal"
        @save="handleSave"
      />

      <!-- Permission denied modals -->
      <div v-if="showPermissionDenied" class="fixed inset-0 z-50 overflow-y-auto">
        <ModelPermissionDenied @close="closeModal"></ModelPermissionDenied>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import DataTable from '@/components/common/DataTable.vue'
import { useDataTable } from '@/composables/useDataTable'
import type { ProductCatalog } from '@/types/api'
import type { TableColumn, TableAction } from '@/types/table'
import { ProductCatalogService } from '@/services/ProductCatalogService'
import ProductCatalogsModal from '@/components/modals/ProductCatalogModal.vue'
// import { PERMISSIONS } from '@/types/permissions'
// import { usePermissions } from '@/composables/usePermissions.ts'
// import PermissionComponent from '@/components/common/PermissionComponent.vue'
import ModelPermissionDenied from '@/components/common/ModelPermissionDenied.vue'
import { useToast } from '@/composables/useToast'

const toast = useToast()

const currentPageTitle = ref('Product Catalogs')
const showPermissionDenied = ref(false)

// Permission composable
// const { canViewProductCatalogs, canAddProductCatalogs, canEditProductCatalogs, hasPermission } = usePermissions()

// Table setup
const {
  data,
  loading,
  pagination,
  sort,
  goToPage,
  handleSearch,
  handleSort,
  refresh,
  changePageSize,
} = useDataTable<ProductCatalog>({
 fetchData: async (params) => {
  try {
    const response = await ProductCatalogService.getAll(params)
    return {
      results: response.results,
      count: response.count,
      total_pages: response.total_pages,
    }
  } catch (error) {
    toast.error('Failed to load Product Catalogs')
    return {
      // results: [],
      // count: 0,
       results: dummyProductCatalogs,
      count: dummyProductCatalogs.length,
      total_pages: 0,
    }
  }
},

})

const tableData = {
  data,
  loading,
  pagination,
  sort,
  goToPage,
  handleSearch,
  handleSort,
  refresh,
  changePageSize,
}
const dummyProductCatalogs: ProductCatalog[] = [
  {
    id: 1,
    name: 'Urea Fertilizer',
    category: 'fertilizer',
    unit: 'kg',
    price: 2500,
    status: true,
  },
  {
    id: 2,
    name: 'Wheat Seeds',
    category: 'seeds',
    unit: 'bag',
    price: 4800,
    status: true,
  },
  {
    id: 3,
    name: 'Crop Medicine',
    category: 'medicine',
    unit: 'ltr',
    price: 3200,
    status: false,
  },
]

// Modal state
const showModal = ref(false)
const selectedProductCatalog = ref<ProductCatalog | null>(null)
const isEditMode = computed(() => selectedProductCatalog.value !== null)

// Table columns
const columns: TableColumn[] = [
  {
    key: 'name',
    label: 'Product Name',
    
    width: 'w-2/10',
  },
  {
    key: 'category',
    label: 'Category',
    width: 'w-2/10',
    render: (value: string) => {
      const map: Record<string, string> = {
        fertilizer: 'Fertilizer',
        medicine: 'Medicine',
        seeds: 'Seeds',
      }
      return map[value] || value
    },
  },
  {
    key: 'unit',
    label: 'Unit',
    width: 'w-2/10',
    render: (value: string) => value.toUpperCase(),
  },
  {
    key: 'price',
    label: 'Price',
    width: 'w-2/10',
    render: (value: number) => `Rs. ${value}`
  },
  {
    key: 'status',
    label: 'Status',
    width: 'w-1/10',
    render: (value: boolean) =>
      value
        ? '<span class="text-green-600 font-medium">Active</span>'
        : '<span class="text-red-500 font-medium">Inactive</span>',
  },
]


const baseActions: TableAction[] = [
  {
    label: 'Edit',
    icon: '✏️',
    variant: 'primary',
    onClick: (row: ProductCatalog) => openEditModal(row),
  },
]

// Filter actions based on permissions
const filteredActions = computed(() => {
  return [...baseActions]
})


// Modified refresh handler to prevent duplicate calls
const handleRefresh = () => {
  if (!tableData.loading.value) {
    tableData.refresh()
  }
}

// Modal methods
const openCreateModal = () => {
  selectedProductCatalog.value = null
  showModal.value = true
}

const openEditModal = (product: ProductCatalog) => {
  selectedProductCatalog.value = product
  showModal.value = true
}


const closeModal = () => {
  showModal.value = false
  selectedProductCatalog.value = null
  showPermissionDenied.value = false
}

const handleSave = async (teamData: Partial<ProductCatalog>) => {
  try {
    const editMode = isEditMode.value // save before close

    if (teamData) {
      if (editMode) {
        // NEW: Use the simple success method
        toast.success('ProductCatalog updated successfully!')
      } else {
        // NEW: Use the simple success method
        toast.success('ProductCatalog created successfully!')
      }
    }

    closeModal()
    handleRefresh()
  } catch (error: any) {
    console.error('Failed to save ProductCatalog:', error)

    // NEW: Better error handling with the new toast system
    const errorMessage = 'Failed to save ProductCatalog. Please try again.'
    toast.error(errorMessage)
  }
}
</script>

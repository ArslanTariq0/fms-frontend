<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />

    <div class="space-y-5 sm:space-y-6">
      <DataTable
        title="Customers"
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
            Add Customer
          </button>
        </template>
      </DataTable>

      <!-- Create / Edit Modal -->
      <CustomerModal
        v-if="showModal"
        :customer="selectedCustomer"
        :is-edit="isEditMode"
        @close="closeModal"
        @save="handleSave"
      />

      <!-- Permission denied -->
      <div v-if="showPermissionDenied" class="fixed inset-0 z-50 overflow-y-auto">
        <ModelPermissionDenied @close="closeModal" />
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import DataTable from '@/components/common/DataTable.vue'
import CustomerModal from '@/components/modals/CustomerModal.vue'
import ModelPermissionDenied from '@/components/common/ModelPermissionDenied.vue'

import { useDataTable } from '@/composables/useDataTable'
import { useRouter } from 'vue-router'
const router = useRouter()
import { useToast } from '@/composables/useToast'

// ================= TYPES =================
interface Customer {
  id: number
  name: string
  contact: string
  address: string
  current_balance: number
  status: boolean
}

import type { TableColumn, TableAction } from '@/types/table'
import { CustomerService } from '../../services/CustomerService'

// ================= STATE =================
const toast = useToast()
const currentPageTitle = ref('Customers')
const showPermissionDenied = ref(false)

// ================= TABLE =================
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
 } = useDataTable<Customer>({
   fetchData: async (params) => {
     try {
    const response = await CustomerService.getAll(params)
       return {
        results: response.results,
        count: response.count,
        total_pages: response.total_pages,
       }
     } catch (error) {
       toast.error('Failed to load customers')
       throw error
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



// ================= COLUMNS =================
const columns: TableColumn[] = [
  {
    key: 'name',
    label: 'Customer Name',
    width: 'w-2/10',
  },
  {
    key: 'phone',
    label: 'Phone',
    width: 'w-2/10',
    render: (value: string) =>
      value && value.trim() !== ''
        ? value
        : '<span class="text-gray-400 italic">N/A</span>',
  },
  {
    key: 'address',
    label: 'Address',
    width: 'w-3/10',
  },
  {
    key: 'current_balance',
    label: 'Current Balance',
    width: 'w-2/10',
    render: (value: string | number) => {
      const amount = Number(value) || 0
      return amount > 0
        ? `<span class="text-red-600 font-medium">Rs. ${amount}</span>`
        : `<span class="text-green-600 font-medium">Rs. 0</span>`
    },
  },
  {
    key: 'is_active',
    label: 'Status',
    width: 'w-1/10',
    render: (value: boolean) =>
      value
        ? '<span class="text-green-600 font-medium">Active</span>'
        : '<span class="text-red-500 font-medium">Inactive</span>',
  },
]


// ================= ACTIONS =================
const baseActions: TableAction[] = [
  {
    label: 'Edit',
    icon: '✏️',
    variant: 'primary',
    onClick: (row: Customer) => openEditModal(row),
  },
  {
    label: 'View',
    icon: '👁️',
    variant: 'secondary',
    onClick: (row: Customer) => viewCustomer(row),
  }
]

const viewCustomer = (customer: Customer) => {
  router.push({
    name: 'CustomerDetail',
    params: { id: customer.id },
  })
}
const filteredActions = computed(() => [...baseActions])

// ================= MODAL =================
const showModal = ref(false)
const selectedCustomer = ref<Customer | null>(null)
const isEditMode = computed(() => selectedCustomer.value !== null)

const openCreateModal = () => {
  selectedCustomer.value = null
  showModal.value = true
}

const openEditModal = (customer: Customer) => {
  selectedCustomer.value = customer
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  selectedCustomer.value = null
  showPermissionDenied.value = false
}

// ================= SAVE =================
const handleSave = async (data: Partial<Customer>) => {
  try {
    if (isEditMode.value) {
      toast.success('Customer updated successfully!')
    } else {
      toast.success('Customer created successfully!')
    }
    closeModal()
    refresh()
  } catch (error) {
    toast.error('Failed to save customer')
  }
}
</script>

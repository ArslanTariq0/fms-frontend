<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Reports" />

    <div class="space-y-8">
      <!-- Page Header -->
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Reports</h1>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Generate and export financial, inventory, and analytics reports.
        </p>
      </div>

      <!-- Section: Financial Reports -->
      <section>
        <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-4">
          Financial Reports
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <ReportCard
            v-for="r in financialReports"
            :key="r.path"
            v-bind="r"
          />
        </div>
      </section>

      <!-- Section: Transaction Reports -->
      <section>
        <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-4">
          Transaction Reports
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <ReportCard
            v-for="r in transactionReports"
            :key="r.path"
            v-bind="r"
          />
        </div>
      </section>

      <!-- Section: Ledger Reports -->
      <section>
        <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-4">
          Ledger Reports
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <ReportCard
            v-for="r in ledgerReports"
            :key="r.path"
            v-bind="r"
          />
        </div>
      </section>

      <!-- Section: Inventory Reports -->
      <section>
        <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-4">
          Inventory Reports
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <ReportCard
            v-for="r in inventoryReports"
            :key="r.path"
            v-bind="r"
          />
        </div>
      </section>

      <!-- Section: Analytics -->
      <section>
        <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-4">
          Analytics
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <ReportCard
            v-for="r in analyticsReports"
            :key="r.path"
            v-bind="r"
          />
        </div>
      </section>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { defineComponent, h } from 'vue'
import { RouterLink } from 'vue-router'

// ── Inline ReportCard component ──────────────────────────────────────────────
const ReportCard = defineComponent({
  props: {
    name: String,
    description: String,
    path: String,
    iconBg: { type: String, default: 'bg-brand-100 dark:bg-brand-900/30' },
    iconColor: { type: String, default: 'text-brand-600 dark:text-brand-400' },
    emoji: { type: String, default: '📊' },
  },
  setup(props) {
    return () =>
      h(
        RouterLink,
        {
          to: props.path!,
          class:
            'group flex flex-col gap-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 hover:shadow-md hover:border-brand-300 dark:hover:border-brand-600 transition-all duration-200',
        },
        () => [
          h('div', { class: 'flex items-start justify-between' }, [
            h(
              'div',
              {
                class: `w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${props.iconBg}`,
              },
              h('span', { class: 'text-xl' }, props.emoji),
            ),
            h(
              'span',
              {
                class:
                  'text-xs font-medium text-brand-600 dark:text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity',
              },
              'View Report →',
            ),
          ]),
          h('div', {}, [
            h('p', { class: 'font-semibold text-gray-900 dark:text-white text-sm' }, props.name),
            h(
              'p',
              { class: 'text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed' },
              props.description,
            ),
          ]),
        ],
      )
  },
})

// ── Report definitions ────────────────────────────────────────────────────────

const financialReports = [
  { name: 'Profit & Loss', description: 'Revenue, COGS, expenses and net profit with monthly breakdown.', path: '/reports/profit-loss', emoji: '📈', iconBg: 'bg-green-100 dark:bg-green-900/30', iconColor: 'text-green-600' },
  { name: 'Accounts Receivable', description: 'Outstanding customer balances aged by 0-30, 31-60, 61-90 and 90+ days.', path: '/reports/receivables', emoji: '💰', iconBg: 'bg-blue-100 dark:bg-blue-900/30', iconColor: 'text-blue-600' },
  { name: 'Accounts Payable', description: 'Outstanding supplier balances with aging buckets and invoice detail.', path: '/reports/payables', emoji: '🧾', iconBg: 'bg-amber-100 dark:bg-amber-900/30', iconColor: 'text-amber-600' },
]

const transactionReports = [
  { name: 'Sales Report', description: 'All sales with customer, payment status, totals and line items.', path: '/reports/sales', emoji: '🛒', iconBg: 'bg-indigo-100 dark:bg-indigo-900/30', iconColor: 'text-indigo-600' },
  { name: 'Purchase Report', description: 'All purchases with supplier, payment status, totals and line items.', path: '/reports/purchases', emoji: '📦', iconBg: 'bg-purple-100 dark:bg-purple-900/30', iconColor: 'text-purple-600' },
]

const ledgerReports = [
  { name: 'Customer Ledger', description: 'Full transaction history for a single customer with running balance.', path: '/reports/customer-ledger', emoji: '👤', iconBg: 'bg-teal-100 dark:bg-teal-900/30', iconColor: 'text-teal-600' },
  { name: 'Supplier Ledger', description: 'Full transaction history for a single supplier with running balance.', path: '/reports/supplier-ledger', emoji: '🏭', iconBg: 'bg-cyan-100 dark:bg-cyan-900/30', iconColor: 'text-cyan-600' },
]

const inventoryReports = [
  { name: 'Stock Status', description: 'Current stock levels with normal / low / out-of-stock classification.', path: '/reports/stock-status', emoji: '🗃️', iconBg: 'bg-orange-100 dark:bg-orange-900/30', iconColor: 'text-orange-600' },
  { name: 'Stock Valuation', description: 'FIFO-based inventory value per product with batch breakdown.', path: '/reports/stock-valuation', emoji: '💎', iconBg: 'bg-yellow-100 dark:bg-yellow-900/30', iconColor: 'text-yellow-600' },
  { name: 'Stock Movement', description: 'All ledger entries (purchases, sales, adjustments) with quantities.', path: '/reports/stock-movement', emoji: '🔄', iconBg: 'bg-slate-100 dark:bg-slate-700', iconColor: 'text-slate-600' },
  { name: 'Expiry Report', description: 'Items expiring soon or already expired sorted by urgency.', path: '/reports/expiry', emoji: '⏰', iconBg: 'bg-red-100 dark:bg-red-900/30', iconColor: 'text-red-600' },
  { name: 'Dead Stock', description: 'Products with no movement in the last N days and their idle value.', path: '/reports/dead-stock', emoji: '📉', iconBg: 'bg-gray-100 dark:bg-gray-700', iconColor: 'text-gray-600' },
]

const analyticsReports = [
  { name: 'Product Performance', description: 'Revenue, COGS, gross profit and margin % per product.', path: '/reports/product-performance', emoji: '🏆', iconBg: 'bg-pink-100 dark:bg-pink-900/30', iconColor: 'text-pink-600' },
  { name: 'Expense Report', description: 'Expense breakdown by category, payment method and monthly trend.', path: '/reports/expenses', emoji: '💸', iconBg: 'bg-rose-100 dark:bg-rose-900/30', iconColor: 'text-rose-600' },
]
</script>

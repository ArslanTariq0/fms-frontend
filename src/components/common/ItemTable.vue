<template>
  <div class="space-y-3">
    <!-- ── Item rows ── -->
    <div class="space-y-2 max-h-[400px] overflow-y-auto pr-0.5">
      <div
        v-for="(item, index) in items"
        :key="index"
        class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md transition-all duration-200"
      >
        <!-- Row header: number + remove -->
        <div class="flex items-center gap-2 px-4 pt-3 pb-0">
          <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 dark:bg-gray-700 text-xs font-bold text-gray-400 dark:text-gray-500 flex-shrink-0 select-none">
            {{ index + 1 }}
          </span>
          <div class="flex-1 h-px bg-gray-100 dark:bg-gray-700" />
          <button
            v-if="items.length > 1 && !disabled"
            type="button"
            @click="$emit('remove', index)"
            class="flex items-center gap-1 px-2 py-0.5 rounded-md text-xs text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all duration-150"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
            Remove
          </button>
        </div>

        <div class="p-4 space-y-3">
          <!-- ── Column hint header ── -->
          <div v-if="hasSupplierColumn" class="hidden md:grid grid-cols-2 gap-3 px-1">
            <span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Product *</span>
            <span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Supplier *</span>
          </div>
          <div v-else class="hidden md:block px-1">
            <span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Product *</span>
          </div>

          <!-- ── Line 1: Product + Supplier ── -->
          <div :class="['grid gap-3', hasSupplierColumn ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1']">
            <!-- Product -->
            <div class="space-y-1">
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 md:hidden">Product *</label>
              <ProductDropdown
                :model-value="item.product"
                :options="productsForSelect"
                placeholder="Search product…"
                :disabled="disabled"
                :search-api="searchProducts ?? undefined"
                @update:model-value="handleProductChange($event, item, index)"
              />
            </div>
            <!-- Supplier -->
            <div v-if="hasSupplierColumn" class="space-y-1">
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 md:hidden">Supplier *</label>
              <ProductDropdown
                :model-value="item.supplier ?? null"
                :options="suppliersForSelect"
                placeholder="Search supplier…"
                :disabled="disabled || !item.product"
                :search-api="item.product && searchSuppliers
                  ? (q: string) => searchSuppliers!(q, item.product)
                  : undefined"
                @update:model-value="handleSupplierChange($event, item, index)"
              />
            </div>
          </div>

          <!-- ── Line 2: Qty | Stock | Price | Total ── -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
            <!-- Quantity -->
            <div class="space-y-1">
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400">Qty *</label>
              <input
                type="number" min="1"
                v-model.number="item.quantity"
                :disabled="disabled"
                class="w-full px-3 py-2 text-sm border rounded-lg text-center bg-white dark:bg-gray-700 dark:text-white border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              />
            </div>

            <!-- Available Stock badge -->
            <div v-if="showStock" class="space-y-1">
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400">In Stock</label>
              <div
                class="w-full px-3 py-2 text-sm rounded-lg text-center font-semibold border flex items-center justify-center gap-1.5 select-none"
                :class="{
                  'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400': (item.available_stock ?? 0) > 10,
                  'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400': (item.available_stock ?? 0) > 0 && (item.available_stock ?? 0) <= 10,
                  'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400': (item.available_stock ?? 0) === 0,
                }"
              >
                <svg class="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path v-if="(item.available_stock ?? 0) > 10" fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                  <path v-else-if="(item.available_stock ?? 0) > 0" fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                  <path v-else fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                </svg>
                {{ item.available_stock ?? 0 }}
              </div>
            </div>

            <!-- Unit Price -->
            <div class="space-y-1">
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400">Unit Price *</label>
              <div class="relative">
                <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none font-medium select-none">Rs</span>
                <input
                  type="number" min="0.01" step="0.01"
                  v-model.number="item.price"
                  :disabled="disabled"
                  class="w-full pl-8 pr-3 py-2 text-sm border rounded-lg text-right bg-white dark:bg-gray-700 dark:text-white border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  :class="{ 'border-red-400 bg-red-50 dark:bg-red-900/20 focus:ring-red-500': item.price <= 0 }"
                />
              </div>
            </div>

            <!-- Line Total -->
            <div class="space-y-1">
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400">Line Total</label>
              <div class="w-full px-3 py-2 text-sm rounded-lg text-right font-bold bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 tabular-nums select-none">
                Rs {{ fmtLine((item.quantity || 0) * (item.price || 0)) }}
              </div>
            </div>
          </div>

          <!-- ── Line 3: Expiry Date (purchase only) ── -->
          <div v-if="showExpiry" class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div class="space-y-1">
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400">
                Expiry Date <span class="font-normal">(optional)</span>
              </label>
              <BaseDateInput
                :model-value="item.expiry_date ?? null"
                @update:model-value="item.expiry_date = $event || null"
                :disabled="disabled"
                :error="item.expiry_date && item.expiry_date <= todayDate ? 'Expiry date must be a future date' : undefined"
              />
              <p v-if="!item.expiry_date || item.expiry_date > todayDate" class="text-xs text-gray-400 dark:text-gray-500">
                Leave blank if this product has no expiry date
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Add row button ── -->
    <button
      v-if="!disabled"
      type="button"
      @click="$emit('add')"
      class="w-full flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 rounded-xl text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-200"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
      </svg>
      Add Another Product
    </button>
  </div>
</template>

<script setup lang="ts">
import {
  computed, defineComponent, ref, watch,
  nextTick, onMounted, onUnmounted, h, Teleport, Transition,
} from 'vue'
import BaseDateInput from '@/components/common/BaseDateInput.vue'

// ─────────────────────────────────────────────────────────────────────────────
// ProductDropdown  (inline, teleported to <body>)
// ─────────────────────────────────────────────────────────────────────────────
const ProductDropdown = defineComponent({
  name: 'ProductDropdown',
  props: {
    modelValue:  { type: [Number, String, null] as any, default: null },
    options:     { type: Array as () => { value: number | string; label: string }[], default: () => [] },
    placeholder: { type: String,  default: 'Search…' },
    disabled:    { type: Boolean, default: false },
    searchApi:   { type: Function as any, default: null },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const isOpen     = ref(false)
    const search     = ref('')
    const searching  = ref(false)
    const triggerRef = ref<HTMLElement | null>(null)
    const searchRef  = ref<HTMLInputElement | null>(null)
    const dropPos    = ref({ top: 0, left: 0, width: 0 })
    const localOptions = ref<{ value: number | string; label: string }[]>([])
    let debounceTimer: ReturnType<typeof setTimeout> | null = null

    // Mirror parent options into localOptions
    watch(() => props.options, v => {
      localOptions.value = Array.isArray(v) ? v : []
    }, { immediate: true })

    // Label of currently selected value
    const selectedLabel = computed(() =>
      (Array.isArray(props.options) ? props.options : [])
        .find(o => o.value === props.modelValue)?.label ?? null
    )

    // Displayed list — server mode: show as-is; client mode: filter by query
    // Always prepend selected option if it's missing from the current list
    const filtered = computed(() => {
      const base = Array.isArray(localOptions.value) ? localOptions.value : []
      const q    = search.value.toLowerCase()
      const list = props.searchApi ? base : base.filter(o => o.label.toLowerCase().includes(q))

      if (props.modelValue !== null && props.modelValue !== undefined) {
        const inList = list.find(o => o.value === props.modelValue)
        if (!inList) {
          const sel = (Array.isArray(props.options) ? props.options : [])
            .find(o => o.value === props.modelValue)
          if (sel) return [sel, ...list]
        }
      }
      return list
    })

    async function runSearch(q: string) {
      if (!props.searchApi) return
      searching.value = true
      try {
        await props.searchApi(q)
        localOptions.value = Array.isArray(props.options) ? props.options : []
      } finally {
        searching.value = false
      }
    }

    function scheduleSearch(q: string) {
      if (!props.searchApi) return
      if (debounceTimer) clearTimeout(debounceTimer)
      debounceTimer = setTimeout(() => runSearch(q), 350)
    }

    function calcPosition() {
      if (!triggerRef.value) return
      const rect   = triggerRef.value.getBoundingClientRect()
      const panelH = 280
      const openUp = (window.innerHeight - rect.bottom) < panelH && rect.top > (window.innerHeight - rect.bottom)
      dropPos.value = {
        top:   openUp ? rect.top  + window.scrollY - panelH - 4 : rect.bottom + window.scrollY + 4,
        left:  rect.left + window.scrollX,
        width: rect.width,
      }
    }

    function open() {
      if (props.disabled) return
      calcPosition()
      isOpen.value = true
      search.value = ''
      nextTick(() => searchRef.value?.focus())
      if (props.searchApi) runSearch('')
    }
    function close() {
      isOpen.value = false
      search.value = ''
      if (debounceTimer) clearTimeout(debounceTimer)
    }
    function toggle() { isOpen.value ? close() : open() }
    function select(opt: { value: number | string; label: string }) {
      emit('update:modelValue', opt.value)
      close()
    }

    function onDocClick(e: MouseEvent) {
      const panel = document.getElementById('itbl-drop-panel')
      if (!triggerRef.value?.contains(e.target as Node) && !panel?.contains(e.target as Node)) close()
    }
    function onEsc(e: KeyboardEvent) { if (e.key === 'Escape') close() }
    function onScroll() { if (isOpen.value) calcPosition() }

    onMounted(() => {
      document.addEventListener('mousedown', onDocClick)
      document.addEventListener('keydown',   onEsc)
      window.addEventListener('scroll',  onScroll, true)
      window.addEventListener('resize',  onScroll)
    })
    onUnmounted(() => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown',   onEsc)
      window.removeEventListener('scroll',  onScroll, true)
      window.removeEventListener('resize',  onScroll)
      if (debounceTimer) clearTimeout(debounceTimer)
    })

    return () => {
      const pos = dropPos.value

      const trigger = h('button', {
        ref: triggerRef, type: 'button', disabled: props.disabled, onClick: toggle,
        class: [
          'w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg border transition-all duration-150 bg-white dark:bg-gray-700 focus:outline-none',
          props.disabled ? 'opacity-50 cursor-not-allowed bg-gray-50 dark:bg-gray-800' : 'cursor-pointer hover:shadow-sm',
          isOpen.value
            ? 'border-blue-500 dark:border-blue-400 ring-2 ring-blue-500/20 shadow-sm'
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500',
        ].join(' '),
      }, [
        h('span', {
          class: `text-sm truncate ${selectedLabel.value ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-400 dark:text-gray-500'}`,
        }, selectedLabel.value || props.placeholder),
        searching.value
          ? h('svg', { class: 'animate-spin w-4 h-4 flex-shrink-0 ml-2 text-blue-500', fill: 'none', viewBox: '0 0 24 24' }, [
              h('circle', { class: 'opacity-25', cx: '12', cy: '12', r: '10', stroke: 'currentColor', 'stroke-width': '4' }),
              h('path',   { class: 'opacity-75', fill: 'currentColor', d: 'M4 12a8 8 0 018-8v8z' }),
            ])
          : h('svg', {
              class: `w-4 h-4 flex-shrink-0 ml-2 transition-transform duration-200 ${isOpen.value ? 'rotate-180 text-blue-500' : 'text-gray-400'}`,
              fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24',
            }, [h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M19 9l-7 7-7-7' })]),
      ])

      const panel = h(Teleport, { to: 'body' }, [
        h(Transition, {
          'enter-active-class': 'transition-all duration-200 ease-out',
          'enter-from-class':   'opacity-0 translate-y-1 scale-[0.98]',
          'enter-to-class':     'opacity-100 translate-y-0 scale-100',
          'leave-active-class': 'transition-all duration-150 ease-in',
          'leave-from-class':   'opacity-100 translate-y-0 scale-100',
          'leave-to-class':     'opacity-0 translate-y-1 scale-[0.98]',
        }, {
          default: () => isOpen.value
            ? h('div', {
                id: 'itbl-drop-panel',
                style: { position: 'fixed', top: `${pos.top}px`, left: `${pos.left}px`, width: `${pos.width}px`, zIndex: 99999 },
                class: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl shadow-2xl overflow-hidden',
              }, [
                h('div', { class: 'p-2.5 border-b border-gray-100 dark:border-gray-700' }, [
                  h('div', { class: 'relative' }, [
                    searching.value
                      ? h('svg', { class: 'absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-blue-500 animate-spin pointer-events-none', fill: 'none', viewBox: '0 0 24 24' }, [
                          h('circle', { class: 'opacity-25', cx: '12', cy: '12', r: '10', stroke: 'currentColor', 'stroke-width': '4' }),
                          h('path',   { class: 'opacity-75', fill: 'currentColor', d: 'M4 12a8 8 0 018-8v8z' }),
                        ])
                      : h('svg', { class: 'absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
                          h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' }),
                        ]),
                    h('input', {
                      ref: searchRef,
                      value: search.value,
                      onInput: (e: Event) => {
                        const q = (e.target as HTMLInputElement).value
                        search.value = q
                        if (props.searchApi) scheduleSearch(q)
                      },
                      type: 'text', placeholder: 'Search…',
                      class: 'w-full pl-8 pr-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-400',
                    }),
                  ]),
                ]),
                h('div', { class: 'overflow-y-auto max-h-52 py-1' },
                  filtered.value.length
                    ? filtered.value.map(opt => h('div', {
                        key: opt.value, onClick: () => select(opt),
                        class: [
                          'px-3 py-2.5 text-sm cursor-pointer flex items-center gap-2.5 transition-colors',
                          opt.value === props.modelValue
                            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/60',
                        ].join(' '),
                      }, [
                        opt.value === props.modelValue
                          ? h('svg', { class: 'w-3.5 h-3.5 text-blue-500 flex-shrink-0', fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
                              h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2.5', d: 'M5 13l4 4L19 7' }),
                            ])
                          : h('span', { class: 'w-3.5 flex-shrink-0' }),
                        opt.label,
                      ])
                    )
                    : [h('div', { class: 'px-3 py-8 text-center' }, [
                        h('p', { class: 'text-xs text-gray-400' },
                          searching.value ? 'Searching…' : search.value ? `No results for "${search.value}"` : 'No options available'
                        ),
                      ])]
                ),
              ])
            : null,
        }),
      ])

      return h('div', { class: 'relative w-full' }, [trigger, panel])
    }
  },
})

// ─────────────────────────────────────────────────────────────────────────────
// ItemTable — main component
// ─────────────────────────────────────────────────────────────────────────────
const props = withDefaults(defineProps<{
  title:      string
  items: {
    product:          number | string | null
    supplier?:        number | string | null
    quantity:         number
    price:            number
    available_stock?: number
    expiry_date?:     string | null
  }[]
<<<<<<< HEAD
  products?:        { id: number; product_name: string }[] | null
  suppliers?:       { id: number; name: string }[]         | null
  showStock?:       boolean
  showExpiry?:      boolean
  disabled?:        boolean
  searchProducts?:  ((q: string) => Promise<void>)                                     | null
  searchSuppliers?: ((q: string, productId?: number | string | null) => Promise<void>) | null
}>(), {
  products:        () => [],
  suppliers:       null,        // null = no supplier column; [] = show column (even if empty)
  showStock:       false,
  showExpiry:      false,
  disabled:        false,
  searchProducts:  null,
  searchSuppliers: null,
})
=======
  products:   { id: number; product_name: string; sku?: string | null }[]
  suppliers?: { id: number; name: string }[]
  showStock?:  boolean
  showExpiry?: boolean
  disabled?:   boolean
}>()
>>>>>>> fac3a16d0aa24411a657d1313a97cbc687a8b2ec

const todayDate = new Date().toISOString().split('T')[0]

const emit = defineEmits<{
  (e: 'add'): void
  (e: 'remove', index: number): void
  (e: 'product-change',  item: any, index: number): void
  (e: 'supplier-change', item: any, index: number): void
}>()

<<<<<<< HEAD
// Supplier column is shown only when the parent passes the suppliers prop (even as [])
// Pass :suppliers="undefined" or omit the prop to hide the column (e.g. PurchaseModal without supplier)
// Pass :suppliers="suppliers" (even empty array) to show the column (e.g. SaleModal)
const hasSupplierColumn = computed(() => props.suppliers !== null && props.suppliers !== undefined)

const productsForSelect = computed(() =>
  Array.isArray(props.products)
    ? props.products.map(p => ({ value: p.id, label: p.product_name }))
    : []
)
const suppliersForSelect = computed(() =>
  Array.isArray(props.suppliers)
    ? props.suppliers.map(s => ({ value: s.id, label: s.name }))
    : []
)
=======
const productsForSelect  = computed(() => props.products.map(p => ({ value: p.id, label: p.sku ? `${p.product_name} (${p.sku})` : p.product_name })))
const suppliersForSelect = computed(() => (props.suppliers ?? []).map(s => ({ value: s.id, label: s.name })))
>>>>>>> fac3a16d0aa24411a657d1313a97cbc687a8b2ec

const fmtLine = (n: number) => n.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')

function handleProductChange(value: any, item: any, index: number) {
  item.product  = value
  item.supplier = null   // always reset supplier when product changes
  emit('product-change', item, index)
}

function handleSupplierChange(value: any, item: any, index: number) {
  item.supplier = value
  emit('supplier-change', item, index)
}
</script>
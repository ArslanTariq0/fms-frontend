<template>
  <div
    class="relative border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-white dark:bg-gray-800 shadow-sm hover:shadow-md transition-shadow duration-200"
  >
    <!-- Header -->
    <div class="flex items-center gap-3 mb-6">
      <div class="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
        <slot name="icon" />
      </div>
      <h3 class="text-xl font-bold text-gray-900 dark:text-white">
        {{ title }}
      </h3>
    </div>

    <!-- Column Headers -->
    <div
      :class="[
        'grid gap-4 mb-4 pb-3 border-b-2 border-gray-200 dark:border-gray-700',
        showStock
          ? 'grid-cols-[2fr_1fr_1fr_1fr_1fr_auto]'
          : 'grid-cols-[2fr_1fr_1fr_1fr_auto]'
      ]"
    >
      <span class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Product *</span>
      <span class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-center">Quantity *</span>
      <span v-if="showStock" class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-center">Stock</span>
      <span class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-right">Price *</span>
      <span class="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide text-right">Total</span>
      <span class="w-10"></span>
    </div>

    <!-- Rows -->
    <div class="space-y-3 max-h-[300px] overflow-y-auto">
      <div
        v-for="(item, index) in items"
        :key="index"
        :class="[
          'grid gap-4 items-center bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-200',
          showStock
            ? 'grid-cols-[2fr_1fr_1fr_1fr_1fr_auto]'
            : 'grid-cols-[2fr_1fr_1fr_1fr_auto]'
        ]"
      >
        <!-- Product — teleported dropdown -->
        <ProductDropdown
          :model-value="item.product"
          :options="productsForSelect"
          :disabled="disabled"
          @update:model-value="handleProductChange($event, item, index)"
        />

        <!-- Quantity -->
        <input
          type="number"
          min="1"
          v-model.number="item.quantity"
          :disabled="disabled"
          class="w-full px-3 py-2 border rounded-md text-center bg-white dark:bg-gray-700 dark:text-white border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        />

        <!-- Available Stock -->
        <input
          v-if="showStock"
          disabled
          :value="item.available_stock ?? 0"
          class="w-full px-3 py-2 border rounded-md text-center bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600 font-semibold"
          :class="{
            'text-green-600': (item.available_stock ?? 0) > 10,
            'text-yellow-600': (item.available_stock ?? 0) > 0 && (item.available_stock ?? 0) <= 10,
            'text-red-600': (item.available_stock ?? 0) === 0,
          }"
        />

        <!-- Price -->
        <input
          type="number"
          min="0.01"
          step="0.01"
          v-model.number="item.price"
          :disabled="disabled"
          class="w-full px-3 py-2 border rounded-md text-right bg-white dark:bg-gray-700 dark:text-white border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          :class="{ 'border-red-500 bg-red-50 dark:bg-red-900/20': item.price <= 0 }"
        />

        <!-- Total -->
        <input
          disabled
          :value="(item.quantity || 0) * (item.price || 0)"
          class="w-full px-3 py-2 bg-blue-50 dark:bg-blue-900/30 text-right font-bold border rounded-md border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100"
        />

        <!-- Remove -->
        <button
          v-if="items.length > 1 && !disabled"
          type="button"
          @click="$emit('remove', index)"
          class="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200"
        >
          ✖
        </button>
        <span v-else class="w-10" />
      </div>
    </div>

    <!-- Add Button -->
    <button
      v-if="!disabled"
      type="button"
      @click="$emit('add')"
      class="mt-6 w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200"
    >
      + Add Another Product
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, ref, watch, nextTick, onMounted, onUnmounted, h, Teleport, Transition } from 'vue'

// ── ProductDropdown — inline teleported component ────────────────────────────
// Renders the trigger in-place but portals the dropdown panel to <body> so it
// is never clipped by overflow:hidden / max-height on parent scroll containers.
const ProductDropdown = defineComponent({
  name: 'ProductDropdown',
  props: {
    modelValue: { type: [Number, String, null] as any, default: null },
    options: { type: Array as () => { value: number | string; label: string }[], required: true },
    disabled: { type: Boolean, default: false }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const isOpen = ref(false)
    const search = ref('')
    const triggerRef = ref<HTMLElement | null>(null)
    const searchRef = ref<HTMLInputElement | null>(null)

    // Position of the floating panel
    const dropPos = ref({ top: 0, left: 0, width: 0, openUp: false })

    const selectedLabel = computed(
      () => props.options.find(o => o.value === props.modelValue)?.label ?? null
    )

    const filtered = computed(() =>
      props.options.filter(o => o.label.toLowerCase().includes(search.value.toLowerCase()))
    )

    function calcPosition() {
      if (!triggerRef.value) return
      const rect = triggerRef.value.getBoundingClientRect()
      const spaceBelow = window.innerHeight - rect.bottom
      const spaceAbove = rect.top
      const panelH = 260 // approximate max panel height
      const openUp = spaceBelow < panelH && spaceAbove > spaceBelow

      dropPos.value = {
        top: openUp ? rect.top + window.scrollY - panelH : rect.bottom + window.scrollY + 4,
        left: rect.left + window.scrollX,
        width: rect.width,
        openUp
      }
    }

    function open() {
      if (props.disabled) return
      calcPosition()
      isOpen.value = true
      search.value = ''
      nextTick(() => searchRef.value?.focus())
    }

    function close() {
      isOpen.value = false
      search.value = ''
    }

    function toggle() {
      isOpen.value ? close() : open()
    }

    function select(opt: { value: number | string; label: string }) {
      emit('update:modelValue', opt.value)
      close()
    }

    // Close on outside click
    function onDocClick(e: MouseEvent) {
      if (!triggerRef.value) return
      const panel = document.getElementById('item-table-drop-panel')
      if (
        !triggerRef.value.contains(e.target as Node) &&
        !panel?.contains(e.target as Node)
      ) close()
    }

    function onEsc(e: KeyboardEvent) { if (e.key === 'Escape') close() }

    // Reposition on scroll / resize
    function onScroll() { if (isOpen.value) calcPosition() }

    onMounted(() => {
      document.addEventListener('mousedown', onDocClick)
      document.addEventListener('keydown', onEsc)
      window.addEventListener('scroll', onScroll, true)
      window.addEventListener('resize', onScroll)
    })
    onUnmounted(() => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onEsc)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    })

    return () => {
      const pos = dropPos.value

      // Trigger button
      const trigger = h(
        'button',
        {
          ref: triggerRef,
          type: 'button',
          disabled: props.disabled,
          onClick: toggle,
          class: [
            'w-full flex items-center justify-between px-3 py-2 text-sm rounded-md border transition-all duration-150 bg-white dark:bg-gray-700 focus:outline-none',
            props.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
            isOpen.value
              ? 'border-blue-500 dark:border-blue-400 ring-2 ring-blue-500/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
          ].flat().join(' ')
        },
        [
          h('span', {
            class: selectedLabel.value
              ? 'text-gray-900 dark:text-white truncate'
              : 'text-gray-400 dark:text-gray-500'
          }, selectedLabel.value || 'Select product'),
          h('svg', {
            class: ['w-4 h-4 flex-shrink-0 ml-2 transition-transform duration-200', isOpen.value ? 'rotate-180 text-blue-500' : 'text-gray-400'].join(' '),
            fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24'
          }, [
            h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M19 9l-7 7-7-7' })
          ])
        ]
      )

      // Teleported dropdown panel
      const panel = h(Teleport, { to: 'body' }, [
        h(Transition, {
          'enter-active-class': 'transition-all duration-200 ease-out',
          'enter-from-class': 'opacity-0 -translate-y-1 scale-[0.98]',
          'enter-to-class': 'opacity-100 translate-y-0 scale-100',
          'leave-active-class': 'transition-all duration-150 ease-in',
          'leave-from-class': 'opacity-100 translate-y-0 scale-100',
          'leave-to-class': 'opacity-0 -translate-y-1 scale-[0.98]'
        }, {
          default: () => isOpen.value ? h('div', {
            id: 'item-table-drop-panel',
            style: {
              position: 'fixed',
              top: `${pos.top}px`,
              left: `${pos.left}px`,
              width: `${pos.width}px`,
              zIndex: 99999
            },
            class: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-2xl overflow-hidden'
          }, [
            // Search input
            h('div', { class: 'p-2 border-b border-gray-100 dark:border-gray-700' }, [
              h('div', { class: 'relative' }, [
                h('svg', {
                  class: 'absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none',
                  fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24'
                }, [h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' })]),
                h('input', {
                  ref: searchRef,
                  value: search.value,
                  onInput: (e: Event) => { search.value = (e.target as HTMLInputElement).value },
                  type: 'text',
                  placeholder: 'Search product…',
                  class: 'w-full pl-8 pr-3 py-1.5 text-sm rounded-md border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30'
                })
              ])
            ]),
            // Options list
            h('div', { class: 'overflow-y-auto max-h-48 py-1' }, [
              filtered.value.length
                ? filtered.value.map(opt =>
                  h('div', {
                    key: opt.value,
                    onClick: () => select(opt),
                    class: [
                      'px-3 py-2 text-sm cursor-pointer flex items-center gap-2.5 transition-colors duration-100',
                      opt.value === props.modelValue
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                    ].join(' ')
                  }, [
                    opt.value === props.modelValue
                      ? h('svg', {
                        class: 'w-3.5 h-3.5 text-blue-500 flex-shrink-0',
                        fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24'
                      }, [h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2.5', d: 'M5 13l4 4L19 7' })])
                      : h('span', { class: 'w-3.5 flex-shrink-0' }),
                    opt.label
                  ])
                )
                : [h('div', { class: 'px-3 py-6 text-center' }, [
                  h('p', { class: 'text-xs text-gray-400 dark:text-gray-500' }, `No results for "${search.value}"`)
                ])]
            ])
          ]) : null
        })
      ])

      return h('div', { class: 'relative w-full' }, [trigger, panel])
    }
  }
})

// ── Main ItemTable props / emits ──────────────────────────────────────────────
const props = defineProps<{
  title: string
  items: {
    product: number | string | null
    quantity: number
    price: number
    available_stock?: number
  }[]
  products: {
    id: number
    product_name: string
  }[]
  showStock?: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'add'): void
  (e: 'remove', index: number): void
  (e: 'product-change', item: any, index: number): void
}>()

const productsForSelect = computed(() =>
  props.products.map(p => ({ value: p.id, label: p.product_name }))
)

const handleProductChange = (value: any, item: any, index: number) => {
  item.product = value
  emit('product-change', item, index)
}
</script>

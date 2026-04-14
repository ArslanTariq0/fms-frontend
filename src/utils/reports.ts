// Shared utilities for report pages

export const formatCurrency = (v: number | string | null | undefined): string => {
  const n = typeof v === 'string' ? parseFloat(v) : (v ?? 0)
  return 'Rs. ' + (isNaN(n) ? '0.00' : n.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))
}

export const formatNumber = (v: number | string | null | undefined): string => {
  const n = typeof v === 'string' ? parseFloat(v) : (v ?? 0)
  return isNaN(n) ? '0' : n.toLocaleString('en-PK')
}

export const formatPct = (v: number | null | undefined): string => {
  return (v ?? 0).toFixed(2) + '%'
}

export const firstOfMonth = (): string => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

export const today = (): string => new Date().toISOString().slice(0, 10)

export const formatDate = (iso: string | null | undefined): string => {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' })
}

export const exportCSV = (
  headers: string[],
  rows: (string | number | null | undefined)[][],
  filename: string,
) => {
  const escape = (v: string | number | null | undefined): string => {
    const s = String(v ?? '')
    return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s
  }
  const lines = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export const buildParams = (filters: Record<string, any>): string => {
  const p = new URLSearchParams()
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.append(k, String(v))
  })
  return p.toString()
}

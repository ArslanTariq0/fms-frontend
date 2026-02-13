export const formatDate = (value?: string | Date | null): string => {
  if (!value) return '-'

  const date = new Date(value)

  if (isNaN(date.getTime())) return '-'

  return date.toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export const formatDateTime = (value?: string | Date | null): string => {
  if (!value) return '-'

  const date = new Date(value)

  if (isNaN(date.getTime())) return '-'

  return date.toLocaleString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

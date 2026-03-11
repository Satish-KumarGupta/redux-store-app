/**
 * Format a number as INR currency string
 */
export const formatPrice = (amount: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

/**
 * Calculate discount percentage
 */
export const discountPercent = (original: number, current: number): number =>
  Math.round(((original - current) / original) * 100)

/**
 * Truncate text to a max length with ellipsis
 */
export const truncate = (text: string, max = 80): string =>
  text.length <= max ? text : text.slice(0, max).trimEnd() + '…'

/**
 * Generate a unique id
 */
export const uid = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

/**
 * Format a date string to locale date
 */
export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

/**
 * Clamp a number between min and max
 */
export const clamp = (val: number, min: number, max: number): number =>
  Math.min(Math.max(val, min), max)

/**
 * Display formatting shared by every page.
 *
 * The locale is fixed so the server and the browser print the same text: an
 * environment-dependent format makes React discard the server-rendered page.
 */
const LOCALE = 'en-US'

const numberFormat = new Intl.NumberFormat(LOCALE)

export function formatNumber(value: number): string {
  return numberFormat.format(value)
}

/** `pluralize(1, 'file')` → "1 file"; `pluralize(1200, 'file')` → "1,200 files". */
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`
}

export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`
}

export function formatDate(
  value: string | Date,
  { withTime = false, timeZone }: { withTime?: boolean; timeZone?: string } = {}
): string {
  return new Intl.DateTimeFormat(LOCALE, {
    dateStyle: 'medium',
    ...(withTime && { timeStyle: 'short' }),
    timeZone,
  }).format(new Date(value))
}

/** Up to two initials: "Marina Costa" → "MC". */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

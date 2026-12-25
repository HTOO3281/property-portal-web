import type { Language } from '@/lib/i18n'
import type { Purpose } from '@/types/api'

export const MMK_PER_LAKH = 100_000

const lakhsFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/** Convert an integer MMK amount to Lakhs (number, rounded to 2 decimals). */
export function mmkToLakhs(priceMmk: number): number {
  return Math.round((priceMmk / MMK_PER_LAKH) * 100) / 100
}

/** Convert Lakhs (possibly fractional) to an integer MMK amount. */
export function lakhsToMmk(lakhs: number): number {
  return Math.round(lakhs * MMK_PER_LAKH)
}

/**
 * Format an integer MMK price for display in Lakhs.
 *   formatLakhs(450_000_000, 'SALE') → "4,500 Lakhs"
 *   formatLakhs(1_200_000, 'RENT')   → "12 Lakhs / month"
 *   formatLakhs(350_000, 'SALE')     → "3.5 Lakhs"
 * Max 2 decimals, trailing zeros trimmed.
 */
export function formatLakhs(
  priceMmk: number,
  purpose: Purpose,
  lang: Language = 'my',
): string {
  const safe = Number.isFinite(priceMmk) ? priceMmk : 0
  const formatted = lakhsFormatter.format(mmkToLakhs(safe))
  if (lang === 'en') {
    const text = `${formatted} Lakhs`
    return purpose === 'RENT' ? `${text} / month` : text
  }
  if (lang === 'ja') {
    const text = `${formatted} ラック`
    return purpose === 'RENT' ? `${text} / 月` : text
  }
  const text = `${formatted} သိန်း`
  return purpose === 'RENT' ? `${text} / လ` : text
}

/** Format an integer MMK amount with grouping. */
export function formatMmk(priceMmk: number, lang: Language = 'my'): string {
  const formatted = new Intl.NumberFormat('en-US').format(priceMmk)
  if (lang === 'en') return `${formatted} MMK`
  if (lang === 'ja') return `${formatted} MMK`
  return `${formatted} ကျပ်`
}

/* ---------- Phones (Myanmar `09xxxxxxx`) ---------- */

export const MM_PHONE_REGEX = /^09\d{7,9}$/

/** "09xxxxxxxxx" → "+959xxxxxxxxx". Returns null for empty input. */
export function toInternationalPhone(phone: string | null | undefined): string | null {
  if (!phone) return null
  const digits = phone.replace(/[^\d+]/g, '')
  if (digits.startsWith('+95')) return digits
  if (digits.startsWith('95')) return `+${digits}`
  if (digits.startsWith('0')) return `+95${digits.slice(1)}`
  return `+95${digits}`
}

export function telLink(phone: string | null | undefined): string | null {
  const intl = toInternationalPhone(phone)
  return intl ? `tel:${intl}` : null
}

export function viberLink(phone: string | null | undefined): string | null {
  const intl = toInternationalPhone(phone)
  return intl ? `viber://chat?number=${encodeURIComponent(intl)}` : null
}

export function messengerLink(username: string | null | undefined): string | null {
  const u = username?.trim().replace(/^@/, '')
  return u ? `https://m.me/${encodeURIComponent(u)}` : null
}

/** Partly mask a phone number: "09123456789" → "0912 ••• ••89". */
export function maskPhone(phone: string): string {
  if (phone.length <= 6) return phone.replace(/.(?=.{2})/g, '•')
  const head = phone.slice(0, 4)
  const tail = phone.slice(-2)
  return `${head} ${'•'.repeat(phone.length - 6)} ${tail}`
}

/* ---------- Dates ---------- */

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function timeAgo(iso: string | null | undefined, now: Date = new Date()): string {
  if (!iso) return ''
  const d = new Date(iso)
  const diff = Math.max(0, now.getTime() - d.getTime())
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'ယခုလေးတင်'
  if (mins < 60) return `${mins} မိနစ်အကြာ`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} နာရီအကြာ`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} ရက်အကြာ`
  return formatDate(iso)
}

import type { Lang } from '../data/menu'
import { STRINGS } from '../i18n/strings'

const grouping = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

/** Digits only, grouped like the printed menu: 1,000,000 */
export function formatAmount(value: number): string {
  return grouping.format(value)
}

/** Full price string in Lebanese pounds, e.g. "1,000,000 L.L." / "1,000,000 ل.ل." — never converted. */
export function formatPrice(value: number, lang: Lang): string {
  return `${formatAmount(value)} ${STRINGS[lang].currency}`
}

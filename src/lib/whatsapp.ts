import { SITE } from '../config/site'
import type { Lang, MenuItem } from '../data/menu'
import { STRINGS } from '../i18n/strings'
import { formatPrice } from './format'

export type OrderType = 'pickup' | 'delivery'

export interface OrderDetails {
  type: OrderType
  name: string
  phone: string
  address: string
  notes: string
}

export interface OrderLine {
  item: MenuItem
  qty: number
}

/** Plain-text order message in the active language. */
export function buildOrderMessage(lines: OrderLine[], details: OrderDetails, lang: Lang): string {
  const t = STRINGS[lang]
  const w = t.wa
  const typeLabel = details.type === 'delivery' ? t.checkout.delivery : t.checkout.pickup
  const subtotal = lines.reduce((sum, l) => sum + l.item.price * l.qty, 0)

  const itemLines = lines.map(({ item, qty }) => {
    // In Arabic, keep the English menu name alongside so the kitchen can match it.
    const name =
      lang === 'ar' && item.name.ar !== item.name.en ? `${item.name.ar} (${item.name.en})` : item.name[lang]
    const unit = formatPrice(item.price, lang)
    return qty > 1
      ? `${qty}x ${name} — ${unit} (${formatPrice(item.price * qty, lang)})`
      : `${qty}x ${name} — ${unit}`
  })

  const out: string[] = [
    w.greeting,
    '',
    w.intro,
    '',
    `${w.type}: ${typeLabel}`,
    '',
    w.customer,
    `${w.name}: ${details.name.trim()}`,
    `${w.phone}: ${details.phone.trim()}`,
  ]
  if (details.type === 'delivery') out.push(`${w.address}: ${details.address.trim()}`)
  out.push('', w.items, ...itemLines, '', `${w.subtotal}: ${formatPrice(subtotal, lang)}`)
  if (details.notes.trim()) out.push('', `${w.notes}: ${details.notes.trim()}`)
  return out.join('\n')
}

export function whatsappLink(message: string): string {
  return `${SITE.whatsappUrl}?text=${encodeURIComponent(message)}`
}

export function quickChatLink(lang: Lang): string {
  return whatsappLink(STRINGS[lang].wa.quick)
}

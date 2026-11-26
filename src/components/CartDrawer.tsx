import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check, MessageCircle, Trash2, X } from 'lucide-react'
import { useCart } from '../cart/CartContext'
import { useLang } from '../i18n/LanguageContext'
import { formatAmount, formatPrice } from '../lib/format'
import { DUR, EASE } from '../lib/motion'
import { buildOrderMessage, quickChatLink, whatsappLink, type OrderDetails, type OrderType } from '../lib/whatsapp'
import { QuantityControl } from './QuantityControl'

type View = 'cart' | 'checkout' | 'sent'
type FieldErrors = Partial<Record<'name' | 'phone' | 'address', string>>

const EMPTY_DETAILS: OrderDetails = { type: 'pickup', name: '', phone: '', address: '', notes: '' }

function validPhone(raw: string) {
  const cleaned = raw.replace(/[\s\-().]/g, '')
  return /^\+?\d{7,15}$/.test(cleaned)
}

export function CartDrawer() {
  const cart = useCart()
  const { t, lang, dir } = useLang()
  const reduce = useReducedMotion()
  const [view, setView] = useState<View>('cart')
  const [details, setDetails] = useState<OrderDetails>(EMPTY_DETAILS)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [sentUrl, setSentUrl] = useState('')
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const restoreRef = useRef<HTMLElement | null>(null)
  const titleId = useId()

  const { isOpen, close } = cart

  // Dialog behaviour: scroll lock, Esc, focus trap, focus restore.
  useEffect(() => {
    if (!isOpen) return
    restoreRef.current = document.activeElement as HTMLElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const raf = requestAnimationFrame(() => closeRef.current?.focus())
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
      }
      if (e.key === 'Tab' && panelRef.current) {
        const nodes = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((n) => n.offsetParent !== null)
        if (!nodes.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(raf)
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
      restoreRef.current?.focus?.({ preventScroll: true })
    }
  }, [isOpen, close])

  // Re-entering an empty cart always starts at the cart view
  useEffect(() => {
    if (isOpen && cart.count === 0 && view === 'checkout') setView('cart')
  }, [isOpen, cart.count, view])

  // Reset the "sent" confirmation next time the drawer opens
  useEffect(() => {
    if (!isOpen && view === 'sent') setView('cart')
  }, [isOpen, view])

  const goto = (v: View) => {
    setView(v)
    requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus())
  }

  const update = <K extends keyof OrderDetails>(key: K, value: OrderDetails[K]) => {
    setDetails((d) => ({ ...d, [key]: value }))
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: FieldErrors = {}
    if (!details.name.trim()) next.name = t.checkout.errors.name
    if (!details.phone.trim()) next.phone = t.checkout.errors.phone
    else if (!validPhone(details.phone)) next.phone = t.checkout.errors.phoneFormat
    if (details.type === 'delivery' && !details.address.trim()) next.address = t.checkout.errors.address
    setErrors(next)
    const firstBad = (['name', 'phone', 'address'] as const).find((k) => next[k])
    if (firstBad) {
      document.getElementById(`co-${firstBad}`)?.focus()
      return
    }
    const url = whatsappLink(buildOrderMessage(cart.lines, details, lang))
    setSentUrl(url)
    const w = window.open(url, '_blank')
    if (w) w.opener = null
    else window.location.href = url
    goto('sent')
  }

  const offscreen = dir === 'rtl' ? '-100%' : '100%'
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft
  const title = view === 'checkout' ? t.checkout.title : view === 'sent' ? t.checkout.sentTitle : t.cart.title

  const viewMotion = {
    initial: { opacity: 0, x: reduce ? 0 : dir === 'rtl' ? -24 : 24 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: reduce ? 0 : dir === 'rtl' ? 24 : -24, transition: { duration: 0.14 } },
    transition: { duration: DUR.base, ease: EASE },
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50" key="cart-root">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: DUR.base }}
            onClick={close}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ x: offscreen }}
            animate={{ x: 0 }}
            exit={{ x: offscreen, transition: { duration: 0.3, ease: EASE } }}
            transition={{ duration: 0.5, ease: EASE }}
            className="absolute inset-y-0 end-0 flex w-full max-w-[30rem] flex-col border-s border-line bg-char shadow-[0_0_80px_rgba(0,0,0,0.6)]"
          >
            {/* Header */}
            <div className="flex h-[var(--nav-h)] shrink-0 items-center gap-2 border-b border-line px-3 sm:px-5">
              {view === 'checkout' && (
                <button
                  type="button"
                  onClick={() => goto('cart')}
                  aria-label={t.checkout.back}
                  className="grid size-11 place-items-center rounded-full text-mute hover:bg-char-2 hover:text-bone"
                >
                  <BackIcon className="size-5" aria-hidden />
                </button>
              )}
              <h2 id={titleId} className="display ms-2 me-auto text-[2rem] text-bone ar:text-xl">
                {title}
                {view === 'cart' && cart.count > 0 && (
                  <span className="tabular ms-3 align-middle font-sans text-sm font-medium normal-case tracking-normal text-mute">
                    {t.cart.count(cart.count)}
                  </span>
                )}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label={t.cart.close}
                className="grid size-11 place-items-center rounded-full text-bone hover:bg-char-2"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {view === 'cart' && (
                <motion.div key="cart" {...viewMotion} className="flex min-h-0 flex-1 flex-col">
                  {cart.count === 0 ? (
                    <EmptyState onBrowse={close} />
                  ) : (
                    <>
                      <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6">
                        <AnimatePresence initial={false}>
                          {cart.lines.map(({ item, qty }) => (
                            <motion.li
                              key={item.id}
                              layout={!reduce}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0, x: dir === 'rtl' ? -40 : 40, transition: { duration: 0.2 } }}
                              transition={{ duration: DUR.base, ease: EASE }}
                              className="border-b border-line py-5"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="font-semibold leading-snug text-bone">{item.name[lang]}</p>
                                  <p className="tabular mt-1 text-sm text-mute">
                                    {formatPrice(item.price, lang)} <span className="text-mute/80">{t.cart.each}</span>
                                  </p>
                                </div>
                                <p className="tabular shrink-0 font-semibold text-bone">
                                  {formatAmount(item.price * qty)}
                                  <span className="ms-1 text-xs font-medium text-mute">{t.currency}</span>
                                </p>
                              </div>
                              <div className="mt-3 flex items-center justify-between">
                                <QuantityControl item={item} variant="cart" />
                                <button
                                  type="button"
                                  onClick={() => cart.remove(item.id)}
                                  aria-label={t.cart.remove(item.name[lang])}
                                  className="grid size-11 place-items-center rounded-full text-mute transition-colors hover:bg-char-2 hover:text-danger"
                                >
                                  <Trash2 className="size-[1.1rem]" aria-hidden />
                                </button>
                              </div>
                            </motion.li>
                          ))}
                        </AnimatePresence>
                      </ul>
                      <div className="shrink-0 border-t border-line bg-char px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
                        <Subtotal value={cart.subtotal} />
                        <p className="mt-1 text-[0.8rem] text-mute">{t.cart.subtotalNote}</p>
                        <button
                          type="button"
                          data-autofocus
                          onClick={() => goto('checkout')}
                          className="mt-5 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-shrimp text-base font-semibold text-ink transition-[background-color,transform] duration-200 hover:bg-bone active:scale-[0.98]"
                        >
                          {t.cart.checkout}
                        </button>
                        <button
                          type="button"
                          onClick={cart.clear}
                          className="mx-auto mt-2 block h-11 px-4 text-sm text-mute underline-offset-4 hover:text-bone hover:underline"
                        >
                          {t.cart.clear}
                        </button>
                      </div>
                    </>
                  )}
                </motion.div>
              )}

              {view === 'checkout' && (
                <motion.form
                  key="checkout"
                  {...viewMotion}
                  noValidate
                  onSubmit={submit}
                  className="flex min-h-0 flex-1 flex-col"
                >
                  <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-6 sm:px-6">
                    <OrderTypeField value={details.type} onChange={(v) => update('type', v)} />

                    <Field id="co-name" label={t.checkout.name} error={errors.name}>
                      <input
                        id="co-name"
                        data-autofocus
                        type="text"
                        autoComplete="name"
                        value={details.name}
                        onChange={(e) => update('name', e.target.value)}
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? 'co-name-err' : undefined}
                        required
                        className={inputCls(!!errors.name)}
                      />
                    </Field>

                    <Field id="co-phone" label={t.checkout.phone} error={errors.phone}>
                      <input
                        id="co-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        dir="ltr"
                        placeholder="+961 …"
                        value={details.phone}
                        onChange={(e) => update('phone', e.target.value)}
                        aria-invalid={!!errors.phone}
                        aria-describedby={errors.phone ? 'co-phone-err' : undefined}
                        required
                        className={`${inputCls(!!errors.phone)} rtl:text-end`}
                      />
                    </Field>

                    <AnimatePresence initial={false}>
                      {details.type === 'delivery' && (
                        <motion.div
                          key="address"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: DUR.base, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <Field id="co-address" label={t.checkout.address} hint={t.checkout.addressHint} error={errors.address}>
                            <textarea
                              id="co-address"
                              rows={2}
                              autoComplete="street-address"
                              value={details.address}
                              onChange={(e) => update('address', e.target.value)}
                              aria-invalid={!!errors.address}
                              aria-describedby={`co-address-hint${errors.address ? ' co-address-err' : ''}`}
                              required
                              className={`${inputCls(!!errors.address)} resize-none py-3`}
                            />
                          </Field>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <Field id="co-notes" label={t.checkout.notes} optional hint={t.checkout.notesHint}>
                      <textarea
                        id="co-notes"
                        rows={2}
                        value={details.notes}
                        onChange={(e) => update('notes', e.target.value)}
                        aria-describedby="co-notes-hint"
                        className={`${inputCls(false)} resize-none py-3`}
                      />
                    </Field>
                  </div>

                  <div className="shrink-0 border-t border-line bg-char px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
                    {Object.values(errors).some(Boolean) && (
                      <p role="alert" className="mb-3 text-sm font-medium text-danger">
                        {t.checkout.errorSummary}
                      </p>
                    )}
                    <Subtotal value={cart.subtotal} />
                    <button
                      type="submit"
                      className="mt-5 inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-shrimp text-base font-semibold text-ink transition-[background-color,transform] duration-200 hover:bg-bone active:scale-[0.98]"
                    >
                      <MessageCircle className="size-5" aria-hidden />
                      {t.checkout.send}
                    </button>
                  </div>
                </motion.form>
              )}

              {view === 'sent' && (
                <motion.div key="sent" {...viewMotion} className="flex flex-1 flex-col justify-center px-6 pb-16 sm:px-8">
                  <span className="grid size-14 place-items-center rounded-full border border-shrimp text-shrimp">
                    <Check className="size-6" aria-hidden />
                  </span>
                  <p className="mt-6 max-w-[34ch] text-lg leading-relaxed text-bone/85">{t.checkout.sentBody}</p>
                  <a
                    href={sentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-autofocus
                    className="mt-8 inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-shrimp px-6 font-semibold text-ink hover:bg-bone"
                  >
                    <MessageCircle className="size-5" aria-hidden />
                    {t.checkout.reopen}
                  </a>
                  <button
                    type="button"
                    onClick={close}
                    className="mt-3 inline-flex h-12 items-center justify-center rounded-full border border-line-strong px-6 font-semibold text-bone hover:border-bone"
                  >
                    {t.checkout.done}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

function inputCls(invalid: boolean) {
  return `block w-full rounded-xl border bg-ink px-4 min-h-12 text-base text-bone placeholder:text-mute/60 transition-colors duration-200 focus:outline-none focus-visible:outline-none focus:border-shrimp focus:ring-2 focus:ring-shrimp/25 ${
    invalid ? 'border-danger' : 'border-line-strong hover:border-bone/40'
  }`
}

function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  optional?: boolean
  children: React.ReactNode
}) {
  const { t } = useLang()
  return (
    <div>
      <label htmlFor={id} className="mb-2 flex items-baseline gap-2 text-sm font-semibold text-bone">
        {label}
        {optional && <span className="text-xs font-normal text-mute">({t.checkout.optional})</span>}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-[0.8rem] text-mute">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-[0.85rem] font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

function OrderTypeField({ value, onChange }: { value: OrderType; onChange: (v: OrderType) => void }) {
  const { t } = useLang()
  const options: { v: OrderType; label: string }[] = [
    { v: 'pickup', label: t.checkout.pickup },
    { v: 'delivery', label: t.checkout.delivery },
  ]
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold text-bone">{t.checkout.type}</legend>
      <div className="relative grid grid-cols-2 rounded-full border border-line-strong bg-ink p-1">
        {options.map((o) => {
          const checked = value === o.v
          return (
            <label
              key={o.v}
              className="relative flex h-12 cursor-pointer items-center justify-center rounded-full text-[0.95rem] font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-shrimp"
            >
              <input
                type="radio"
                name="order-type"
                value={o.v}
                checked={checked}
                onChange={() => onChange(o.v)}
                className="sr-only"
              />
              {checked && (
                <motion.span
                  layoutId="order-type"
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  className="absolute inset-0 rounded-full bg-shrimp"
                />
              )}
              <span className={`relative transition-colors duration-200 ${checked ? 'text-ink' : 'text-mute'}`}>{o.label}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function Subtotal({ value }: { value: number }) {
  const { t } = useLang()
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-sm font-semibold text-mute">{t.cart.subtotal}</span>
      <span className="tabular text-2xl font-bold text-bone">
        {formatAmount(value)}
        <span className="ms-1.5 text-sm font-medium text-mute">{t.currency}</span>
      </span>
    </div>
  )
}

function EmptyState({ onBrowse }: { onBrowse: () => void }) {
  const { t, lang } = useLang()
  return (
    <div className="flex flex-1 flex-col justify-center px-6 pb-16 sm:px-8">
      <span className="double-rule" aria-hidden />
      <p className="display mt-6 text-[3.25rem] text-bone ar:text-3xl">{t.cart.empty}</p>
      <p className="mt-3 max-w-[30ch] text-bone/75">{t.cart.emptyBody}</p>
      <a
        href="#menu"
        data-autofocus
        onClick={onBrowse}
        className="mt-8 inline-flex h-14 items-center justify-center rounded-full bg-shrimp px-6 font-semibold text-ink transition-colors hover:bg-bone"
      >
        {t.cart.browse}
      </a>
      <a
        href={quickChatLink(lang)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex h-12 items-center justify-center gap-2 rounded-full text-sm font-semibold text-mute hover:text-bone"
      >
        <MessageCircle className="size-4" aria-hidden />
        {t.cart.chatInstead}
      </a>
    </div>
  )
}

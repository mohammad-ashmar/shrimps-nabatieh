import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Minus, Plus } from 'lucide-react'
import { useCart } from '../cart/CartContext'
import { useLang } from '../i18n/LanguageContext'
import type { MenuItem } from '../data/menu'
import { DUR, EASE, SPRING } from '../lib/motion'
import { announce } from '../lib/announce'

interface Props {
  item: MenuItem
  /** "menu": round + that morphs into a stepper. "cart": always a compact stepper. */
  variant?: 'menu' | 'cart'
}

export function QuantityControl({ item, variant = 'menu' }: Props) {
  const { quantities, add, setQty } = useCart()
  const { t, lang } = useLang()
  const qty = quantities[item.id] ?? 0
  const name = item.name[lang]
  // Keep keyboard focus when the + button morphs into the stepper (and back).
  const plusRef = useRef<HTMLButtonElement>(null)
  const addRef = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef<'plus' | 'add' | null>(null)
  useEffect(() => {
    const target = pendingFocus.current === 'plus' ? plusRef.current : pendingFocus.current === 'add' ? addRef.current : null
    if (target) {
      target.focus({ preventScroll: true })
      pendingFocus.current = null
    }
  })

  const inc = () => {
    if (qty === 0) {
      if (variant === 'menu' && document.activeElement === addRef.current) pendingFocus.current = 'plus'
      add(item.id)
    }
    else setQty(item.id, qty + 1)
    announce(`${name} — ${t.menu.inOrder(qty + 1)}`)
  }
  const dec = () => {
    if (qty === 1 && variant === 'menu') pendingFocus.current = 'add'
    setQty(item.id, qty - 1)
    announce(`${name} — ${t.menu.inOrder(Math.max(qty - 1, 0))}`)
  }

  const showStepper = variant === 'cart' || qty > 0
  const btn =
    'grid size-11 place-items-center rounded-full transition-[background-color,color,transform] duration-150 active:scale-90'

  return (
    <motion.div layout transition={SPRING} className="relative flex shrink-0 items-center justify-end">
      <AnimatePresence mode="popLayout" initial={false}>
        {showStepper ? (
          <motion.div
            key="stepper"
            layout
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.12 } }}
            transition={{ duration: DUR.fast, ease: EASE }}
            className={`flex items-center rounded-full ${variant === 'menu' ? 'bg-shrimp text-ink' : 'border border-line-strong text-bone'}`}
          >
            <button
              type="button"
              onClick={dec}
              aria-label={t.menu.decrease(name)}
              className={`${btn} ${variant === 'menu' ? 'hover:bg-ink/10' : 'hover:bg-char-2'}`}
            >
              <Minus className="size-4" strokeWidth={2.5} aria-hidden />
            </button>
            <span className="tabular relative w-6 overflow-hidden text-center text-[0.95rem] font-bold" aria-hidden>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={qty}
                  initial={{ y: '-100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '100%', opacity: 0 }}
                  transition={{ duration: DUR.fast, ease: EASE }}
                  className="block"
                >
                  {qty}
                </motion.span>
              </AnimatePresence>
            </span>
            <button
              ref={plusRef}
              type="button"
              onClick={inc}
              aria-label={t.menu.increase(name)}
              className={`${btn} ${variant === 'menu' ? 'hover:bg-ink/10' : 'hover:bg-char-2'}`}
            >
              <Plus className="size-4" strokeWidth={2.5} aria-hidden />
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="add"
            ref={addRef}
            layout
            type="button"
            onClick={inc}
            aria-label={t.menu.add(name)}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.12 } }}
            transition={{ duration: DUR.fast, ease: EASE }}
            className={`${btn} border border-shrimp/70 text-shrimp hover:bg-shrimp hover:text-ink`}
          >
            <Plus className="size-[1.1rem]" strokeWidth={2.25} aria-hidden />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

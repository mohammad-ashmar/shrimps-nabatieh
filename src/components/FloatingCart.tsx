import { AnimatePresence, motion } from 'motion/react'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '../cart/CartContext'
import { useLang } from '../i18n/LanguageContext'
import { useScrolledPast } from '../hooks/useScrollState'
import { formatAmount } from '../lib/format'
import { EASE } from '../lib/motion'

/** Mobile/tablet only. Opens the same drawer as the navbar cart. */
export function FloatingCart() {
  const { count, subtotal, open, isOpen } = useCart()
  const { t } = useLang()
  const pastHero = useScrolledPast(typeof window === 'undefined' ? 600 : window.innerHeight * 0.6)
  const visible = !isOpen && (count > 0 || pastHero)

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-end px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
      <AnimatePresence>
        {visible && (
          <motion.button
            key={count > 0 ? 'bar' : 'dot'}
            type="button"
            onClick={open}
            aria-label={t.cartButton(count)}
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.45, ease: EASE }}
            className={`pointer-events-auto flex items-center rounded-full bg-shrimp text-ink shadow-[0_12px_40px_-8px_rgba(255,107,53,0.55)] active:scale-[0.97] ${
              count > 0 ? 'h-14 w-full justify-between gap-3 ps-5 pe-2 sm:w-auto sm:min-w-[22rem]' : 'size-14 justify-center'
            }`}
          >
            {count > 0 ? (
              <>
                <span className="flex items-center gap-3 font-semibold">
                  <ShoppingBag className="size-5" strokeWidth={2} aria-hidden />
                  {t.cart.view}
                </span>
                <span className="tabular flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-bone">
                  <motion.span key={count} initial={{ scale: 1.35 }} animate={{ scale: 1 }} transition={{ duration: 0.25, ease: EASE }} className="text-shrimp">
                    {count}
                  </motion.span>
                  <span aria-hidden className="h-3.5 w-px bg-line-strong" />
                  <span>
                    {formatAmount(subtotal)} <span className="text-[0.7rem] text-mute">{t.currency}</span>
                  </span>
                </span>
              </>
            ) : (
              <ShoppingBag className="size-5" strokeWidth={2} aria-hidden />
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Menu as MenuIcon, ShoppingBag, X } from 'lucide-react'
import { useLang } from '../i18n/LanguageContext'
import { useCart } from '../cart/CartContext'
import { useActiveSection, useScrolledPast } from '../hooks/useScrollState'
import { DUR, EASE } from '../lib/motion'
import { SITE } from '../config/site'
import { Logo } from './Logo'

export const SECTIONS = ['home', 'about', 'menu', 'contact'] as const

export function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, toggle, t } = useLang()
  return (
    <button
      type="button"
      onClick={toggle}
      className={`group inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-3 text-[0.8rem] font-semibold tracking-wide text-mute transition-colors duration-200 hover:text-bone ${className}`}
      aria-label={`${t.langSwitch.label}: ${t.langSwitch.toOther}`}
    >
      <span lang="en" style={{ fontFamily: 'var(--font-latin-sans)' }} className={lang === 'en' ? 'text-bone' : ''}>EN</span>
      <span aria-hidden className="h-3 w-px bg-line-strong" />
      <span lang="en" style={{ fontFamily: 'var(--font-latin-sans)' }} className={lang === 'ar' ? 'text-bone' : ''}>AR</span>
    </button>
  )
}

export function CartButton({ className = '' }: { className?: string }) {
  const { count, open } = useCart()
  const { t } = useLang()
  return (
    <button
      type="button"
      onClick={open}
      aria-label={t.cartButton(count)}
      className={`relative inline-flex size-11 items-center justify-center rounded-full text-bone transition-colors duration-200 hover:bg-char ${className}`}
    >
      <ShoppingBag className="size-5" strokeWidth={1.75} aria-hidden />
      <AnimatePresence initial={false}>
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', stiffness: 700, damping: 26 }}
            aria-hidden
            className="tabular absolute -top-0.5 -end-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-shrimp px-1 text-[0.7rem] font-bold text-ink"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

export function Navbar() {
  const { t, lang } = useLang()
  const { open: openCart } = useCart()
  const scrolled = useScrolledPast(40)
  const active = useActiveSection(SECTIONS)
  const [mobileOpen, setMobileOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const labels: Record<(typeof SECTIONS)[number], string> = {
    home: t.nav.home,
    about: t.nav.about,
    menu: t.nav.menu,
    contact: t.nav.contact,
  }

  // Mobile panel: lock scroll, close on Esc, keep focus inside, restore focus.
  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const toggleBtn = toggleRef.current
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
        const nodes = [toggleBtn, ...Array.from(f)].filter(Boolean) as HTMLElement[]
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
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
      toggleBtn?.focus({ preventScroll: true })
    }
  }, [mobileOpen])

  // Close the panel if the viewport grows to desktop
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = () => mq.matches && setMobileOpen(false)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const solid = scrolled || mobileOpen

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 -z-10 transition-[background-color,border-color,backdrop-filter] duration-500 ease-[var(--ease-out-expo)] ${
          solid
            ? 'h-full border-b border-line bg-ink/88 backdrop-blur-md'
            : 'h-[calc(var(--nav-h)*2.2)] bg-no-repeat bg-gradient-to-b from-black/75 via-black/30 to-transparent'
        }`}
      />
      <nav aria-label={t.nav.primary} className="mx-auto flex h-[var(--nav-h)] max-w-[90rem] items-center gap-2 px-4 sm:px-6 lg:px-10">
        <a href="#home" className="me-auto -ms-1 rounded-sm p-1" aria-label={`${SITE.name} — ${t.nav.home}`}>
          <Logo className="w-[6.5rem] sm:w-[7.25rem]" />
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {SECTIONS.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? 'true' : undefined}
                className={`relative inline-flex h-11 items-center px-3.5 text-[0.9rem] font-medium transition-colors duration-200 hover:text-bone ${
                  active === id ? 'text-bone' : 'text-mute'
                }`}
              >
                {labels[id]}
                {active === id && (
                  <motion.span
                    layoutId="nav-active"
                    transition={{ type: 'spring', stiffness: 480, damping: 40 }}
                    className="absolute inset-x-3.5 bottom-2 h-0.5 rounded-full bg-shrimp"
                  />
                )}
              </a>
            </li>
          ))}
        </ul>

        <div className="ms-2 flex items-center gap-0.5 lg:ms-6">
          <LangSwitch />
          <CartButton />
          <button
            type="button"
            onClick={openCart}
            className="ms-2 hidden h-11 items-center rounded-full bg-shrimp px-5 text-[0.85rem] font-semibold text-ink transition-[background-color,transform] duration-200 hover:bg-bone active:scale-[0.97] lg:inline-flex"
          >
            {t.orderNow}
          </button>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? t.closeMenu : t.openMenu}
            className="inline-flex size-11 items-center justify-center rounded-full text-bone lg:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileOpen ? 'x' : 'm'}
                initial={{ rotate: -60, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 60, opacity: 0 }}
                transition={{ duration: DUR.fast, ease: EASE }}
              >
                {mobileOpen ? <X className="size-6" aria-hidden /> : <MenuIcon className="size-6" aria-hidden />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav"
            ref={panelRef}
            key={lang}
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.32, ease: EASE } }}
            transition={{ duration: 0.55, ease: EASE }}
            className="fixed inset-x-0 top-[var(--nav-h)] bottom-0 flex flex-col overflow-y-auto bg-ink px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6 lg:hidden"
          >
            <ul className="flex flex-col">
              {SECTIONS.map((id, i) => (
                <li key={id} className="overflow-hidden border-b border-line">
                  <motion.a
                    href={`#${id}`}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active === id ? 'true' : undefined}
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.6, ease: EASE, delay: 0.12 + i * 0.05 }}
                    className={`display flex items-center justify-between py-4 text-[3.25rem] ar:text-[2.1rem] ${
                      active === id ? 'text-shrimp' : 'text-bone'
                    }`}
                  >
                    {labels[id]}
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: DUR.base, delay: 0.4 }}
              className="mt-auto flex flex-col gap-5 pt-10"
            >
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  openCart()
                }}
                className="inline-flex h-14 items-center justify-center rounded-full bg-shrimp text-base font-semibold text-ink active:scale-[0.98]"
              >
                {t.orderNow}
              </button>
              <div className="flex justify-between text-sm text-mute">
                <a href={SITE.whatsappUrl} target="_blank" rel="noopener noreferrer" className="py-2 hover:text-bone" dir="ltr">
                  {SITE.whatsappDisplay}
                </a>
                <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="py-2 hover:text-bone" dir="ltr">
                  {SITE.instagramHandle}
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

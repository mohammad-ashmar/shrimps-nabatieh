import { useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { MENU, type MenuCategory, type MenuItem } from '../data/menu'
import { useLang } from '../i18n/LanguageContext'
import { useCart } from '../cart/CartContext'
import { formatAmount } from '../lib/format'
import { DUR, EASE } from '../lib/motion'
import { QuantityControl } from './QuantityControl'
import { Picture } from './Picture'

function MenuRow({ item, index }: { item: MenuItem; index: number }) {
  const { lang, t } = useLang()
  const { quantities } = useCart()
  const reduce = useReducedMotion()
  const inCart = (quantities[item.id] ?? 0) > 0

  return (
    <motion.li
      initial={{ opacity: 0, x: reduce ? 0 : lang === 'ar' ? -14 : 14 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: EASE, delay: 0.06 + index * 0.045 }}
      className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-b border-line py-5 [grid-template-areas:'head_head'_'desc_desc'_'price_ctrl'] sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-x-6 sm:py-6 sm:[grid-template-areas:'head_price_ctrl'_'desc_desc_ctrl']"
    >
      {/* In-order marker: the rule's orange stroke, on the leading edge */}
      <span
        aria-hidden
        className={`absolute -start-2.5 top-1/2 h-8 w-0.5 -translate-y-1/2 rounded-full bg-shrimp transition-[opacity,transform] duration-300 ease-[var(--ease-out-expo)] sm:-start-6 ${
          inCart ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0'
        }`}
      />
      <div className="flex min-w-0 items-baseline gap-3 [grid-area:head] sm:self-end">
        <h4 className="display min-w-0 text-[1.85rem] text-bone sm:text-[2.1rem] ar:text-[1.15rem] ar:font-bold sm:ar:text-[1.3rem]">
          {item.name[lang]}
        </h4>
        <span className="leader hidden sm:block" aria-hidden />
      </div>
      <p className="tabular mt-3 text-[1.05rem] font-semibold text-bone [grid-area:price] sm:mt-0 sm:self-end sm:pb-[0.3em] ar:sm:pb-[0.45em]">
        {formatAmount(item.price)}
        <span className="ms-1 text-[0.72rem] font-medium text-mute">{t.currency}</span>
      </p>
      {(item.description || item.note) && (
        <p className="mt-1.5 max-w-[56ch] text-[0.92rem] leading-relaxed text-mute [grid-area:desc]">
          {item.description?.[lang]}
          {item.note && (
            <span className="ms-2 inline-block whitespace-nowrap text-[0.8rem] font-medium text-shrimp">
              {item.note[lang]}
            </span>
          )}
        </p>
      )}
      <div className="mt-3 [grid-area:ctrl] sm:mt-0">
        <QuantityControl item={item} />
      </div>
    </motion.li>
  )
}

export function Menu() {
  const { t, lang } = useLang()
  const reduce = useReducedMotion()
  const [activeId, setActiveId] = useState(MENU[0].id)
  const panelRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const active = MENU.find((c) => c.id === activeId) as MenuCategory

  const select = (id: string, focus = false) => {
    setActiveId(id)
    if (focus) {
      // Focus whichever tab list is currently rendered (rail on desktop, bar on mobile)
      const visible = [tabRefs.current[`vertical-${id}`], tabRefs.current[`horizontal-${id}`]].find(
        (el) => el && el.offsetParent !== null,
      )
      visible?.focus()
    }
    // Make sure the new list starts in view if the reader was deep in a long one
    const panel = panelRef.current
    if (panel) {
      const top = panel.getBoundingClientRect().top
      if (top < 0) {
        window.scrollTo({ top: window.scrollY + top - 140, behavior: reduce ? 'auto' : 'smooth' })
      }
    }
  }

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = MENU.findIndex((c) => c.id === activeId)
    const rtl = lang === 'ar'
    let next = -1
    if (e.key === 'ArrowDown' || e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) next = (i + 1) % MENU.length
    if (e.key === 'ArrowUp' || e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) next = (i - 1 + MENU.length) % MENU.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = MENU.length - 1
    if (next >= 0) {
      e.preventDefault()
      select(MENU[next].id, true)
    }
  }

  const tabs = (orientation: 'horizontal' | 'vertical') => (
    <div
      role="tablist"
      aria-label={t.menu.categories}
      aria-orientation={orientation}
      className={
        orientation === 'horizontal'
          ? 'no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 sm:-mx-6 sm:px-6'
          : 'flex flex-col border-t border-line'
      }
    >
      {MENU.map((c) => {
        const selected = c.id === activeId
        return (
          <button
            key={c.id}
            ref={(el) => {
              tabRefs.current[`${orientation}-${c.id}`] = el
            }}
            role="tab"
            id={`tab-${orientation}-${c.id}`}
            aria-selected={selected}
            aria-controls="menu-panel"
            tabIndex={selected ? 0 : -1}
            onClick={() => select(c.id)}
            onKeyDown={onKey}
            className={
              orientation === 'horizontal'
                ? `relative h-12 shrink-0 whitespace-nowrap px-4 text-[0.95rem] font-semibold transition-colors duration-200 ${
                    selected ? 'text-bone' : 'text-mute hover:text-bone'
                  }`
                : `group relative flex items-baseline justify-between border-b border-line py-4 text-start transition-colors duration-200 ${
                    selected ? 'text-bone' : 'text-mute hover:text-bone'
                  }`
            }
          >
            {orientation === 'horizontal' ? (
              <>
                {c.name[lang]}
                {selected && (
                  <motion.span
                    layoutId="menu-tab-h"
                    transition={{ type: 'spring', stiffness: 480, damping: 40 }}
                    className="absolute inset-x-3 bottom-1.5 h-0.5 rounded-full bg-shrimp"
                  />
                )}
              </>
            ) : (
              <>
                <span className="display relative flex items-center gap-4 text-[2.25rem] ar:text-[1.35rem]">
                  <span className="relative block h-0.5 w-0 overflow-visible">
                    {selected && (
                      <motion.span
                        layoutId="menu-tab-v"
                        transition={{ type: 'spring', stiffness: 480, damping: 40 }}
                        className="absolute top-0 -start-0 block h-0.5 w-7 rounded-full bg-shrimp"
                      />
                    )}
                  </span>
                  <span className={`transition-transform duration-300 ease-[var(--ease-out-expo)] ${selected ? 'translate-x-9 rtl:-translate-x-9' : 'group-hover:translate-x-2 rtl:group-hover:-translate-x-2'}`}>
                    {c.name[lang]}
                  </span>
                </span>
                <span className="tabular text-[0.8rem] font-medium text-mute">{c.items.length}</span>
              </>
            )}
          </button>
        )
      })}
    </div>
  )

  return (
    <section id="menu" aria-labelledby="menu-title" className="relative border-t border-line bg-ink">
      <div className="mx-auto max-w-[90rem] px-4 pt-24 pb-28 sm:px-6 lg:grid lg:grid-cols-12 lg:gap-x-8 lg:px-10 lg:pt-36 lg:pb-40">
        {/* Rail */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+2.5rem)]">
            <h2 id="menu-title" className="display t-section text-bone">
              {t.menu.heading}
              <span className="text-shrimp">.</span>
            </h2>
            <p className="mt-5 max-w-[30ch] text-lg leading-relaxed text-bone/80">{t.menu.body}</p>
            <p className="mt-2 text-sm text-mute">{t.menu.currencyNote}</p>

            <div className="mt-10 hidden lg:block">{tabs('vertical')}</div>

            <Picture
              name="flight"
              widths={[420, 699]}
              sizes="20vw"
              width={699}
              height={1000}
              alt={t.menu.flightAlt}
              className="mt-10 hidden lg:[@media(min-height:940px)]:block"
              imgClassName="aspect-[4/3] w-full max-w-[22rem] object-cover object-[50%_30%]"
            />
          </div>
        </div>

        {/* Sticky category bar on small screens */}
        <div className="sticky top-[var(--nav-h)] z-20 -mx-4 mt-10 border-b border-line bg-ink/92 px-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:hidden">
          {tabs('horizontal')}
        </div>

        {/* Panel */}
        <div
          ref={panelRef}
          id="menu-panel"
          role="tabpanel"
          aria-labelledby={`tab-horizontal-${active.id}`}
          className="mt-8 scroll-mt-40 lg:col-span-7 lg:col-start-6 lg:mt-3"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${active.id}-${lang}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: DUR.fast } }}
              transition={{ duration: DUR.base, ease: EASE }}
            >
              <div className="flex items-end justify-between gap-4 border-b border-line-strong pb-5">
                <h3 className="display t-cat text-bone">{active.name[lang]}</h3>
                <span className="double-rule mb-3 [--rule-w:4.5rem]" aria-hidden />
              </div>
              <ul className="ps-0">
                {active.items.map((item, i) => (
                  <MenuRow key={item.id} item={item} index={i} />
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

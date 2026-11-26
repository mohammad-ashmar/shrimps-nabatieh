import { motion, useReducedMotion } from 'motion/react'
import { useLang } from '../i18n/LanguageContext'
import { useCart } from '../cart/CartContext'
import { EASE } from '../lib/motion'
import { Picture } from './Picture'

export function Hero() {
  const { t, lang } = useLang()
  const { open } = useCart()
  const reduce = useReducedMotion()

  // One orchestrated entrance: plate is set down → headline rises → copy & actions settle.
  const line = (i: number) => ({
    initial: reduce ? { opacity: 0 } : { y: '108%' },
    animate: reduce ? { opacity: 1 } : { y: '0%' },
    transition: { duration: 0.95, ease: EASE, delay: 0.25 + i * 0.09 },
  })
  const settle = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: EASE, delay },
  })

  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate min-h-[100svh] overflow-hidden bg-black">
      {/* The bowl — bleeds off the trailing edge like the restaurant's own posters */}
      <motion.div
        aria-hidden={false}
        initial={reduce ? { opacity: 0 } : { clipPath: 'circle(0% at 78% 42%)', rotate: -14, scale: 1.06 }}
        animate={reduce ? { opacity: 1 } : { clipPath: 'circle(140% at 78% 42%)', rotate: 0, scale: 1 }}
        transition={{
          clipPath: { duration: 1.25, ease: EASE, delay: 0.05 },
          rotate: { duration: 1.7, ease: EASE, delay: 0.05 },
          scale: { duration: 1.7, ease: EASE, delay: 0.05 },
          opacity: { duration: 0.6 },
        }}
        className="absolute end-0 top-0 -z-10 h-[64svh] w-auto origin-[85%_40%] sm:h-[72svh] lg:-top-[5%] lg:h-[112%]"
      >
        <Picture
          name="hero-bowl"
          widths={[420, 610]}
          sizes="(min-width: 1024px) 50vw, 90vw"
          width={610}
          height={1060}
          priority
          alt={t.hero.imageAlt}
          className="block h-full"
          imgClassName="h-full w-auto max-w-none object-cover rtl:-scale-x-100 [mask-image:linear-gradient(to_bottom,#000_62%,transparent_98%)] lg:[mask-image:linear-gradient(to_bottom,#000_80%,transparent_100%)]"
        />
      </motion.div>

      {/* Legibility veil — only along the text edge, never over the food */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[55%] bg-gradient-to-t from-black via-black/80 to-transparent lg:hidden"
      />

      <div className="mx-auto flex min-h-[100svh] max-w-[90rem] flex-col justify-end px-4 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[calc(var(--nav-h)+44svh)] sm:px-6 lg:justify-center lg:px-10 lg:pb-24 lg:pt-[var(--nav-h)]">
        <motion.p {...settle(0.15)} className="mb-5 flex items-center gap-4 text-[0.78rem] font-semibold uppercase tracking-[0.28em] text-bone/85 ar:tracking-normal ar:text-sm lg:mb-7">
          <span className="double-rule [--rule-w:3.25rem]" aria-hidden />
          {t.hero.label}
        </motion.p>

        <h1 id="hero-title" className="display t-hero max-w-[11ch] text-bone lg:max-w-none">
          {t.hero.lines.map((l, i) => (
            <span key={`${lang}-${i}`} className="block overflow-hidden whitespace-nowrap pb-[0.04em]">
              <motion.span className="block" {...line(i)}>
                {l}
                {i === t.hero.lines.length - 1 && <span className="text-shrimp">.</span>}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p {...settle(0.65)} className="mt-6 max-w-[34ch] text-[1.05rem] leading-relaxed text-bone/80 lg:mt-8 lg:text-lg">
          {t.hero.body}
        </motion.p>

        <motion.div {...settle(0.78)} className="mt-8 flex flex-wrap gap-3 lg:mt-10">
          <a
            href="#menu"
            className="inline-flex h-13 min-w-[9.5rem] flex-1 items-center justify-center rounded-full bg-shrimp px-7 text-[0.95rem] font-semibold text-ink transition-[background-color,transform] duration-200 hover:bg-bone active:scale-[0.97] xs:flex-none"
          >
            {t.hero.explore}
          </a>
          <button
            type="button"
            onClick={open}
            className="inline-flex h-13 min-w-[9.5rem] flex-1 items-center justify-center rounded-full border border-line-strong px-7 text-[0.95rem] font-semibold text-bone transition-[border-color,background-color,transform] duration-200 hover:border-bone hover:bg-bone/5 active:scale-[0.97] xs:flex-none"
          >
            {t.hero.order}
          </button>
        </motion.div>
      </div>

      {/* Scroll cue — desktop only; runs three times then rests */}
      <a
        href="#about"
        aria-label={t.hero.scroll}
        className="absolute bottom-8 start-10 hidden h-16 w-11 items-end justify-center lg:flex"
      >
        <span className="relative block h-14 w-px overflow-hidden bg-line">
          <span className="scroll-cue absolute inset-0 block bg-shrimp" />
        </span>
      </a>
    </section>
  )
}

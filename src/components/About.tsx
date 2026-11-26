import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useLang } from '../i18n/LanguageContext'
import { EASE } from '../lib/motion'
import { Picture } from './Picture'
import { MaskedHeading } from './MaskedHeading'

export function About() {
  const { t, lang } = useLang()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  // The small image drifts against the scroll — the only parallax on the page.
  const drift = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [70, -70])

  // Trigger on an unclipped wrapper; clip the child via variants.
  // (IntersectionObserver ignores elements that start fully clipped.)
  const trigger = { initial: 'hidden', whileInView: 'shown', viewport: { once: true, amount: 0.25 } } as const
  const clip = {
    variants: {
      hidden: reduce ? { opacity: 0 } : { clipPath: 'inset(100% 0% 0% 0%)' },
      shown: reduce ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0%)' },
    },
    transition: { duration: 1.1, ease: EASE },
  }
  const settle = {
    variants: { hidden: reduce ? {} : { scale: 1.18 }, shown: { scale: 1 } },
    transition: { duration: 1.6, ease: EASE },
  }

  return (
    <section
      id="about"
      ref={ref}
      aria-labelledby="about-title"
      className="relative mx-auto max-w-[90rem] px-4 py-24 sm:px-6 lg:px-10 lg:py-40"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:gap-x-8">
        {/* Large image */}
        <motion.div {...trigger} className="relative -mx-4 sm:mx-0 lg:col-span-7 lg:col-start-1 lg:row-start-1">
          <motion.div {...clip} className="overflow-hidden">
            <motion.div {...settle}>
              <Picture
                name="grill"
                widths={[480, 729]}
                sizes="(min-width: 1024px) 56vw, 100vw"
                width={729}
                height={630}
                alt={t.about.imgGrill}
                imgClassName="block aspect-[729/630] w-full object-cover"
              />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Heading overlaps the image edge on desktop */}
        <div className="relative z-10 -mt-14 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:mt-[22%] lg:self-start">
          <MaskedHeading id="about-title" langKey={lang} lines={t.about.heading} className="display t-section text-bone" />
        </div>

        <div className="mt-8 grid grid-cols-12 gap-x-4 lg:col-span-12 lg:row-start-2 lg:mt-0 lg:gap-x-8">
          <div className="col-span-12 sm:col-span-7 lg:col-span-4 lg:col-start-8 lg:-mt-[16%]">
            <span className="double-rule mb-6" aria-hidden />
            <p className="max-w-[38ch] text-lg leading-relaxed text-bone/80 lg:text-xl">{t.about.body}</p>
            <a
              href="#menu"
              className="group mt-7 inline-flex h-11 items-center gap-3 text-[0.95rem] font-semibold text-bone"
            >
              <span className="relative">
                {t.about.cta}
                <span className="absolute inset-x-0 -bottom-1 h-px origin-[var(--o)] scale-x-100 bg-shrimp transition-transform duration-300 ease-[var(--ease-out-expo)] [--o:left] group-hover:scale-x-0 rtl:[--o:right]" />
              </span>
            </a>
          </div>

          <motion.div
            style={{ y: drift }}
            className="col-span-7 col-start-6 mt-14 sm:col-span-5 sm:col-start-8 sm:-mt-10 lg:col-span-3 lg:col-start-4 lg:mt-12"
          >
            <motion.div {...trigger}>
            <motion.div {...clip} transition={{ ...clip.transition, delay: 0.1 }} className="overflow-hidden">
              <Picture
                name="fork"
                widths={[360, 689]}
                sizes="(min-width: 1024px) 22vw, 55vw"
                width={689}
                height={714}
                alt={t.about.imgFork}
                imgClassName="block aspect-[689/714] w-full object-cover"
              />
            </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

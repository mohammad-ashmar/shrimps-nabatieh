import { motion, useReducedMotion } from 'motion/react'
import { EASE } from '../lib/motion'

/**
 * Section heading whose lines rise out of a mask when scrolled into view.
 * The in-view trigger lives on the (unclipped) heading itself — observing the
 * translated inner lines would never intersect because the mask clips them.
 */
export function MaskedHeading({
  id,
  lines,
  className = '',
  langKey,
}: {
  id: string
  lines: readonly string[]
  className?: string
  langKey: string
}) {
  const reduce = useReducedMotion()
  return (
    <motion.h2
      id={id}
      key={langKey}
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
      transition={{ staggerChildren: 0.08, delayChildren: 0.1 }}
    >
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.05em]">
          <motion.span
            className="block"
            variants={{
              hidden: reduce ? { opacity: 0 } : { y: '105%' },
              shown: reduce ? { opacity: 1 } : { y: '0%' },
            }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            {l}
            {i === lines.length - 1 && <span className="text-shrimp">.</span>}
          </motion.span>
        </span>
      ))}
    </motion.h2>
  )
}

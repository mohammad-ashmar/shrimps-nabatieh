/**
 * Motion vocabulary — one easing family, three durations. Reused everywhere.
 *   fast  (180ms) — micro feedback: buttons, counters, steppers
 *   base  (380ms) — UI state: drawers, tabs, panels
 *   slow  (900ms) — choreography: hero entrance, image reveals
 */
export const EASE = [0.22, 1, 0.36, 1] as const
export const EASE_IN_OUT = [0.83, 0, 0.17, 1] as const
export const DUR = { fast: 0.18, base: 0.38, slow: 0.9 } as const

/** Snappy, no-bounce spring for layout changes (add → stepper, tab indicator). */
export const SPRING = { type: 'spring', stiffness: 520, damping: 42, mass: 0.9 } as const

import { SITE } from '../config/site'

/**
 * The restaurant's own wordmark (assets/logo.jpeg, cropped, unaltered).
 * It sits on black, so `mix-blend-mode: screen` drops the black ground cleanly
 * on our near-black surfaces without editing the logo itself.
 */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <picture>
      <source type="image/webp" srcSet="/images/logo.webp" />
      <img
        src="/images/logo.png"
        alt={SITE.name}
        width={310}
        height={106}
        className={`h-auto mix-blend-screen select-none ${className}`}
        draggable={false}
      />
    </picture>
  )
}

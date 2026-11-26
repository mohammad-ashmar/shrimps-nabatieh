import { ArrowUpRight, MapPin, MessageCircle } from 'lucide-react'
import { InstagramIcon } from './icons'
import type { ReactNode } from 'react'
import { SITE } from '../config/site'
import { useLang } from '../i18n/LanguageContext'
import { MaskedHeading } from './MaskedHeading'

function Row({
  icon,
  label,
  value,
  detail,
  href,
  action,
  valueDir,
}: {
  icon: ReactNode
  label: string
  value: string
  detail?: string
  href?: string
  action?: string
  valueDir?: 'ltr'
}) {
  const { lang } = useLang()
  // Phone numbers and handles stay in the Latin display face in both languages
  const latin = valueDir === 'ltr' || lang === 'en'
  const size = latin
    ? 'text-[2.6rem] xs:text-[3rem] sm:text-[3.75rem] lg:text-[4.5rem]'
    : 'text-[1.6rem] sm:text-[2.2rem] lg:text-[2.6rem]'
  const body = (
    <>
      <span className="flex items-center gap-3 text-sm font-semibold text-mute sm:w-44 sm:shrink-0">
        <span className="text-shrimp">{icon}</span>
        {label}
      </span>
      <span className="min-w-0 flex-1">
        <span
          dir={valueDir}
          style={latin ? { fontFamily: 'var(--font-latin-display)', fontWeight: 400 } : undefined}
          className={`display block leading-[0.95] text-bone transition-colors duration-300 ${size} ${
            href ? 'group-hover:text-shrimp' : ''
          } ${valueDir ? 'rtl:text-end' : ''}`}
        >
          {value}
        </span>
        {detail && <span className="mt-2 block text-[0.95rem] text-mute">{detail}</span>}
      </span>
      {href && (
        <span className="flex items-center gap-2 text-sm font-semibold text-bone/80 sm:shrink-0">
          {action}
          <span className="grid size-11 place-items-center rounded-full border border-line-strong transition-[background-color,border-color,color,transform] duration-300 ease-[var(--ease-out-expo)] group-hover:border-shrimp group-hover:bg-shrimp group-hover:text-ink rtl:-scale-x-100">
            <ArrowUpRight className="size-[1.1rem] transition-transform duration-300 group-hover:rotate-45" aria-hidden />
          </span>
        </span>
      )}
    </>
  )
  const cls = 'group flex flex-col gap-4 border-b border-line py-8 sm:flex-row sm:items-center sm:gap-8 lg:py-10'
  return (
    <li>
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
          {body}
        </a>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </li>
  )
}

export function Contact() {
  const { t, lang } = useLang()
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden border-t border-line bg-ink">
      <div className="mx-auto max-w-[90rem] px-4 pt-24 pb-20 sm:px-6 lg:px-10 lg:pt-36 lg:pb-28">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <MaskedHeading id="contact-title" langKey={lang} lines={[t.contact.heading]} className="display t-section text-bone" />
          <span className="double-rule mb-4 hidden [--rule-w:9rem] lg:block" aria-hidden />
        </div>

        <ul className="mt-12 border-t border-line-strong lg:mt-16">
          <Row
            icon={<MapPin className="size-[1.1rem]" aria-hidden />}
            label={t.contact.location}
            value={t.contact.locationValue}
            detail={t.contact.locationDetail}
            href={SITE.mapsUrl ?? undefined}
            action={SITE.mapsUrl ? t.contact.directions : undefined}
          />
          <Row
            icon={<MessageCircle className="size-[1.1rem]" aria-hidden />}
            label={t.contact.whatsapp}
            value={SITE.whatsappDisplay}
            valueDir="ltr"
            href={SITE.whatsappUrl}
            action={t.contact.write}
          />
          <Row
            icon={<InstagramIcon className="size-[1.1rem]" aria-hidden />}
            label={t.contact.instagram}
            value={SITE.instagramHandle}
            valueDir="ltr"
            href={SITE.instagramUrl}
            action={t.contact.follow}
          />
        </ul>

        {/* Map slot — renders only once SITE.mapsEmbedUrl is provided (see src/config/site.ts) */}
        {SITE.mapsEmbedUrl && (
          <div className="mt-12 overflow-hidden rounded-sm border border-line">
            <iframe
              title={`${SITE.name} — ${t.contact.locationValue}`}
              src={SITE.mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block aspect-[16/9] w-full grayscale invert-[0.92] hue-rotate-180 lg:aspect-[21/8]"
            />
          </div>
        )}
      </div>
    </section>
  )
}

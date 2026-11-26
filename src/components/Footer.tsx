import { SITE } from '../config/site'
import { useLang } from '../i18n/LanguageContext'
import { Logo } from './Logo'
import { SECTIONS } from './Navbar'

export function Footer() {
  const { t } = useLang()
  const labels = { home: t.nav.home, about: t.nav.about, menu: t.nav.menu, contact: t.nav.contact }
  const link = 'relative inline-flex h-11 items-center gap-2 text-bone/75 transition-colors duration-200 hover:text-shrimp'

  return (
    <footer className="border-t border-line bg-black">
      <div className="mx-auto max-w-[90rem] px-4 pt-14 pb-28 sm:px-6 lg:px-10 lg:pb-12">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Logo className="w-36" />
          </div>

          <nav aria-label={t.footer.navLabel}>
            <ul className="flex flex-wrap gap-x-7 gap-y-1 text-[0.95rem] font-medium">
              {SECTIONS.map((id) => (
                <li key={id}>
                  <a href={`#${id}`} className={link}>
                    {labels[id]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="flex flex-col text-[0.95rem] font-medium">
            <li>
              <a href={SITE.whatsappUrl} target="_blank" rel="noopener noreferrer" className={link}>
                {t.contact.whatsapp} <span dir="ltr" className="text-mute">{SITE.whatsappDisplay}</span>
              </a>
            </li>
            <li>
              <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className={link}>
                {t.contact.instagram} <span dir="ltr" className="text-mute">{SITE.instagramHandle}</span>
              </a>
            </li>
          </ul>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-[0.85rem] text-mute sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}. {t.footer.rights}
          </p>
          <p>
            {t.footer.credit}{' '}
            <a
              href={SITE.devCreditUrl}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="group inline-flex h-11 items-center font-semibold text-bone transition-colors duration-200 hover:text-shrimp"
            >
              <span className="text-mute transition-[color,transform] duration-300 ease-[var(--ease-out-expo)] group-hover:-translate-x-0.5 group-hover:text-shrimp">&lt;</span>
              M.ASH
              <span className="text-mute transition-[color,transform] duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 group-hover:text-shrimp">/&gt;</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}

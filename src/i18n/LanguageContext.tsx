import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Lang } from '../data/menu'
import { STRINGS, type Strings } from './strings'

const STORAGE_KEY = 'shrimps.lang'

interface LanguageValue {
  lang: Lang
  dir: 'ltr' | 'rtl'
  t: Strings
  setLang: (l: Lang) => void
  toggle: () => void
}

const LanguageContext = createContext<LanguageValue | null>(null)

function readInitial(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'ar') return saved
  } catch {
    /* storage unavailable */
  }
  return document.documentElement.lang === 'ar' ? 'ar' : 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readInitial)
  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = dir
    document.title =
      lang === 'ar'
        ? 'شرمبس النبطية — قريدس مشوي ومقلي في كفرجوز | اطلب عبر واتساب'
        : 'Shrimps Nabatieh — Grilled & Fried Shrimps in Kfarjouz | Order on WhatsApp'
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      /* ignore */
    }
  }, [lang, dir])

  const setLang = useCallback((l: Lang) => setLangState(l), [])
  const toggle = useCallback(() => setLangState((l) => (l === 'en' ? 'ar' : 'en')), [])

  const value = useMemo(() => ({ lang, dir, t: STRINGS[lang], setLang, toggle }) as const, [lang, dir, setLang, toggle])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLang() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider')
  return ctx
}

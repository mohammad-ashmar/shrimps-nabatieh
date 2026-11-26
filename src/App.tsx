import { MotionConfig } from 'motion/react'
import { LanguageProvider, useLang } from './i18n/LanguageContext'
import { CartProvider } from './cart/CartContext'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { About } from './components/About'
import { Menu } from './components/Menu'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { CartDrawer } from './components/CartDrawer'
import { FloatingCart } from './components/FloatingCart'

function Page() {
  const { t } = useLang()
  return (
    <>
      <a
        href="#main"
        className="fixed start-4 top-3 z-[70] -translate-y-24 rounded-full bg-shrimp px-5 py-3 font-semibold text-ink transition-transform focus:translate-y-0"
      >
        {t.skip}
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <About />
        <Menu />
        <Contact />
      </main>
      <Footer />
      <FloatingCart />
      <CartDrawer />
      <div id="sr-live" aria-live="polite" aria-atomic="true" className="sr-only" />
    </>
  )
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <CartProvider>
          <Page />
        </CartProvider>
      </LanguageProvider>
    </MotionConfig>
  )
}

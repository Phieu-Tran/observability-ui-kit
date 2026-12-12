import { useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button, Link } from '@heroui/react'
import { Footer } from '../../blocks/footer/component'
import { CookieBanner } from '../../blocks/notice-banners/component'
import { Navbar } from '../../blocks/navbar/component'
import { ThemeSwitcher } from '../../composites/theme-switcher/component'

const NAV = [
  { href: '/landing', label: 'Product' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/faq', label: 'FAQ' },
  { href: '/changelog', label: 'Changelog' },
]

const FOOTER = [
  { title: 'Product', links: [{ label: 'Overview', href: '/landing' }, { label: 'Pricing', href: '/pricing' }, { label: 'Changelog', href: '/changelog' }, { label: 'Status', href: '/status' }] },
  { title: 'Resources', links: [{ label: 'Blog', href: '/blog' }, { label: 'Help center', href: '/help' }, { label: 'Store', href: '/shop' }] },
  { title: 'Company', links: [{ label: 'About', href: '/about' }, { label: 'Careers', href: '/careers' }, { label: 'Terms', href: '/terms' }, { label: 'FAQ', href: '/faq' }, { label: 'Sign in', href: '/sign-in' }, { label: 'Start free', href: '/onboarding' }] },
  { title: 'Kit', links: [{ label: 'Component library', href: '/kit' }, { label: 'Getting started', href: '/kit/getting-started' }] },
]

/** Public marketing pages: the Navbar and Footer blocks around the page. */
export function SiteLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  // The visitor's choice; essential-only is the default until they pick.
  const [consent, setConsent] = useState(() => localStorage.getItem('acme-cookies'))
  const choose = (v: 'all' | 'essential') => {
    localStorage.setItem('acme-cookies', v)
    setConsent(v)
  }
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar
        skipTo="main"
        brandHref="/landing"
        brand={
          <>
            <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-sm font-bold text-accent-foreground" aria-hidden>
              A
            </span>
            Acme
          </>
        }
        links={NAV}
        current={pathname}
        actions={
          <>
            <ThemeSwitcher variant="toggle" />
            <Link href="/sign-in" className="hidden px-2 text-sm sm:inline">
              Sign in
            </Link>
            <Button size="sm" onPress={() => navigate('/onboarding')}>
              Start free
            </Button>
          </>
        }
      />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer brand="Acme" blurb="Observability your whole team can read. Built with HeroUI v3." columns={FOOTER} bottom="© 2026 Acme Inc." />
      <CookieBanner isOpen={!consent} policyHref="/faq" onAcceptAll={() => choose('all')} onRejectNonEssential={() => choose('essential')} />
    </div>
  )
}

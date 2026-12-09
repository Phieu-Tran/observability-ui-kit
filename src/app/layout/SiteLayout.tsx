import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button, Link } from '@heroui/react'
import { ThemeSwitcher } from '../../composites/theme-switcher/component'

const NAV = [
  { href: '/landing', label: 'Product' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/faq', label: 'FAQ' },
  { href: '/changelog', label: 'Changelog' },
]

const FOOTER = [
  { title: 'Product', links: [['Overview', '/landing'], ['Pricing', '/pricing'], ['Changelog', '/changelog'], ['Status', '/status']] },
  { title: 'Company', links: [['FAQ', '/faq'], ['Sign in', '/sign-in'], ['Start free', '/onboarding']] },
  { title: 'Kit', links: [['Component library', '/kit'], ['Getting started', '/kit/getting-started']] },
]

/** Public marketing pages: a sticky top bar, the page, and a footer with link columns. */
export function SiteLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-surface focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-separator bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
          <Link href="/landing" className="flex items-center gap-2 font-semibold text-foreground no-underline">
            <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-sm font-bold text-accent-foreground" aria-hidden>
              A
            </span>
            Acme
          </Link>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={pathname === n.href ? 'page' : undefined}
                    className={`rounded-lg px-3 py-1.5 text-sm no-underline hover:bg-default ${pathname === n.href ? 'font-medium text-foreground' : 'text-muted'}`}
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ms-auto flex items-center gap-2">
            <ThemeSwitcher variant="toggle" />
            <Link href="/sign-in" className="hidden px-2 text-sm sm:inline">
              Sign in
            </Link>
            <Button size="sm" onPress={() => navigate('/onboarding')}>
              Start free
            </Button>
          </div>
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
      <footer className="border-t border-separator">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-4">
          <div className="flex flex-col gap-2">
            <span className="font-semibold">Acme</span>
            <p className="text-sm text-muted">Observability your whole team can read. Built with HeroUI v3.</p>
          </div>
          {FOOTER.map((c) => (
            <nav key={c.title} aria-label={c.title} className="flex flex-col gap-2">
              <span className="text-sm font-medium">{c.title}</span>
              {c.links.map(([l, h]) => (
                <Link key={h} href={h} className="text-sm text-muted">
                  {l}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <p className="border-t border-separator py-4 text-center text-xs text-muted">© 2026 Acme Inc.</p>
      </footer>
    </div>
  )
}

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Link } from '@heroui/react'
import { ArrowRightFromSquare, Gear, Person, Wallet } from '@gravity-ui/icons'
import { CommandPalette } from '../../blocks/command-palette/component'
import { NotificationMenu, UserMenu } from '../../blocks/header-menus/component'
import { SidebarLayout } from '../../blocks/sidebar-layout/component'
import { ThemeSwitcher } from '../../composites/theme-switcher/component'
import { me, users } from '../data/people'
import { relative } from '../data/seed'
import { services } from '../data/telemetry'
import { notifications } from '../data/workspace'
import { appNav, navIndex } from './nav'

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <span className="flex items-center gap-2 font-semibold">
      <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-sm text-accent-foreground">A</span>
      {!collapsed && 'Acme Console'}
    </span>
  )
}

const ACCOUNT = [
  { id: '/profile', label: 'Profile', icon: <Person /> },
  { id: '/settings', label: 'Settings', icon: <Gear /> },
  { id: '/billing', label: 'Billing', icon: <Wallet /> },
  { id: '/sign-in', label: 'Sign out', icon: <ArrowRightFromSquare />, danger: true },
]

// Read state lives here so it survives page changes inside the app.
let readIds = new Set(notifications.filter((n) => !n.unread).map((n) => n.id))

export interface Crumb {
  label: string
  to?: string
}

/** The product frame every in-app page uses: the SidebarLayout block filled with Acme's nav, search and menus. */
export function AppLayout({ crumbs, children }: { crumbs?: Crumb[]; children: ReactNode }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [read, setRead] = useState(readIds)
  const active = navIndex.filter((n) => n.href && (pathname === n.href || (n.href !== '/' && pathname.startsWith(n.href + '/')))).sort((a, b) => b.href!.length - a.href!.length)[0]
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  const markRead = (ids: string[]) => {
    readIds = new Set([...read, ...ids])
    setRead(readIds)
  }
  const search = useMemo(() => {
    const entries = [
      ...navIndex.filter((n) => n.href).map((n) => ({ id: `p:${n.id}`, label: n.label, hint: n.section, to: n.href! })),
      ...users.map((u) => ({ id: `u:${u.id}`, label: u.name, hint: 'User', keywords: u.email, to: `/users/${u.id}` })),
      ...services.map((s) => ({ id: `s:${s.id}`, label: s.name, hint: 'Service', to: `/observability/logs?service=${s.id}` })),
    ]
    return { items: entries, to: new Map(entries.map((e) => [e.id, e.to])) }
  }, [])
  return (
    <SidebarLayout
      brand={Brand}
      sections={appNav}
      activeId={active?.id}
      breadcrumbs={crumbs?.map((c) => ({ label: c.label, href: c.to }))}
      search={<CommandPalette title="Search Acme Console" placeholder="Logs, Mai Tran, checkout…" items={search.items} onSelect={(i) => navigate(search.to.get(i.id) ?? '/')} onSeeAll={(q) => navigate(`/search?q=${encodeURIComponent(q)}`)} triggerAttributes={{ 'data-tour': 'search' }} />}
      actions={
        <>
          <ThemeSwitcher variant="toggle" />
          <NotificationMenu
            items={notifications.map((n) => ({ id: n.id, title: n.title, body: n.body, time: relative(n.time), unread: !read.has(n.id) }))}
            onOpen={(n) => {
              markRead([n.id])
              const kind = notifications.find((x) => x.id === n.id)?.kind
              navigate(kind === 'alert' ? '/observability/alerts' : kind === 'billing' ? '/billing' : kind === 'mention' ? '/chat' : '/')
            }}
            onMarkAllRead={() => markRead(notifications.map((n) => n.id))}
          />
          <UserMenu name={me.name} detail={me.role} initials={me.initials} items={ACCOUNT} onAction={(id) => navigate(id)} />
        </>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>© 2026 Acme Inc. Built with HeroUI v3.</span>
          <span className="flex gap-4">
            <Link href="/kit" className="text-sm text-muted">
              Component library
            </Link>
            <Link href="/changelog" className="text-sm text-muted">
              Changelog
            </Link>
          </span>
        </div>
      }
    >
      {children}
    </SidebarLayout>
  )
}

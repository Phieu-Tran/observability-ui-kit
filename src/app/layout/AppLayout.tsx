import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Badge, Button, Link, Popover } from '@heroui/react'
import { ArrowRightFromSquare, At, Bell, Gear, Person, Rocket, TriangleExclamation, Wallet } from '@gravity-ui/icons'
import { CommandPalette } from '../../blocks/command-palette/component'
import { UserMenu } from '../../blocks/header-menus/component'
import { NotificationCenter } from '../../blocks/notification-center/component'
import { SidebarLayout } from '../../blocks/sidebar-layout/component'
import { ThemeSwitcher } from '../../composites/theme-switcher/component'
import { me, users } from '../data/people'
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

const KIND_ICON = { alert: <TriangleExclamation />, mention: <At />, deploy: <Rocket />, billing: <Wallet /> } as const

/** The bell in the header: unread count, and the NotificationCenter in a popover (tabs, days, mark read, settings). */
function NotificationBell({ read, markRead }: { read: Set<string>; markRead: (ids: string[]) => void }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const unread = notifications.filter((n) => !read.has(n.id)).length
  const go = (id: string) => {
    markRead([id])
    setOpen(false)
    const kind = notifications.find((x) => x.id === id)?.kind
    navigate(kind === 'alert' ? '/observability/alerts' : kind === 'billing' ? '/billing' : kind === 'mention' ? '/chat' : '/')
  }
  return (
    <Popover isOpen={open} onOpenChange={setOpen}>
      <Badge.Anchor>
        <Button isIconOnly size="sm" variant="ghost" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}>
          <Bell />
        </Button>
        {unread > 0 && (
          <Badge color="danger" size="sm">
            {unread}
          </Badge>
        )}
      </Badge.Anchor>
      <Popover.Content placement="bottom end" className="w-[min(26rem,calc(100vw-1.5rem))] p-0">
        <Popover.Dialog aria-label="Notifications" className="p-0">
          <NotificationCenter
            items={notifications.map((n) => ({ id: n.id, title: n.title, body: n.body, at: n.time, unread: !read.has(n.id), kind: n.kind === 'mention' ? 'mentions' : n.kind === 'alert' ? 'alerts' : undefined, icon: KIND_ICON[n.kind as keyof typeof KIND_ICON] }))}
            tabs={[{ id: 'mentions', label: 'Mentions' }, { id: 'alerts', label: 'Alerts' }]}
            onOpen={(n) => go(n.id)}
            onMarkRead={markRead}
            onMarkAllRead={() => markRead(notifications.map((n) => n.id))}
            onSettings={() => {
              setOpen(false)
              navigate('/settings')
            }}
            maxHeight={380}
          />
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  )
}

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
          <NotificationBell read={read} markRead={markRead} />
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

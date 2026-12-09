import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Avatar, Badge, Breadcrumbs, Button, Description, Dropdown, Header, Kbd, Label, Link, ListBox, Modal, SearchField, Separator } from '@heroui/react'
import { ArrowRightFromSquare, Bell, Gear, Magnifier, Person, Wallet } from '@gravity-ui/icons'
import { AppShell } from '../../composites/app-shell/component'
import { SideNav } from '../../composites/side-nav/component'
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

/** Ctrl+K: jump to pages, users and services. */
function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const entries = useMemo(
    () => [
      ...navIndex.filter((n) => n.href).map((n) => ({ id: `p:${n.id}`, label: n.label, hint: n.section, to: n.href! })),
      ...users.map((u) => ({ id: `u:${u.id}`, label: u.name, hint: 'User', to: `/users/${u.id}` })),
      ...services.map((s) => ({ id: `s:${s.id}`, label: s.name, hint: 'Service', to: `/observability/logs?service=${s.id}` })),
    ],
    [],
  )
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '')
  const results = (q ? entries.filter((e) => norm(e.label).includes(norm(q)) || norm(e.hint).includes(norm(q))) : entries.slice(0, 12)).slice(0, 30)
  return (
    <Modal>
      <Button variant="secondary" size="sm" className="w-full max-w-72 justify-start text-muted" onPress={() => setOpen(true)} aria-keyshortcuts="Control+K" data-tour="search">
        <Magnifier />
        <span className="flex-1 text-start">Search…</span>
        <Kbd className="hidden sm:inline-flex">
          <Kbd.Abbr keyValue="ctrl" />
          <Kbd.Content>K</Kbd.Content>
        </Kbd>
      </Button>
      <Modal.Backdrop isOpen={open} onOpenChange={setOpen}>
        <Modal.Container placement="top">
          <Modal.Dialog className="sm:max-w-xl">
            <Modal.Header>
              <Modal.Heading>Search Acme Console</Modal.Heading>
            </Modal.Header>
            <Modal.Body className="flex flex-col gap-3">
              <SearchField aria-label="Search pages, people and services" value={q} onChange={setQ} autoFocus>
                <SearchField.Group>
                  <SearchField.SearchIcon />
                  <SearchField.Input placeholder="Logs, Mai Tran, checkout…" />
                  <SearchField.ClearButton />
                </SearchField.Group>
              </SearchField>
              <ListBox
                aria-label="Search results"
                className="max-h-96 overflow-auto"
                onAction={(k) => {
                  const hit = entries.find((e) => e.id === k)
                  if (hit) {
                    setOpen(false)
                    setQ('')
                    navigate(hit.to)
                  }
                }}
                renderEmptyState={() => <p className="p-3 text-sm text-muted">Nothing matches “{q}”.</p>}
              >
                {results.map((e) => (
                  <ListBox.Item key={e.id} id={e.id} textValue={e.label}>
                    <div className="flex w-full items-center justify-between gap-3">
                      <span>{e.label}</span>
                      <span className="text-xs text-muted">{e.hint}</span>
                    </div>
                  </ListBox.Item>
                ))}
              </ListBox>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

function Notifications() {
  const navigate = useNavigate()
  const [items, setItems] = useState(notifications)
  const unread = items.filter((n) => n.unread).length
  return (
    <Dropdown>
      <Badge.Anchor>
        <Button isIconOnly size="sm" variant="ghost" aria-label={`Notifications, ${unread} unread`}>
          <Bell />
        </Button>
        {unread > 0 && (
          <Badge color="danger" size="sm">
            {unread}
          </Badge>
        )}
      </Badge.Anchor>
      <Dropdown.Popover className="w-80">
        <Dropdown.Menu
          aria-label="Notifications"
          onAction={(k) => {
            if (k === 'read-all') return setItems((l) => l.map((n) => ({ ...n, unread: false })))
            const n = items.find((x) => x.id === k)
            setItems((l) => l.map((x) => (x.id === k ? { ...x, unread: false } : x)))
            if (n) navigate(n.kind === 'alert' ? '/observability/alerts' : n.kind === 'billing' ? '/billing' : n.kind === 'mention' ? '/chat' : '/')
          }}
        >
          <Dropdown.Section>
            <Header>Notifications</Header>
            {items.map((n) => (
              <Dropdown.Item key={n.id} id={n.id} textValue={n.title}>
                <span className={`mt-1.5 size-2 shrink-0 self-start rounded-full ${n.unread ? 'bg-accent' : 'bg-transparent'}`} aria-hidden />
                <div className="flex min-w-0 flex-col">
                  <Label className={n.unread ? 'font-semibold' : undefined}>{n.title}</Label>
                  <Description className="truncate">{n.body}</Description>
                  <span className="text-xs text-muted">{relative(n.time)}</span>
                </div>
              </Dropdown.Item>
            ))}
          </Dropdown.Section>
          <Separator />
          <Dropdown.Item id="read-all" textValue="Mark all as read">
            <Label>Mark all as read</Label>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}

function UserMenu() {
  const navigate = useNavigate()
  return (
    <Dropdown>
      {/* Named by its visible text (WCAG 2.5.3): the name and role stay in the DOM on phones, visually hidden. */}
      <Button variant="ghost" size="sm" className="h-auto gap-2 px-1.5 py-1">
        <span aria-hidden className="flex">
          <Avatar size="sm">
            <Avatar.Fallback>{me.initials}</Avatar.Fallback>
          </Avatar>
        </span>
        <span className="sr-only flex-col items-start text-start leading-tight md:not-sr-only md:flex">
          <span className="text-sm font-medium">{me.name}</span>
          <span className="text-xs text-muted">{me.role}</span>
        </span>
      </Button>
      <Dropdown.Popover placement="bottom end">
        <Dropdown.Menu aria-label="Account" onAction={(k) => navigate(String(k))}>
          <Dropdown.Item id="/profile" textValue="Profile">
            <Person className="size-4 text-muted" />
            <Label>Profile</Label>
          </Dropdown.Item>
          <Dropdown.Item id="/settings" textValue="Settings">
            <Gear className="size-4 text-muted" />
            <Label>Settings</Label>
          </Dropdown.Item>
          <Dropdown.Item id="/billing" textValue="Billing">
            <Wallet className="size-4 text-muted" />
            <Label>Billing</Label>
          </Dropdown.Item>
          <Separator />
          <Dropdown.Item id="/sign-in" textValue="Sign out" variant="danger">
            <ArrowRightFromSquare className="size-4" />
            <Label>Sign out</Label>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}

export interface Crumb {
  label: string
  to?: string
}

/** The product frame every in-app page uses. */
export function AppLayout({ crumbs, children }: { crumbs?: Crumb[]; children: ReactNode }) {
  const { pathname } = useLocation()
  const active = navIndex.filter((n) => n.href && (pathname === n.href || (n.href !== '/' && pathname.startsWith(n.href + '/')))).sort((a, b) => b.href!.length - a.href!.length)[0]
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <AppShell
      className="min-h-screen"
      brand={({ collapsed }) => <Brand collapsed={collapsed} />}
      sidebar={({ collapsed }) => <SideNav sections={appNav} activeId={active?.id} collapsed={collapsed} />}
      header={
        <>
          <div className="hidden min-w-0 flex-1 md:block">
            {crumbs && (
              <Breadcrumbs>
                {crumbs.map((c, i) => (
                  <Breadcrumbs.Item key={c.label + i} href={c.to}>
                    {c.label}
                  </Breadcrumbs.Item>
                ))}
              </Breadcrumbs>
            )}
          </div>
          <div className="flex flex-1 justify-end md:flex-none">
            <GlobalSearch />
          </div>
          <ThemeSwitcher variant="toggle" />
          <Notifications />
          <UserMenu />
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
      <div className="mx-auto w-full max-w-7xl">{children}</div>
    </AppShell>
  )
}

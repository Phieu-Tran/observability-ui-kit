import { useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { Breadcrumbs, Button, Chip, Drawer, Link, ScrollShadow, Separator } from '@heroui/react'
import { Bars, LogoGithub } from '@gravity-ui/icons'
import { HEROUI_VERSION, primitives, primitivesByCategory } from './registry'
import { blocks, composites, templates } from './catalog'
import { BLOCK_GROUPS, builtBlocks } from './blocks'
import { COMPOSITE_GROUPS, composites as builtComposites } from './composites'
import { CommandPalette } from './ui/CommandPalette'
import { ThemeSwitcher } from '../composites/theme-switcher/component'

function NavLink({ to, children, count }: { to: string; children: ReactNode; count?: number }) {
  const { pathname } = useLocation()
  const active = pathname === to
  return (
    <Link
      href={to}
      aria-current={active ? 'page' : undefined}
      className={`flex w-full items-center justify-between rounded-lg px-2 py-1 text-sm no-underline ${
        active ? 'bg-accent-soft font-medium text-accent-soft-foreground' : 'text-foreground hover:bg-default'
      }`}
    >
      <span>{children}</span>
      {count !== undefined && <span className="text-xs text-muted tabular-nums">{count}</span>}
    </Link>
  )
}

function SectionTitle({ children, extra }: { children: ReactNode; extra?: ReactNode }) {
  return (
    <div className="mt-4 mb-1 flex items-center justify-between px-2">
      <span className="text-xs font-semibold tracking-wide text-muted uppercase">{children}</span>
      {extra}
    </div>
  )
}

function SidebarNav() {
  return (
    <nav aria-label="Showcase" className="flex flex-col gap-0.5 pb-8">
      <NavLink to="/kit">Overview</NavLink>
      <NavLink to="/kit/getting-started">Getting started</NavLink>

      <SectionTitle extra={<Chip size="sm" variant="soft">{primitives.length}</Chip>}>Layer 1 · Primitives</SectionTitle>
      {primitivesByCategory.map(({ category, items }) => (
        <div key={category} className="flex flex-col gap-0.5">
          <span className="mt-2 px-2 text-xs font-medium text-muted">{category}</span>
          {items.map((p) => (
            <NavLink key={p.slug} to={`/kit/primitives/${p.slug}`} count={p.examples.length}>
              {p.title}
            </NavLink>
          ))}
        </div>
      ))}

      <SectionTitle extra={<Chip size="sm" variant="soft">{builtComposites.length}/{composites.length}</Chip>}>Layer 2 · Composites</SectionTitle>
      <NavLink to="/kit/composites">All composites</NavLink>
      {COMPOSITE_GROUPS.map((g) => (
        <div key={g} className="flex flex-col gap-0.5">
          <span className="mt-2 px-2 text-xs font-medium text-muted">{g}</span>
          {builtComposites
            .filter((c) => c.group === g)
            .map((c) => (
              <NavLink key={c.slug} to={`/kit/composites/${c.slug}`} count={c.demos.length}>
                {c.name}
              </NavLink>
            ))}
        </div>
      ))}
      <SectionTitle extra={<Chip size="sm" variant="soft">{builtBlocks.length}/{blocks.length}</Chip>}>Layer 3 · Blocks</SectionTitle>
      <NavLink to="/kit/blocks">All blocks</NavLink>
      {BLOCK_GROUPS.filter((g) => builtBlocks.some((b) => b.group === g)).map((g) => (
        <div key={g} className="flex flex-col gap-0.5">
          <span className="mt-2 px-2 text-xs font-medium text-muted">{g}</span>
          {builtBlocks
            .filter((b) => b.group === g)
            .map((b) => (
              <NavLink key={b.slug} to={`/kit/blocks/${b.slug}`} count={b.demos.length}>
                {b.name}
              </NavLink>
            ))}
        </div>
      ))}
      <SectionTitle extra={<Chip size="sm" variant="soft">{templates.length}</Chip>}>Layer 4 · Templates</SectionTitle>
      <NavLink to="/kit/templates">Planned list</NavLink>
    </nav>
  )
}

export interface Crumb {
  label: string
  to?: string
}

export function AppShell({ crumbs, children }: { crumbs: Crumb[]; children: ReactNode }) {
  const [navOpen, setNavOpen] = useState(false)
  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-72 flex-col border-e border-separator bg-surface lg:flex">
        <div className="flex items-center justify-between gap-2 px-4 pt-4">
          <Link href="/kit" className="font-semibold text-foreground no-underline">
            Observability UI Kit
          </Link>
          <Chip size="sm" variant="soft" color="accent">
            v{HEROUI_VERSION}
          </Chip>
        </div>
        <div className="px-4 py-3">
          <CommandPalette />
        </div>
        <Separator />
        <ScrollShadow className="flex-1 overflow-y-auto px-2">
          <SidebarNav />
        </ScrollShadow>
      </aside>

      <Drawer>
        <Drawer.Backdrop isOpen={navOpen} onOpenChange={setNavOpen}>
          <Drawer.Content placement="left">
            <Drawer.Dialog className="w-80">
              <Drawer.CloseTrigger />
              <Drawer.Header>
                <Drawer.Heading>Observability UI Kit</Drawer.Heading>
              </Drawer.Header>
              <Drawer.Body onClick={(e) => (e.target as HTMLElement).closest('a') && setNavOpen(false)}>
                <SidebarNav />
              </Drawer.Body>
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </Drawer>

      <div className="lg:ps-72">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-separator bg-background/85 px-4 backdrop-blur lg:px-8">
          <Button isIconOnly size="sm" variant="ghost" aria-label="Open navigation" className="lg:hidden" onPress={() => setNavOpen(true)}>
            <Bars />
          </Button>
          <Breadcrumbs className="min-w-0 flex-1 overflow-hidden">
            {crumbs.map((c, i) => (
              // Long component names truncate on phones instead of pushing the page sideways.
              <Breadcrumbs.Item key={c.label + i} href={c.to} className={i === crumbs.length - 1 ? 'min-w-0 truncate' : 'shrink-0'}>
                {c.label}
              </Breadcrumbs.Item>
            ))}
          </Breadcrumbs>
          <ThemeSwitcher />
          <Link href="https://github.com/heroui-inc/heroui" target="_blank" rel="noreferrer" aria-label="HeroUI on GitHub" className="text-foreground">
            <LogoGithub className="size-5" />
          </Link>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8">{children}</main>
      </div>
    </div>
  )
}

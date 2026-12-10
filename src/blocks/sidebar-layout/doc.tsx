import { Card, Chip, toast } from '@heroui/react'
import { ArrowRightFromSquare, Gear, Person } from '@gravity-ui/icons'
import { demoNav } from '../../composites/_demo/nav'
import { ThemeSwitcher } from '../../composites/theme-switcher/component'
import { CommandPalette } from '../command-palette/component'
import { NotificationMenu, UserMenu } from '../header-menus/component'
import type { BlockDoc } from '../types'
import { SidebarLayout } from './component'

const Brand = ({ collapsed }: { collapsed: boolean }) => (
  <span className="flex items-center gap-2 font-semibold">
    <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-sm text-accent-foreground" aria-hidden>
      A
    </span>
    {!collapsed && 'Acme Console'}
  </span>
)

const Content = () => (
  <div className="grid gap-4 sm:grid-cols-2">
    {['Revenue', 'Active users'].map((t) => (
      <Card key={t}>
        <Card.Header>
          <Card.Description>{t}</Card.Description>
          <Card.Title>Page content</Card.Title>
        </Card.Header>
        <Card.Content>
          <Chip size="sm" variant="soft">
            Your page goes here
          </Chip>
        </Card.Content>
      </Card>
    ))}
  </div>
)

export const doc: BlockDoc = {
  slug: 'sidebar-layout',
  name: 'SidebarLayout',
  group: 'Page frame',
  description: 'The whole frame of a signed-in app in one block: folding sidebar with nav sections, a header with breadcrumbs, search and menus, a footer, and the page in a capped content column. A drawer replaces the sidebar on narrow screens.',
  covers: ['shadcn sidebar blocks', 'Tabler vertical layout', 'Tailwind Plus sidebar application shells'],
  builtFrom: ['AppShell', 'SideNav', 'Breadcrumbs'],
  props: [
    {
      component: 'SidebarLayout',
      rows: [
        { name: 'brand', type: '({ collapsed }) => ReactNode', description: 'Logo; show only the mark when folded.' },
        { name: 'sections', type: 'SideNavSection[]', description: 'Navigation, as for SideNav (icons, badges, nested items).' },
        { name: 'activeId', type: 'string', description: 'Current item; its parents open.' },
        { name: 'breadcrumbs', type: '{ label; href? }[]', description: 'Header trail, hidden on phones.' },
        { name: 'search', type: 'ReactNode', description: 'Usually a CommandPalette; fills the header on phones.' },
        { name: 'actions', type: 'ReactNode', description: 'ThemeSwitcher, NotificationMenu, UserMenu.' },
        { name: 'footer', type: 'ReactNode', description: 'Copyright and links under the page.' },
        { name: 'contentWidth', type: '"full" | "xl" | "7xl"', default: '"7xl"', description: 'Width cap of the page column.' },
        { name: 'className', type: 'string', default: '"min-h-screen"', description: 'Replaces the height, e.g. to embed it in a frame.' },
      ],
    },
  ],
  a11y: [
    'The sidebar is a named `aside` with a `nav`; the current page is marked `aria-current`.',
    'Fold and open-menu buttons are named and report their state; the phone drawer traps focus and closes with Escape.',
  ],
  demos: [
    {
      title: 'Complete app frame',
      description: 'With CommandPalette and the header menus from this layer. Below 1024px of its own width the sidebar moves into a drawer (menu button), as in this frame.',
      Demo: () => (
        <SidebarLayout
          className="h-[520px] w-full overflow-auto rounded-2xl border border-separator"
          brand={Brand}
          sections={demoNav}
          activeId="home"
          breadcrumbs={[{ label: 'Workspace', href: '#' }, { label: 'Dashboard' }]}
          search={<CommandPalette shortcut={false} items={[{ id: 'logs', label: 'Logs', hint: 'Page' }]} onSelect={(i) => void toast(i.label)} />}
          actions={
            <>
              <ThemeSwitcher variant="toggle" />
              <NotificationMenu items={[{ id: 'n1', title: 'Deploy finished', time: 'now', unread: true }]} onOpen={(n) => void toast(n.title)} />
              <UserMenu
                name="Mai Tran"
                detail="Owner"
                initials="MT"
                items={[
                  { id: 'profile', label: 'Profile', icon: <Person /> },
                  { id: 'settings', label: 'Settings', icon: <Gear /> },
                  { id: 'out', label: 'Sign out', icon: <ArrowRightFromSquare />, danger: true },
                ]}
                onAction={(id) => void toast(id)}
              />
            </>
          }
          footer="© 2026 Acme Inc."
        >
          <Content />
        </SidebarLayout>
      ),
    },
    {
      title: 'Minimal',
      description: 'Navigation and content only: internal tools, admin panels.',
      Demo: () => (
        <SidebarLayout className="h-[380px] w-full overflow-auto rounded-2xl border border-separator" brand={Brand} sections={demoNav} activeId="home" contentWidth="full">
          <Content />
        </SidebarLayout>
      ),
    },
  ],
}

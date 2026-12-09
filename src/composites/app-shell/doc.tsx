import { Avatar, Breadcrumbs, Card, Chip } from '@heroui/react'
import { demoNav } from '../_demo/nav'
import { SideNav } from '../side-nav/component'
import { ThemeSwitcher } from '../theme-switcher/component'
import type { CompositeDoc } from '../types'
import { AppShell, type AppShellProps } from './component'

function Frame(props: Partial<AppShellProps>) {
  return (
    <div className="h-[420px] w-full overflow-hidden rounded-xl border border-separator">
      <AppShell
        brand={({ collapsed }) => <span className="font-semibold">{collapsed ? 'A' : 'Acme'}</span>}
        sidebar={({ collapsed }) => <SideNav sections={demoNav} activeId="home" collapsed={collapsed} />}
        header={
          <>
            <Breadcrumbs className="flex-1">
              <Breadcrumbs.Item href="#">Home</Breadcrumbs.Item>
              <Breadcrumbs.Item>Dashboard</Breadcrumbs.Item>
            </Breadcrumbs>
            <ThemeSwitcher variant="toggle" />
            <Avatar size="sm">
              <Avatar.Fallback>PT</Avatar.Fallback>
            </Avatar>
          </>
        }
        footer="© 2026 Acme"
        className="h-full overflow-auto"
        {...props}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {['Revenue', 'Users'].map((t) => (
            <Card key={t}>
              <Card.Header>
                <Card.Description>{t}</Card.Description>
                <Card.Title>—</Card.Title>
              </Card.Header>
              <Card.Content>
                <Chip size="sm" variant="soft">
                  Page content
                </Chip>
              </Card.Content>
            </Card>
          ))}
        </div>
      </AppShell>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'app-shell',
  name: 'AppShell',
  group: 'Layout',
  description: 'Application frame with sidebar, header, content and footer. The sidebar folds to icons on desktop and becomes a drawer below 1024px.',
  covers: ['AntD Layout (Header, Sider, Content, Footer)', 'Tabler layouts: vertical, folded, right sidebar, navbar dark/sticky'],
  builtFrom: ['Drawer', 'ScrollShadow', 'Button', 'tailwind-variants'],
  props: [
    {
      component: 'AppShell',
      rows: [
        { name: 'sidebar', type: '({ collapsed }) => ReactNode', description: 'Sidebar content, also used inside the mobile drawer.' },
        { name: 'brand', type: '({ collapsed }) => ReactNode', description: 'Logo area above the sidebar.' },
        { name: 'header', type: 'ReactNode', description: 'Header content (breadcrumbs, search, actions).' },
        { name: 'footer', type: 'ReactNode', description: 'Optional footer.' },
        { name: 'sidebarPosition', type: '"left" | "right"', default: '"left"', description: 'Side of the sidebar.' },
        { name: 'collapsible / defaultCollapsed', type: 'boolean', default: 'true / false', description: 'Fold button and its start state.' },
        { name: 'stickyHeader', type: 'boolean', default: 'true', description: 'Header sticks with a blurred background.' },
        { name: 'headerTone', type: '"default" | "inverse"', default: '"default"', description: 'Inverse = dark navbar (Tabler navbar-dark).' },
      ],
    },
  ],
  a11y: ['Landmarks: <aside aria-label="Sidebar">, <header>, <main>, <footer>.', 'The fold button exposes aria-pressed; the mobile menu opens a modal drawer that traps focus.'],
  demos: [
    { title: 'Default', description: 'Resize the preview to 768 or 375 to see the drawer.', Demo: () => <Frame /> },
    { title: 'Folded sidebar', Demo: () => <Frame defaultCollapsed /> },
    { title: 'Right sidebar, inverse header', Demo: () => <Frame sidebarPosition="right" headerTone="inverse" /> },
  ],
}

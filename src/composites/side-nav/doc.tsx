import { useState } from 'react'
import { Switch } from '@heroui/react'
import { demoNav } from '../_demo/nav'
import type { CompositeDoc } from '../types'
import { SideNav } from './component'

function Interactive() {
  const [active, setActive] = useState('orders')
  const [collapsed, setCollapsed] = useState(false)
  return (
    <div className="flex w-full flex-col gap-4">
      <Switch isSelected={collapsed} onChange={setCollapsed}>
        <Switch.Content>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          Collapsed
        </Switch.Content>
      </Switch>
      <div className={`rounded-xl border border-separator bg-surface p-2 ${collapsed ? 'w-16' : 'w-64'}`}>
        <SideNav sections={demoNav} activeId={active} collapsed={collapsed} onNavigate={(i) => setActive(i.id)} />
      </div>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'side-nav',
  name: 'SideNav',
  group: 'Layout',
  description: 'Multi-level sidebar menu with sections, icons, badges, an active item and a folded icon-only mode.',
  covers: ['AntD Menu (inline)', 'Tabler vertical navbar', 'Tabler folded sidebar'],
  builtFrom: ['Link', 'Disclosure', 'Button', 'Chip', 'Tooltip'],
  props: [
    {
      component: 'SideNav',
      rows: [
        { name: 'sections', type: 'SideNavSection[]', description: '{ title?, items: SideNavItem[] }; items nest through `children` (2 levels).' },
        { name: 'activeId', type: 'string', description: 'Current item; its parent groups open automatically.' },
        { name: 'collapsed', type: 'boolean', default: 'false', description: 'Icons only, labels move to tooltips.' },
        { name: 'onNavigate', type: '(item) => void', description: 'Called when a leaf item is pressed.' },
      ],
    },
    {
      component: 'SideNavItem',
      rows: [
        { name: 'id / label', type: 'string', description: 'Identity and text.' },
        { name: 'href', type: 'string', description: 'Link target (client routing through RouterProvider).' },
        { name: 'icon / badge', type: 'ReactNode', description: 'Leading icon, trailing count or label.' },
        { name: 'children', type: 'SideNavItem[]', description: 'Sub-items shown in a disclosure.' },
      ],
    },
  ],
  a11y: ['Rendered as <nav> with lists; the current item has aria-current="page".', 'Groups are disclosures (Enter/Space toggles).', 'In collapsed mode each icon link keeps its accessible name.'],
  demos: [
    { title: 'Interactive', description: 'Click items, toggle the folded mode.', Demo: Interactive },
    {
      title: 'Folded',
      Demo: () => (
        <div className="w-16 rounded-xl border border-separator bg-surface p-2">
          <SideNav sections={demoNav} activeId="analytics" collapsed />
        </div>
      ),
    },
  ],
}

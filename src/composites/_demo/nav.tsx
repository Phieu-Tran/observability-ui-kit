import { Bell, ChartLine, Gear, House, LayoutCells, Persons, ShoppingCart } from '@gravity-ui/icons'
import type { SideNavSection } from '../side-nav/component'

export const demoNav: SideNavSection[] = [
  {
    items: [
      { id: 'home', label: 'Dashboard', href: '#', icon: <House /> },
      { id: 'analytics', label: 'Analytics', href: '#', icon: <ChartLine />, badge: 'New' },
      {
        id: 'commerce',
        label: 'Commerce',
        icon: <ShoppingCart />,
        children: [
          { id: 'orders', label: 'Orders', href: '#', badge: 12 },
          { id: 'products', label: 'Products', href: '#' },
          { id: 'invoices', label: 'Invoices', href: '#' },
        ],
      },
    ],
  },
  {
    title: 'Workspace',
    items: [
      { id: 'team', label: 'Team', href: '#', icon: <Persons /> },
      { id: 'apps', label: 'Apps', href: '#', icon: <LayoutCells /> },
      { id: 'alerts', label: 'Notifications', href: '#', icon: <Bell />, badge: 3 },
      { id: 'settings', label: 'Settings', href: '#', icon: <Gear /> },
    ],
  },
]

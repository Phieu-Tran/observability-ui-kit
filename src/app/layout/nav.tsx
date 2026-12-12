import { Bug, Display, Cubes3, Bell, Briefcase, Globe, Calendar, ChartColumn, ChartPie, ChartLine, CircleInfo, Comments, Envelope, File, Gear, House, Layers, LayoutCells, ListCheck, Persons, Pulse, Server, ShieldExclamation, Timeline as TimelineIcon, Wallet, Person, ArrowRightToSquare, TriangleExclamation } from '@gravity-ui/icons'
import type { SideNavSection } from '../../composites/side-nav/component'
import { alerts } from '../data/telemetry'
import { mails } from '../data/workspace'

const firing = alerts.filter((a) => a.state === 'firing').length
const unread = mails.filter((m) => m.unread).length

export const appNav: SideNavSection[] = [
  {
    title: 'Dashboards',
    items: [
      { id: '/', label: 'Overview', href: '/', icon: <House /> },
      { id: '/dashboards/analytics', label: 'Analytics', href: '/dashboards/analytics', icon: <ChartColumn /> },
      { id: '/dashboards/crm', label: 'CRM', href: '/dashboards/crm', icon: <Briefcase /> },
      { id: '/dashboards/finance', label: 'Finance', href: '/dashboards/finance', icon: <ChartPie /> },
      { id: '/dashboards/production', label: 'Production (TV)', href: '/dashboards/production', icon: <Display /> },
    ],
  },
  {
    title: 'Observability',
    items: [
      { id: '/observability', label: 'Overview', href: '/observability', icon: <Pulse /> },
      { id: '/observability/metrics', label: 'Metrics', href: '/observability/metrics', icon: <ChartLine /> },
      { id: '/observability/logs', label: 'Logs', href: '/observability/logs', icon: <ListCheck /> },
      { id: '/observability/traces', label: 'Traces', href: '/observability/traces', icon: <TimelineIcon /> },
      { id: '/observability/alerts', label: 'Alerts', href: '/observability/alerts', icon: <Bell />, badge: firing },
      { id: '/observability/issues', label: 'Issues', href: '/observability/issues', icon: <Bug /> },
      { id: '/observability/incidents', label: 'Incidents', href: '/observability/incidents', icon: <TriangleExclamation /> },
      { id: '/observability/services', label: 'Services', href: '/observability/services', icon: <Layers /> },
      { id: '/observability/kubernetes', label: 'Kubernetes', href: '/observability/kubernetes', icon: <Cubes3 /> },
      { id: '/observability/hosts', label: 'Hosts', href: '/observability/hosts', icon: <Server /> },
      { id: '/observability/hosts-by-project', label: 'Hosts by project', href: '/observability/hosts-by-project', icon: <Server /> },
      { id: '/observability/host-inventory', label: 'Host inventory (draft)', href: '/observability/host-inventory', icon: <Server /> },
      { id: '/observability/endpoints', label: 'Endpoints', href: '/observability/endpoints', icon: <Globe /> },
      { id: '/status', label: 'Status page', href: '/status', icon: <ShieldExclamation /> },
    ],
  },
  {
    title: 'Workspace',
    items: [
      { id: '/inbox', label: 'Inbox', href: '/inbox', icon: <Envelope />, badge: unread },
      { id: '/chat', label: 'Chat', href: '/chat', icon: <Comments /> },
      { id: '/tasks', label: 'Tasks', href: '/tasks', icon: <LayoutCells /> },
      { id: '/calendar', label: 'Calendar', href: '/calendar', icon: <Calendar /> },
      { id: '/files', label: 'Files', href: '/files', icon: <File /> },
    ],
  },
  {
    title: 'Admin',
    items: [
      { id: '/users', label: 'Users', href: '/users', icon: <Persons /> },
      { id: '/billing', label: 'Billing', href: '/billing', icon: <Wallet /> },
      { id: '/settings', label: 'Settings', href: '/settings', icon: <Gear /> },
    ],
  },
  {
    title: 'Pages',
    items: [
      { id: '/profile', label: 'Profile', href: '/profile', icon: <Person /> },
      {
        id: 'auth',
        label: 'Authentication',
        icon: <ArrowRightToSquare />,
        children: [
          { id: '/sign-in', label: 'Sign in', href: '/sign-in' },
          { id: '/sign-up', label: 'Sign up', href: '/sign-up' },
          { id: '/forgot-password', label: 'Forgot password', href: '/forgot-password' },
          { id: '/two-factor', label: 'Two-step verification', href: '/two-factor' },
          { id: '/sign-in/illustration', label: 'Sign in (illustration)', href: '/sign-in/illustration' },
          { id: '/sign-in/magic-link', label: 'Magic link', href: '/sign-in/magic-link' },
          { id: '/verify-email', label: 'Verify email', href: '/verify-email' },
          { id: '/lock', label: 'Lock screen', href: '/lock' },
        ],
      },
      {
        id: 'errors',
        label: 'Error pages',
        icon: <TriangleExclamation />,
        children: [
          { id: '/404', label: '404', href: '/404' },
          { id: '/500', label: '500', href: '/500' },
          { id: '/maintenance', label: 'Maintenance', href: '/maintenance' },
          { id: '/trial-ended', label: 'Trial ended', href: '/trial-ended' },
        ],
      },
      {
        id: 'website',
        label: 'Website',
        icon: <Globe />,
        children: [
          { id: '/landing', label: 'Landing', href: '/landing' },
          { id: '/pricing', label: 'Pricing', href: '/pricing' },
          { id: '/about', label: 'About', href: '/about' },
          { id: '/careers', label: 'Careers', href: '/careers' },
          { id: '/faq', label: 'FAQ', href: '/faq' },
          { id: '/terms', label: 'Terms of service', href: '/terms' },
          { id: '/cart', label: 'Cart', href: '/cart' },
          { id: '/checkout', label: 'Checkout', href: '/checkout' },
          { id: '/onboarding', label: 'Onboarding', href: '/onboarding' },
        ],
      },
      { id: '/changelog', label: 'Changelog', href: '/changelog', icon: <CircleInfo /> },
      { id: '/blank', label: 'Blank page', href: '/blank', icon: <File /> },
    ],
  },
  {
    title: 'Kit',
    items: [{ id: '/kit', label: 'Component library', href: '/kit', icon: <Layers /> }],
  },
]

/** Flat list for search and breadcrumbs. */
export const navIndex = appNav.flatMap((s) => s.items.flatMap((i) => (i.children ? i.children.map((c) => ({ ...c, section: i.label })) : [{ ...i, section: s.title ?? 'Home' }])))

// Planned items for layers 2-4 (see the plan). Status flips to "done" when a showcase page exists.
import { builtBlocks } from './blocks'
import { composites as builtComposites } from './composites'

export type Status = 'done' | 'planned'

export interface CatalogItem {
  name: string
  group: string
  status: Status
  /** Showcase route when built. */
  to?: string
}

const planned = (group: string, names: string[]): CatalogItem[] => names.map((name) => ({ name, group, status: 'planned' }))


const BUILT: Record<string, string> = Object.fromEntries(builtComposites.map((c) => [c.name, c.slug]))
const withStatus = (items: CatalogItem[]): CatalogItem[] =>
  items.map((i) => (BUILT[i.name] ? { ...i, status: 'done', to: `/kit/composites/${BUILT[i.name]}` } : i))

export const composites: CatalogItem[] = withStatus([
  ...planned('Priority 1', [
    'Stack / Grid', 'AppShell', 'SideNav', 'ThemeSwitcher', 'Statistic', 'Trending', 'Steps', 'Timeline',
    'DescriptionList', 'Result', 'List', 'StatusDot', 'Popconfirm', 'Dropzone / Upload', 'Rating', 'Tree',
    'PasswordStrength', 'PhoneInput', 'Sparkline', 'LineChart / AreaChart', 'BarChart', 'DonutChart',
    'ChartLegend', 'CodeBlock', 'Banner', 'FloatButton / BackTop', 'DateRangeFilter', 'RadialGauge',
  ]),
  ...planned('Priority 2', [
    'Cascader', 'Transfer', 'TreeSelect', 'Mentions', 'TimePicker', 'Carousel', 'Image + Lightbox', 'Tour',
    'ScrollSpy', 'Splitter', 'Masonry', 'EventCalendar', 'SortableList', 'ChatMessage', 'FileIcon', 'Shape',
    'Signal', 'UptimeBar', 'SwitchIcon', 'TextShimmer', 'Ribbon', 'MockupBrowser / Affix',
  ]),
])

export const observability: CatalogItem[] = withStatus(
  planned('Observability', [
    'TimeRangePicker', 'MetricCard', 'TimeSeriesChart', 'LatencyHeatmap', 'LogViewer', 'QueryBar',
    'TraceWaterfall', 'SpanDetail', 'ServiceHealthList', 'AlertList / AlertRuleForm', 'IncidentTimeline', 'UptimeBar',
  ]),
)

const BUILT_BLOCKS: Record<string, string> = Object.fromEntries(builtBlocks.map((b) => [b.name, b.slug]))

const PLANNED_BLOCKS: CatalogItem[] = [
  ...planned('Page frame', ['Navbar', 'SidebarLayout', 'PageHeader', 'Footer', 'CommandPalette', 'UserMenu / NotificationMenu']),
  ...planned('Data', ['StatsRow', 'ChartCard', 'DataTable', 'FilterBar', 'ActivityFeed', 'TaskList', 'KanbanBoard', 'EmptyBlock']),
  ...planned('Forms', ['FormLayout', 'SettingsSection', 'Wizard', 'AuthLayout', 'CommentBox']),
  ...planned('Commerce', ['PricingTable', 'PlanUsage', 'Invoice', 'CartSummary / PaymentMethod']),
  ...planned('Content', ['ProfileHeader', 'UserCard / UserGrid', 'Gallery', 'FAQ', 'Changelog', 'ChatThread', 'MailList', 'SearchResults']),
  ...planned('Marketing', ['Hero / FeatureGrid / Testimonials / CTA']),
  ...planned('Notices', ['CookieBanner / TrialEndedBanner', 'OnboardingChecklist']),
]
/** Planned blocks flip to done when a block with the same name has a doc.tsx; extra built blocks are appended. */
export const blocks: CatalogItem[] = [
  ...PLANNED_BLOCKS.map((i) => (BUILT_BLOCKS[i.name] ? { ...i, status: 'done' as const, to: `/kit/blocks/${BUILT_BLOCKS[i.name]}` } : i)),
  ...builtBlocks.filter((b) => !PLANNED_BLOCKS.some((i) => i.name === b.name)).map((b) => ({ name: b.name, group: b.group, status: 'done' as const, to: `/kit/blocks/${b.slug}` })),
]

/** Templates that exist as pages of the Acme Console demo app (group/name → route). */
const TEMPLATE_ROUTES: Record<string, string> = {
  'Dashboards/Overview': '/',
  'Dashboards/CRM': '/dashboards/crm',
  'Dashboards/Finance': '/dashboards/finance',
  'Dashboards/Analytics': '/dashboards/analytics',
  'Auth/Sign in': '/sign-in',
  'Auth/Sign in (cover)': '/sign-in',
  'Auth/Sign up': '/sign-up',
  'Auth/Forgot password': '/forgot-password',
  'Auth/2-step verification': '/two-factor',
  'Auth/Sign in (illustration)': '/sign-in/illustration',
  'Auth/Sign in (magic link)': '/sign-in/magic-link',
  'Auth/Verification code': '/verify-email',
  'Auth/Lock screen': '/lock',
  'Commerce/Cart': '/cart',
  'Apps/Job listing': '/careers',
  'Content/Terms of service': '/terms',
  'Content/Blank': '/blank',
  'Marketing/About': '/about',
  'Observability/Service catalog': '/observability/services',
  'Observability/Kubernetes': '/observability/kubernetes',
  'Observability/Issues': '/observability/issues',
  'Observability/Issue detail': '/observability/issues/ACME-1F3',
  'Dashboards/Dashboard (tabs, rows, TV)': '/dashboards/production',
  'Errors & states/404': '/404',
  'Errors & states/500': '/500',
  'Errors & states/Maintenance': '/maintenance',
  'Errors & states/Trial ended': '/trial-ended',
  'Apps/Search results': '/search?q=checkout',
  'Apps/Task list': '/tasks?view=list',
  'Account/Profile': '/profile',
  'Account/Settings': '/settings',
  'Account/Plan': '/billing',
  'Account/Billing': '/billing',
  'Account/Users': '/users',
  'Commerce/Pricing': '/pricing',
  'Commerce/Checkout': '/checkout',
  'Commerce/Invoice': '/billing/invoices/INV-2026-012',
  'Apps/Inbox': '/inbox',
  'Apps/Chat': '/chat',
  'Apps/Kanban': '/tasks',
  'Apps/Calendar': '/calendar',
  'Apps/Gallery': '/files',
  'Apps/Wizard': '/onboarding',
  'Apps/Onboarding': '/onboarding',
  'Content/FAQ': '/faq',
  'Content/Changelog': '/changelog',
  'Marketing/Landing': '/landing',
  'Marketing/Pricing (marketing)': '/pricing',
  'Observability/System overview': '/observability',
  'Observability/Metrics explorer': '/observability/metrics',
  'Observability/Logs explorer': '/observability/logs',
  'Observability/Traces': '/observability/traces',
  'Observability/Trace detail': '/observability/traces/9f3a31af',
  'Observability/Hosts': '/observability/hosts',
  'Observability/Host detail': '/observability/hosts/sgp-pg-03',
  'Observability/Endpoints': '/observability/endpoints',
  'Observability/Alerts': '/observability/alerts',
  'Observability/Incident detail': '/observability/incidents/INC-213',
  'Observability/Status page': '/status',
}
const withRoutes = (items: CatalogItem[]): CatalogItem[] =>
  items.map((i) => {
    const to = TEMPLATE_ROUTES[`${i.group}/${i.name}`]
    return to ? { ...i, status: 'done', to } : i
  })

export const templates: CatalogItem[] = withRoutes([
  ...planned('Dashboards', ['Overview', 'CRM', 'Finance', 'Analytics', 'Dashboard (tabs, rows, TV)']),
  ...planned('Auth', ['Sign in', 'Sign in (cover)', 'Sign in (illustration)', 'Sign in (magic link)', 'Sign up', 'Forgot password', '2-step verification', 'Verification code', 'Lock screen']),
  ...planned('Errors & states', ['404', '500', 'Maintenance', 'Trial ended']),
  ...planned('Account', ['Profile', 'Settings', 'Plan', 'Billing', 'Users']),
  ...planned('Commerce', ['Pricing', 'Cart', 'Checkout', 'Invoice']),
  ...planned('Apps', ['Inbox', 'Chat', 'Kanban', 'Task list', 'Calendar', 'Gallery', 'Job listing', 'Search results', 'Wizard', 'Onboarding']),
  ...planned('Content', ['FAQ', 'Changelog', 'Terms of service', 'Blank']),
  ...planned('Marketing', ['Landing', 'About', 'Pricing (marketing)']),
  ...planned('Observability', ['System overview', 'Metrics explorer', 'Logs explorer', 'Traces', 'Trace detail', 'Service catalog', 'Kubernetes', 'Issues', 'Issue detail', 'Hosts', 'Host detail', 'Endpoints', 'Alerts', 'Incident detail', 'Status page']),
])

export const QUALITY_CRITERIA = [
  'Only HeroUI components and semantic tokens',
  'Correct in light and dark',
  'All variants, sizes, colors and states',
  'Keyboard and screen reader accessible (axe clean)',
  'Responsive from 375px to 1440px',
  'Unit tests for render and main interaction',
  'Playwright screenshots in light and dark',
  'Showcase page: live demo, code, props, a11y notes',
  'Typed and exported from src/index.ts',
]

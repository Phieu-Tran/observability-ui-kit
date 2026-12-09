// Planned items for layers 2-4 (see the plan). Status flips to "done" when a showcase page exists.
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

export const blocks: CatalogItem[] = [
  ...planned('Page frame', ['Navbar', 'Sidebar', 'PageHeader', 'Footer', 'CommandPalette', 'UserMenu / NotificationMenu']),
  ...planned('Data', ['StatsRow', 'ChartCard', 'DataTable', 'FilterBar', 'ActivityFeed', 'TaskList', 'KanbanBoard', 'EmptyBlock']),
  ...planned('Forms', ['FormLayout', 'SettingsSection', 'Wizard', 'AuthForm', 'CommentBox']),
  ...planned('Commerce', ['PricingTable', 'PlanUsage', 'Invoice', 'CartSummary / PaymentMethod']),
  ...planned('Content', ['ProfileHeader', 'UserCard / UserGrid', 'Gallery', 'FAQ', 'Changelog', 'ChatThread', 'MailList', 'SearchResults']),
  ...planned('Marketing', ['Hero / FeatureGrid / Testimonials / CTA']),
  ...planned('Notices', ['CookieBanner / TrialEndedBanner', 'OnboardingChecklist']),
]

export const templates: CatalogItem[] = [
  ...planned('Dashboards', ['Overview', 'CRM', 'Finance', 'Analytics']),
  ...planned('Auth', ['Sign in', 'Sign in (cover)', 'Sign in (illustration)', 'Sign in (magic link)', 'Sign up', 'Forgot password', '2-step verification', 'Verification code', 'Lock screen']),
  ...planned('Errors & states', ['404', '500', 'Maintenance', 'Trial ended']),
  ...planned('Account', ['Profile', 'Settings', 'Plan', 'Billing', 'Users']),
  ...planned('Commerce', ['Pricing', 'Cart', 'Checkout', 'Invoice']),
  ...planned('Apps', ['Inbox', 'Chat', 'Kanban', 'Task list', 'Calendar', 'Gallery', 'Job listing', 'Search results', 'Wizard', 'Onboarding']),
  ...planned('Content', ['FAQ', 'Changelog', 'Terms of service', 'Blank']),
  ...planned('Marketing', ['Landing', 'About', 'Pricing (marketing)']),
  ...planned('Observability', ['System overview', 'Metrics explorer', 'Logs explorer', 'Traces', 'Trace detail', 'Service catalog', 'Hosts', 'Alerts', 'Incident detail', 'Status page']),
]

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

# Recipes: job → page to copy → blocks and components

Each row points at a working page in the demo app (`src/app/pages/…`). Open it at the route with `npm run dev`, copy from the file. Blocks are in `src/blocks` (see blocks.md), components in `src/composites` and `src/domains` (see components.md). "Avoid" lists the tempting wrong choice.

Every in-app page starts the same way: `AppLayout` (the SidebarLayout block filled with your nav, CommandPalette and header menus) → `PageHeader` → sections. Every public page: `SiteLayout` (Navbar + Footer + CookieBanner) → sections.

## Dashboards and reporting

| Job | Copy from | Blocks | Components inside | Avoid |
|---|---|---|---|---|
| Business KPIs at a glance | `Dashboard.tsx` (`/`) | StatsRow (one `highlight`), ChartCard, OnboardingChecklist | Sparkline, Trending, Shape, LineChart | Charts for single numbers |
| Compare this period with the last | `dashboards/Analytics.tsx` | ChartCard with `metrics` | LineChart with a `dashed` previous series | Two charts side by side |
| Funnel / ranking | `dashboards/Analytics.tsx`, `dashboards/Crm.tsx` | ChartCard | BarChart `orientation="horizontal"` `showValues` | Donut with many slices |
| Parts of a whole | `dashboards/Finance.tsx` | ChartCard | DonutChart (≤ 6 parts) | Stacked bars for one total |
| One value vs a target or limit | `dashboards/Crm.tsx`, `obs/ObsOverview.tsx` | — | RadialGauge | A gauge per table row (use Meter) |
| Pick the period of a report | `Dashboard.tsx` | PageHeader `actions` | DateRangeFilter | TimeRangePicker (that is for ops ranges) |

## Observability

| Job | Copy from | Blocks | Components |
|---|---|---|---|
| Ops overview with health KPIs | `obs/ObsOverview.tsx` (`/observability`) | PageHeader | TimeRangePicker, MetricCard, TimeSeriesChart, LatencyHeatmap, RadialGauge |
| Explore metrics | `obs/Metrics.tsx` | PageHeader | TimeSeriesChart (thresholds, drag to zoom) |
| Search and tail logs | `obs/Logs.tsx` | PageHeader | QueryBar, BarChart (volume), LogViewer or Table, Affix |
| Find and read traces | `obs/Traces.tsx` | PageHeader | QueryBar, TraceWaterfall, SpanDetail |
| Triage alerts, edit rules | `obs/Alerts.tsx` | PageHeader | AlertList / AlertItem, AlertRuleForm in a Modal |
| Run an incident | `obs/Incidents.tsx` | CommentBox | IncidentTimeline, TimeSeriesChart, DescriptionList |
| Public status page | `obs/StatusPage.tsx` (`/status`) | — | UptimeBar, StatusDot |

## Apps and collaboration

| Job | Copy from | Blocks |
|---|---|---|
| Mail-style list + reader | `Inbox.tsx` | MailList (+ Splitter, stacked on phones) |
| Chat or comments | `Chat.tsx` | ConversationList + ChatThread; CommentBox alone for comments on a record |
| Tasks as a board or a list | `Tasks.tsx` (`/tasks`, `/tasks?view=list`) | KanbanBoard, TaskList |
| Calendar with events | `CalendarPage.tsx` | — (EventCalendar, NewEventModal with TimePicker) |
| Files and pictures | `Files.tsx` | Gallery (+ FileIcon, Dropzone) |
| Search everything | `Search.tsx` (`/search?q=…`) | SearchResults; CommandPalette `onSeeAll` leads there |
| Guided first run | `Dashboard.tsx`, `site/Flows.tsx` (`/onboarding`) | OnboardingChecklist, Wizard (+ Tour) |

## Admin and settings

| Job | Copy from | Blocks |
|---|---|---|
| Users table with filters and bulk actions | `Users.tsx` | FilterBar + DataTable (+ EmptyBlock as its empty state), Drawer and Modal for details and invites |
| A person's page | `Profile.tsx` (`/users/:id`) | ProfileHeader, StatsRow, ActivityFeed, UserGrid |
| Settings | `Settings.tsx` | SettingsSection + SettingRow (`tone="danger"` for the danger zone) |
| Billing and invoices | `Billing.tsx` | PlanUsage, PricingTable (current plan), PaymentMethod, Invoice |

## Public site

| Job | Copy from | Blocks |
|---|---|---|
| Landing | `site/Marketing.tsx` (`/landing`) | Hero, LogoCloud, FeatureGrid, Testimonials, CallToAction |
| Pricing | `site/Marketing.tsx` (`/pricing`) | PricingTable with `compare` |
| FAQ | `site/Marketing.tsx` (`/faq`) | Faq `searchable` `rail` |
| Changelog | `Changelog.tsx` | Changelog `rail` with an FAQ in `extra` |
| Checkout | `site/Flows.tsx` (`/checkout`) | Wizard, FormLayout (`id` + `hideActions`), CartSummary, PaymentMethod. **Never collect card numbers in your own form**: use the payment provider's hosted form. |
| Auth pages | `Auth.tsx` | AuthLayout (+ SocialSignIn) |
| Errors and trial end | `ErrorPages.tsx` (`/404`, `/trial-ended`) | TrialBanner (`state="ended"`) with PricingTable; Result for errors |

## Not covered yet

These templates do not exist: sign-in illustration and magic-link variants, email verification code, lock screen, Cart (CartSummary covers its summary), Job listing, Terms of service, Blank, About, Service catalog. Build them from the closest page above and follow references/extend.md.

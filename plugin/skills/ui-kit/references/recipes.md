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
| Explore metrics | `obs/Metrics.tsx` | PageHeader | TimeSeriesChart (thresholds, drag to zoom, per-chart `controls`, `anomalies`), BreakdownGrid, MetricPicker in a Modal (Add panel) |
| Search and tail logs | `obs/Logs.tsx` | PageHeader, EntityDrawer (Details / Context / Raw) | QueryBar, BarChart (volume), LogViewer or Table, LogPatterns (`?view=patterns`), Affix |
| Find and read traces | `obs/Traces.tsx` | PageHeader | QueryBar, TraceWaterfall, SpanDetail |
| Errors grouped by cause | `obs/Issues.tsx` (`/observability/issues`, `/observability/issues/:id`) | PageHeader, DataTable | SeverityBadge / SeverityFilter, TimeSeriesChart with a release marker, CategoryBar per tag, CodeBlock, Timeline (breadcrumbs) |
| A saved dashboard, wall screen | `dashboards/Builder.tsx` (`/dashboards/production`) | DashboardBoard (tabs, rows, outline, hide empty, TV mode; every panel is a Widget with loading, empty and error + Retry) | any chart in the panels; KpiGroup for a summary row of several numbers in one frame |
| Triage alerts (Alertmanager), silences, state history, rules | `obs/Alerts.tsx` (`?tab=silences`, `?tab=history`), `obs/alerts/*` | PageHeader, DataTable (silences, transitions) | AlertGroup (group by / split by a label, Ack = 1 h silence, silenced + inhibited kept visible), Alert for a lost Watchdog, BarChart with status `color`, AlertRuleForm in a Modal |
| Which host runs which exporter, which scrape fails | `obs/host/CoverageMatrix.tsx` (`/observability/hosts?view=services&show=coverage`) | DataTable | StatusDot per cell, last error as a title |
| When will a disk or memory fill up | `obs/host/panels.tsx` NodePanels (`/observability/hosts/:id?tab=system`) | — | ForecastChart (+ `forecast()` for "full in N days" lists) |
| What else changed during a spike | NodePanels: CPU chart in select mode | — | TimeSeriesChart `onSelect` / `selection` + MetricCorrelations |
| Log pipeline health (Graylog) | GraylogPanels (`?tab=graylog`) | — | Meter per buffer, tables of inputs and index sets |
| Prometheus cardinality | `obs/metrics/Cardinality.tsx` on Metrics | — | ranked Meter lists, Sparkline of head series |
| Run an incident | `obs/Incidents.tsx` | CommentBox | IncidentTimeline, TimeSeriesChart with deploy `markers` and trace `exemplars`, DescriptionList |
| Why are these requests slow? | `obs/ObsOverview.tsx` (heatmap card) | — | LatencyHeatmap `onSelectionChange` + CompareSelection (BubbleUp) |
| Public status page | `obs/StatusPage.tsx` (`/status`) | — | UptimeBar, ChartLegend, TimeSeriesChart (response time), StatusDot |
| Kubernetes cluster | `obs/Kubernetes.tsx` (`/observability/kubernetes`) | PageHeader (cluster + namespace Selects), DataTable per tab, EntityDrawer (`?open=pod:name&tab=logs`) | CategoryBar (pod phases, node status), ResourceTimeline (`?view=timeline`), Meter, StatusDot, LogViewer, CodeBlock |
| Many hosts across sites (VM, DB, network) | `obs/Hosts.tsx` (`/observability/hosts`) | PageHeader, EntityDrawer (`?host=id`) | HostNavigator (filters by site / kind), Honeycomb, CategoryBar, Meter top-N lists, Sparkline, Signal; HoverCard on a host name in the list (KpiGroup `columns={3}`) |
| One host and what runs on it (Linux/Windows + Postgres, Redis, MongoDB, Kafka, Elasticsearch, Graylog) | `obs/HostDetail.tsx` (`/observability/hosts/:id?tab=postgres`), panels in `obs/host/panels.tsx` | PageHeader, Tabs built from the exporters `up` finds on the host | TimeSeriesChart `controls={<QueryInspector/>}`, Meter, DataTable (slow queries), LogViewer (Graylog) |
| Every Postgres / Redis / … across hosts | `obs/host/ServiceView.tsx` (`/observability/hosts?view=services`) | FilterBar (one segment per exporter), DataTable | StatusDot, QueryInspector |
| Endpoints, TLS certificates, domains (blackbox_exporter, domain_exporter) | `obs/Endpoints.tsx` (`/observability/endpoints?tab=certificates`) | PageHeader, DataTable, EntityDrawer (`?target=`) | CategoryBar (time-left buckets, HTTP phases), Sparkline, StatusDot, DescriptionList; Checks tab: KpiGroup + Widget with GeoMap of probe locations (pick a city to filter, `?loc=`) |
| Service catalog and dependencies | `obs/Services.tsx` (`/observability/services`) | PageHeader, StatsRow, DataTable, EntityDrawer (`?service=id`) | ServiceMap, Tree (by team), CategoryBar, StatusDot |

## Apps and collaboration

| Job | Copy from | Blocks |
|---|---|---|
| Mail-style list + reader | `Inbox.tsx` | MailList (+ Splitter, stacked on phones) |
| Chat or comments | `Chat.tsx` | ConversationList + ChatThread (`emoji`: ReactionButton on messages, EmojiPicker in the composer); CommentBox alone for comments on a record |
| Tasks as a board or a list | `Tasks.tsx` (`/tasks`, `/tasks?view=list`) | KanbanBoard, TaskList (made of TaskRow) |
| Pick many tasks, delete with undo, a trash, subtasks, shortcuts | `Tasks.tsx` (`/tasks?view=list`, `/tasks?view=trash`) | TaskList `selectable` `bulkActions` `onDelete` `onRestore` `onMakeSubtask` `countdown` `shortcuts`; a second TaskList with `deleted` is the trash. Deleting a parent takes its subtasks. |
| Open a task and edit it beside the list | `Tasks.tsx` (`/tasks?view=list&task=T-141`) | TaskList `onOpen` + `selectedId`, TaskProperties in a sticky Card (Sheet / EntityDrawer on phones) with `withTime`, `colors`, `repeats`, `planned`, `reminders`. Avoid a modal: people flip between tasks. |
| Calendar with events | `CalendarPage.tsx` (`/calendar`) | — (EventCalendar `onCreate` / `onEventMove`, NewEventModal with TimePicker) |
| Day / 3-day / week calendar, time blocking | `CalendarPage.tsx` (`/calendar?view=week`, `work`, `3day`, `day`) | TimeGrid (`onEventChange`, `onCreate` opens NewEventModal filled in with the slot) |
| Plan tasks onto a calendar | `CalendarPage.tsx` (Plan button) | PlannerPanel beside TimeGrid or EventCalendar; both take `onDropItem`; Schedule puts a task in the next free slot (the app picks it). Any list can be a source: `draggable` TaskRow or `setKitDrag` in `onDragStart`. |
| Files and pictures | `Files.tsx` | Gallery (+ FileIcon, Dropzone) |
| Search everything | `Search.tsx` (`/search?q=…`) | SearchResults; CommandPalette `onSeeAll` leads there |
| Guided first run | `Dashboard.tsx`, `site/Flows.tsx` (`/onboarding`) | OnboardingChecklist, Wizard (+ Tour); RadioCardGroup / CheckboxCardGroup when each choice needs an icon and a line of text |

## Admin and settings

| Job | Copy from | Blocks |
|---|---|---|
| Users table with filters and bulk actions | `Users.tsx` | FilterBar + DataTable `bulkBar="floating"` (ActionBar at the bottom while rows are picked; + EmptyBlock as its empty state), HoverCard on the name, Drawer and Modal for details and invites |
| A person's page | `Profile.tsx` (`/users/:id`) | ProfileHeader, StatsRow, ActivityFeed, UserGrid |
| Settings | `Settings.tsx` | SettingsSection + SettingRow (`tone="danger"` for the danger zone); vertical tabs on desktop, horizontal on phones (`useWide`). Compact option lists: CellGroup (CellSwitch, CellSelect, CellSlider); devices and sessions: ItemCardGroup; a choice inside a sentence: InlineSelect |
| Audit log: who changed what | `audit/AuditTab.tsx` (`/audit`) | KpiGroup, QueryBar (`actor:` `action:` `result:` `ip:` `session:`), FilterBar segments per kind of action (`AUDIT_GROUPS` maps the namespace of `action` to a group; edit it for your own actions), Widget + BarChart, DataTable, EntityDrawer with before / after. Read-only: no edit or delete. Each event needs: id, UTC time, actor (type + id), action as `object.verb`, object, result, IP, client, session id, changes |
| Sign-ins and failed attempts | `audit/SignInsTab.tsx` (`/audit?tab=signins`) | GeoMap, TopList (reasons), FilterBar + DataTable. Record failures and blocks too, with the reason and the second step |
| Sessions, ending them | `audit/SessionsTab.tsx`, `audit/SessionTable.tsx` (`/audit?tab=sessions`) | DataTable `bulkBar="floating"` + Popconfirm. Ending a session is itself an audit event; people cannot end their own here |
| Watch a recorded session | `audit/SessionDetail.tsx` (`/audit/sessions/:id`) | SessionReplay; write "recording viewed" in `onFirstPlay`. Sessions pieced together from sshd or Graylog lines are "From logs": show details, never a player |
| HTTP access logs | `obs/LogsAccess.tsx` (`/observability/logs?stream=61b7c2d1e0a9`) | BarChart by status class, KpiGroup, TopList per field (press to filter), GeoMap, DataTable. Keep it apart from the audit log: other volume, retention and readers |
| A new empty screen | `Blank.tsx` (`/blank`) | AppLayout, PageHeader, EmptyBlock `dashed` |
| Billing and invoices | `Billing.tsx` | PlanUsage, PricingTable (current plan), PaymentMethod, Invoice |

## Public site

| Job | Copy from | Blocks |
|---|---|---|
| Landing | `site/Marketing.tsx` (`/landing`) | Hero, LogoCloud, FeatureGrid, Testimonials, CallToAction |
| Pricing | `site/Marketing.tsx` (`/pricing`) | PricingTable with `compare` |
| FAQ | `site/Marketing.tsx` (`/faq`) | Faq `searchable` `rail` |
| Changelog | `Changelog.tsx` | Changelog `rail` with an FAQ in `extra` |
| Checkout | `site/Flows.tsx` (`/checkout`) | Wizard, FormLayout (`id` + `hideActions`), CartSummary, PaymentMethod (RadioCardGroup), NumberStepper for seats. **Never collect card numbers in your own form**: use the payment provider's hosted form. |
| Auth pages | `Auth.tsx` | AuthLayout (+ SocialSignIn). Variants: illustration half (`/sign-in/illustration`, Shape tiles instead of an image), magic link with resend countdown (`/sign-in/magic-link`), email code (`/verify-email`, InputOTP), lock screen (`/lock`) |
| Cart | `site/Flows.tsx` (`/cart`) | CartSummary (promo code), EmptyBlock when empty; NumberStepper per line |
| About the company | `site/Company.tsx` (`/about`) | Hero, FeatureGrid, UserGrid (`compact` on phones), CallToAction; Grid + Statistic for numbers, Rating `readOnly` |
| Job listing | `site/Company.tsx` (`/careers`) | FilterBar (segments + selects), EmptyBlock; Stack for each role card |
| Long legal text | `site/Company.tsx` (`/terms`) | ScrollSpy rail, FloatButtonGroup with BackTop, Rating for feedback |
| Errors and trial end | `ErrorPages.tsx` (`/404`, `/trial-ended`) | TrialBanner (`state="ended"`) with PricingTable; Result for errors |

# Recipes: job → page to copy → pieces

Each row points at a working page in the demo app. Open it at the route with `npm run dev`, copy from the file. "Avoid" lists the tempting wrong choice.

## Dashboards and reporting

| Job | Copy from | Pieces | Avoid |
|---|---|---|---|
| Business KPIs at a glance | `src/app/pages/Dashboard.tsx` (`/`) | Statistic or Card + Shape + Trending + Sparkline | Charts for single numbers |
| Compare this period with the last | `dashboards/Analytics.tsx` | LineChart with a `dashed` previous series | Two charts side by side |
| Funnel / ranking | `dashboards/Analytics.tsx`, `dashboards/Crm.tsx` | BarChart `orientation="horizontal"` `showValues` | Donut with many slices |
| Parts of a whole | `dashboards/Finance.tsx` | DonutChart (≤ 6 parts) | Stacked bars for one total |
| One value vs a target or limit | `dashboards/Crm.tsx`, `obs/ObsOverview.tsx` | RadialGauge | A gauge per row in a table (use Meter) |
| Budgets / quotas per row | `dashboards/Finance.tsx` | HeroUI Meter / ProgressBar | RadialGauge grids |
| Pick the period of a report | `Dashboard.tsx` | DateRangeFilter | TimeRangePicker (that is for ops ranges) |

## Observability

| Job | Copy from | Pieces |
|---|---|---|
| Ops overview with health KPIs | `obs/ObsOverview.tsx` (`/observability`) | TimeRangePicker, MetricCard (thresholds), TimeSeriesChart, LatencyHeatmap, RadialGauge |
| Explore metrics | `obs/Metrics.tsx` | TimeSeriesChart (thresholds, drag to zoom) |
| Search and tail logs | `obs/Logs.tsx` | QueryBar or SearchField, BarChart (volume), LogViewer (stream) or Table, Affix |
| Find and read traces | `obs/Traces.tsx` | QueryBar, TraceWaterfall, SpanDetail |
| Triage alerts, edit rules | `obs/Alerts.tsx` | AlertList / AlertItem, AlertRuleForm in a Modal |
| Run an incident | `obs/Incidents.tsx` | IncidentTimeline, Mentions, TimeSeriesChart, DescriptionList |
| Public status page | `obs/StatusPage.tsx` (`/status`) | UptimeBar, StatusDot |
| Fleet / hosts | `obs/Hosts.tsx` | RadialGauge, Meter, Signal, DonutChart |

## Apps and collaboration

| Job | Copy from | Pieces |
|---|---|---|
| Mail-style list + reader | `Inbox.tsx` | ListBox, Splitter (stack on phones), SwitchIcon |
| Chat or comments | `Chat.tsx` | ChatMessage, ChatDivider, ChatTyping, Mentions |
| Kanban | `Tasks.tsx` | Cards with native drag and drop + menu fallback |
| Calendar with events | `CalendarPage.tsx` | EventCalendar, RangeCalendar, DateRangeFilter, NewEventModal (TimePicker) |
| Files and media | `Files.tsx` | FileIcon, Dropzone, Masonry, Image + Lightbox |
| Guided first run | `Dashboard.tsx` (Take the tour), `site/Flows.tsx` (`/onboarding`) | Tour, Steps, wizard pattern |

## Admin and settings

| Job | Copy from | Pieces |
|---|---|---|
| Users table with invite | `Users.tsx` | Table, Drawer, Modal form, TreeSelect, Popconfirm |
| Settings sections | `Settings.tsx` | Section pattern, Cascader, TimePicker, Transfer (roles), SortableList (escalation), PhoneInput, PasswordStrength |
| Billing and invoices | `Billing.tsx` | Meter, Ribbon, Table, DescriptionList |

## Public site

| Job | Copy from | Pieces |
|---|---|---|
| Landing | `site/Marketing.tsx` (`/landing`) | SiteLayout, MockupBrowser, Shape, Carousel |
| Pricing | `site/Marketing.tsx` (`/pricing`) | Ribbon, Switch, comparison Table |
| FAQ / docs page | `site/Marketing.tsx` (`/faq`), `Changelog.tsx` | Accordion, ScrollSpy, SearchField |
| Checkout | `site/Flows.tsx` (`/checkout`) | Steps, NumberField, RadioGroup, Result. **Never collect card numbers in your own form**: use the payment provider's hosted form. |
| Auth and errors | `Auth.tsx`, `ErrorPages.tsx` | AuthFrame pattern, Result |

## Not covered yet

Blocks are not extracted into `src/blocks` yet, and these templates do not exist: sign-in variants (cover, illustration, magic link, verification code, lock screen), Trial ended, Cart, Task list, Job listing, Search results, Terms, Blank, About, Service catalog. Build them from the closest page above and follow references/extend.md.

# Changelog

Kit changes, newest first, in [Keep a Changelog](https://keepachangelog.com) style. Projects that copied kit folders read this to decide what to pull (see `.claude/skills/ui-kit/references/adopt.md`). Built on HeroUI v3.2.9.

## 0.1.1 · 2026-12-10

First published version: `npx shadcn@latest add Phieu-Tran/observability-ui-kit/<slug>#v0.1.1` pins it.

### Added
- i18n: `KitI18nProvider` and `useKitI18n()` (`src/composites/_i18n`, registry item `i18n`). The words of 20 components and blocks (DataTable, charts, LogViewer, CommandPalette, Wizard, Tour, KanbanBoard, DateRangeFilter, TimeRangePicker, Carousel, Dropzone, Image, Navbar, header menus, BackTop…) come from a dictionary, English by default with Vietnamese included; `messages` overrides any of them or adds a language. Dates and numbers follow the locale instead of a fixed `en-US` / `en-GB`; times stay on a 24-hour clock. The kit pages have an EN / VI switch in the preview bar.
- Drag on touch screens: KanbanBoard and SortableList drag with pointer events (mouse, finger, pen) instead of HTML5 drag and drop, which phones barely support. KanbanBoard also reorders inside a column (an insertion line shows where the card lands; `onMove` gets an `index`, `moveCard()` applies it) and its menu adds Move up / Move down for the keyboard. Touch drags start from a grip, so swiping still scrolls.
- LogViewer virtualizes long logs (`virtualize`, default above 300 lines): only the lines in view are drawn, heights of expanded and wrapped lines are measured, follow mode still sticks to the newest line. A 20 000-line live demo keeps about 40 lines in the page.
- DataTable server-side mode: `manual` (rows are the server's page, not sorted or sliced), `totalRows`, controlled `sortDescriptor` / `onSortChange` (a new sort goes back to page 1), and `loading` (aria-busy, dimmed rows, a spinner while the first page loads).
- Every component and block passes `id`, `style`, `aria-*`, `data-*` and `ref` to its root element (`DomProps`, `src/composites/_dom/dom.ts`, with `mergeRefs` where a component has its own ref), and every kit file starts with `'use client'` for Next.js App Router.
- CI (`.github/workflows/ci.yml`): lint, unit tests (including the generated-file checks), build, then the full e2e suite. E2E now runs axe in dark mode too, and `e2e/interactions.spec.ts` checks tooltips on hover and the command palette from the keyboard.
- Distribution: `registry.json` makes every block and component a shadcn item installable straight from GitHub (`npx shadcn@latest add Phieu-Tran/observability-ui-kit/<slug>`, dependencies and chart tokens included, files under `src/ui/` with the kit layout), checked on a fresh Vite + HeroUI project. A Claude Code plugin (`plugin/`, marketplace in `.claude-plugin/`) carries the ui-kit skill and a `/observability-ui-kit:kit-add` command. `npm run kit:build` regenerates the usage reference, the registry and the plugin skill; `npm test` fails if any is stale. The chart tokens moved to `src/styles/kit.css`.
- ui-kit skill: a "Monitoring screens" section (host first, integrate before adding a menu entry, show the query, real metric names with sample data, say it in words, alert and investigation patterns) and a "prototype first" step for large changes in `references/extend.md`.
- Operations screens, batch 2 of the research, built into existing pages (no new menu entries): **Alerts** now reads Alertmanager-shaped data and groups alerts karma-style (`AlertGroup`: shared labels in the footer, 24-hour strip, one-click Ack as a 1-hour silence, silenced and inhibited alerts kept visible), a Watchdog (dead man's switch) line that turns red when it stops arriving, a **Silences** tab (active / scheduled / expired, expire, recreate, editor with matchers) and a **History** tab (state changes per hour and Pending → Firing → Normal transitions). Hosts › By service shows the last scrape and its error, and a **Coverage** matrix of hosts × exporters. A host's System tab says when each filesystem fills up with a `ForecastChart` for disks and memory, and dragging across the CPU chart ranks what else changed (`MetricCorrelations`). The Graylog tab adds buffers, heap, inputs, index sets and the search cluster. Metrics adds a series and cardinality card. Also: `TimeSeriesChart` `onSelect` / `selection`, `Sparkline` `highlight`, `BarChart` series `color` for states.
- Infrastructure on real exporters, host first: each host has a page (`/observability/hosts/:id`) whose tabs are built from the exporters found on it (System from node_exporter or windows_exporter, then PostgreSQL with slow queries from pg_stat_statements, Redis, MongoDB replica set, Kafka consumer lag, Elasticsearch, Graylog journal and throughput, blackbox Checks, Graylog Logs); a host with one service gets one tab, a switch with no exporter gets only Checks and Logs. Hosts › By service lists every Postgres / Redis / … across hosts with one headline number. New **Endpoints** page: blackbox checks with HTTP phases, TLS certificates and domain registrations by time left. Logs page picks a Graylog stream. Data layer `src/app/data/prom.ts` + `exporters.ts`: real PromQL with mocks, live with `VITE_PROMETHEUS_URL` (dev proxy `PROMETHEUS_TARGET` in `vite.config.ts`). New `QueryInspector` (observability pack): a panel's query, with copy and its data source.
- Batch 3 of the observability UI research (all 15 gaps now covered): `SeverityBadge` / `SeverityFilter` (5 levels); `MetricPicker` (type, unit, cardinality, labels) behind Metrics › Add panel; `BreakdownGrid` (queryless breakdown by service) on Metrics; per-chart group by / aggregate `controls` and an `anomalies` ribbon on `TimeSeriesChart`; Issues list and Sentry-style Issue detail (`/observability/issues`); `DashboardBoard` block (tabs, collapsible rows, outline, hide empty panels, TV mode) on `/dashboards/production`; response time chart on the status page.
- Investigation tools, batch 2 of the observability UI research: `ServiceMap` (call depth layout, failing calls in colour, groups, dashed unmonitored dependencies, "+N" folding) on the Service catalog with a service drawer; `ResourceTimeline` (pod swimlanes with deploys and config changes) as Kubernetes › Timeline; `CompareSelection` with drag-to-select on `LatencyHeatmap` (BubbleUp) on the Observability overview; `LogPatterns` as Logs › Patterns, and a Context tab (±5 lines) in the log drawer; deploy `markers` and trace `exemplars` on `TimeSeriesChart` (Incident detail).
- Infrastructure, batch 1 of the observability UI research: **Kubernetes** page (`/observability/kubernetes`: cluster and namespace switch, pods by phase, nodes, capacity, Workloads / Pods / Nodes / Events) and a new **Hosts** page (54 hosts in 3 sites: HostNavigator tree, Honeycomb, top CPU / memory / disk). New pieces: `CategoryBar` (composite), `Honeycomb` and `HostNavigator` (observability pack), `EntityDrawer` (block: one resizable detail panel for any kind, object and tab kept in the URL).
- Templates, batch D (all 53 built): Sign in (illustration), Sign in (magic link), Verification code, Lock screen, Cart, Job listing (`/careers`), Terms of service, Blank, About, Service catalog (`/observability/services`). Linked from the nav, `/kit/templates` and the site footer; covered by unit tests and `e2e/app.spec.ts`.
- FloatButton / BackTop, Stack / Grid, ChartLegend, Rating and Tree are now used in app pages (Terms, About, Careers, Service catalog).
- `npm run kit:add -- <slug...> --to <project>`: copies blocks and components into another project with every kit folder they need, writes `kit.css` (chart palette) and `KIT.md` (source commit), and prints the packages to install. Checked on a fresh Vite project (strict TypeScript, renders without errors).
- Layer 3 blocks (`src/blocks`), first 14: SidebarLayout, Navbar, Footer, PageHeader, CommandPalette, UserMenu / NotificationMenu, StatsRow, ChartCard, DataTable, FilterBar, ActivityFeed, TaskList, KanbanBoard, EmptyBlock. Each has a page under `/kit/blocks`, tests, and a generated entry in `references/blocks.md`. The app now uses them: AppLayout and SiteLayout are blocks filled with app data, the dashboards, Users, Profile and Tasks (new List view) are assembled from them.
- Blocks, forms and commerce: SettingsSection, FormLayout, Wizard, AuthLayout, CommentBox, PricingTable, PlanUsage, Invoice, CartSummary / PaymentMethod. Settings, Checkout, Onboarding, the auth pages, Billing, Invoice, Pricing, Incidents and Chat use them.
- Blocks, content, marketing and notices: ProfileHeader, UserCard / UserGrid, Gallery, FAQ, Changelog, ChatThread (+ ConversationList), MailList, SearchResults, Hero / LogoCloud / FeatureGrid / Testimonials / CallToAction, CookieBanner / TrialBanner, OnboardingChecklist. All 34 planned blocks are built.
- Pages: Search (`/search`, reached from "See all results" in the header search), Trial ended (`/trial-ended`), Tasks list view (`/tasks?view=list`); a cookie consent banner on public pages.
- Kit search (Ctrl+K in `/kit`) finds components and blocks, not only primitives.
- Usage guide as a Claude skill (`.claude/skills/ui-kit`): when to use and not use each component, recipes by feature, adopting in another project, extending, upgrading. `components.md` and `llms.txt` are generated from the code (`npm run usage:build`); a test fails when they are stale.

### Changed
- Pages load as separate chunks (`React.lazy` per route): the main bundle shrinks from 3.3 MB to 2.2 MB.
- `src/showcase/quality.json` no longer changes on every e2e run (no timestamps, stable ids, sorted keys).
- Lint: `only-export-components` is off for kit folders (they export helpers next to components by design), so the real warnings show; missing keys fixed.
- README and CLAUDE.md describe the current layers (75 components, 36 blocks, 59 pages).
- The kit is named **Observability UI Kit** (repo `Phieu-Tran/observability-ui-kit`, plugin `observability-ui-kit`, command `/observability-ui-kit:kit-add`), so a public repo is not mistaken for an official HeroUI product. It is still built only from HeroUI v3.
- Colour rules written down in the ui-kit skill: categorical (who), status (how it is), sequential (how much). The categorical palette order is now blue, orange, teal, purple, pink, green, amber, red (slots 4 and 7 swapped) so orange and amber are not neighbours; batch 2 pieces recoloured to match: calm accent for normal timeline bars and OK map nodes, grey baselines in CompareSelection, accent heatmap, grey INFO/DEBUG trends in LogPatterns.
- The Logs line drawer is now an `EntityDrawer` (Details / Context / Raw).
- Status colours on infrastructure pages (picked from four options): normal states use the HeroUI accent, problems danger / warning, maintenance and no data grey. The theme itself is unchanged.
- Hosts page rebuilt for many hosts across sites; the per-node table moved to Kubernetes › Nodes. Service catalog uses `CategoryBar` for traffic by team.
- `Tree` labels can stretch to the row end (for trailing counts).

### Fixed
- Tooltips never opened on UptimeBar days, TraceWaterfall spans and ResourceTimeline segments (bare spans as triggers): they use `Tooltip.Trigger` now, kept out of the tab order.
- CommandPalette works from the search field: ↑/↓ move through results while typing and Enter opens one (HeroUI `Autocomplete.Filter`).
- CommandPalette search: "da nang" finds "Đà Nẵng" (đ is mapped, any accent folded), and letters of every script are kept ("東京", "Москва") instead of being dropped.
- TraceWaterfall drew nothing for spans whose parent is missing from the trace; they are now roots marked "parent missing", and parent cycles cannot hide spans.
- StatsRow highlight card used a hard-coded white; it uses the accent foreground token.
- Invoice lines fit a phone: quantity and unit price move under the item below sm, so the amount stays in view.
- Composer placeholders no longer clip on phones: `CommentBox` takes a `hint` for keyboard help (Chat, Incident detail).
- HeroUI doc examples are patched on `docs:sync` (`scripts/heroui-doc-patches.mjs`): avatar images get `alt=""`, InputOTP examples get a name, ScrollShadow examples become focusable. Clears the findings on the Badge, Table, Tag group, Input OTP and Scroll shadow pages. Left upstream (inside HeroUI components): Pagination ellipsis buttons, empty ListBox sections, one Input group example.
- ChatThread's message history is a focusable, named region, so it can be scrolled from the keyboard.
- 375 px review of every page: AlertItem actions wrap under the text; FilterBar and SearchResults segments scroll from the start instead of being cut on the left; PageHeader actions no longer widen the page; SettingsSection grid no longer overflows; UptimeBar fits 90 days on a phone; TaskList meta wraps under the title; Steps shows only the current title on phones; TraceWaterfall drops the middle axis ticks on phones; Carousel keeps arrows in the controls row when a multi-slide carousel collapses to one slide; SocialSignIn buttons fill their cells; Settings tabs go horizontal on phones; Hosts table and zone switch scroll inside their cards.

## 0.4.0 · 2026-12-10

### Added
- Dashboards: Analytics, CRM, Finance. Public site: Landing, Pricing, FAQ, Checkout, Onboarding (`SiteLayout`).
- Observability pack (`src/domains/observability`, 12 components): TimeRangePicker, MetricCard, TimeSeriesChart, LatencyHeatmap, LogViewer, QueryBar, TraceWaterfall, SpanDetail, ServiceHealthList, AlertList / AlertRuleForm, IncidentTimeline, plus Incidents pages.
- 22 composites: TimePicker, Cascader, TreeSelect, Transfer, Mentions, Image + Lightbox, Carousel, Masonry, Splitter, ScrollSpy, Tour, ChatMessage, EventCalendar, SortableList, FileIcon, Shape, Signal, SwitchIcon, TextShimmer, Ribbon, UptimeBar, MockupBrowser / Affix.

### Changed
- `/kit` overview: templates link to the app pages that implement them.

### Fixed
- Steps: the horizontal connector no longer runs through titles.
- Checkboxes in Tree and the Alerts table rendered no input without `Checkbox.Content` (HeroUI 3.2).
- Header buttons now meet WCAG 2.5.3 (label in name); chat list layout.

## 0.3.0 · 2026-12-09

### Changed
- **Breaking (internal):** charts moved from hand-made SVG to Recharts, styled like HeroUI Pro. Props of LineChart / BarChart / DonutChart / Sparkline kept; LineChart gains `stacked` and series `dashed`. New RadialGauge.
- Design pass: Inter and JetBrains Mono, softer dashboard, date ranges, HeroUI v3 controls everywhere.

## 0.2.0 · 2026-12-09

### Added
- Acme Console demo app (28 routes) using every composite in real features; component library moved to `/kit`.
- 26 priority-1 composites with showcase pages, unit tests and strict axe e2e.

## 0.1.0 · 2026-12-09

### Added
- HeroUI v3 foundation (Vite, React 19, Tailwind v4) and a showcase of all 73 primitives with 699 official examples (`npm run docs:sync`).

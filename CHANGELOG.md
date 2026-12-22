# Changelog

Kit changes, newest first, in [Keep a Changelog](https://keepachangelog.com) style. Projects that copied kit folders read this to decide what to pull (see `.claude/skills/ui-kit/references/adopt.md`). Built on HeroUI v3.2.9.

## 0.1.11 · 2026-12-22

One "Audit & access" page for who changed what, who signed in, and who is inside right now, with session replay, plus an Access view for HTTP logs. Everything is opt-in; two new components.

### Added
- Admin › Audit & access (`/audit`), three tabs with filters in the URL. Audit log: search with `actor:` `action:` `object:` `result:` `ip:` `session:` filters, one-press groups by kind of action with counts (People, Security, Sessions, Alerts...), volume chart, before / after values, raw JSON, CSV and JSON export. Sign-ins: map, failure reasons, risk signs. Sessions: web and infrastructure (SSH, Kubernetes, database), end one or many; ending a session and watching a recording write audit events themselves.
- Session detail (`/audit/sessions/:id`): replay for recorded sessions, details, and the session's audit events. Sessions rebuilt from logs are labelled "From logs" and never offer a replay.
- `SessionReplay`: plays a recorded terminal or SQL session with a timeline, marks on risky commands, speed up to 16×, skip idle time and a searchable command list. Helpers `stripAnsi`, `formatReplayTime`, `advanceReplay`.
- `TopList`: the most frequent values of a field with count and share; press one to filter. Helper `countBy`.
- Observability › Logs: "Access" view for HTTP requests (status chart, top paths, status codes, IPs, clients, referrers, countries, hide bots and static files). The "Nginx access" stream opens in it.
- Host detail: "Access" tab with the sessions on that host. Users drawer: Sessions and Activity tabs.
- Words in English and Vietnamese for the new components.

### Changed
- Settings › Audit log now holds retention and export settings and links to the new page, instead of its own list.

## 0.1.10 · 2026-12-16

Nine pieces from the HeroUI Pro comparison, written from scratch on HeroUI v3 (ideas only, no Pro code), each used in a real Acme Console page. Everything is opt-in and backwards compatible: code written for 0.1.9 renders the same, except where noted under Changed.

### Added
- `NumberValue`: a formatted number (Intl: currency, percent, units, compact) whose digits roll like an odometer, or count, when the value changes; prefix and suffix; `null` says "No data". Screen readers get the final value only. `Statistic` now shows its value with it (`animate`, default `roll`; `countUp` still counts).
- `ActionBar`: a floating toolbar for the current selection that slides up at the bottom while items are selected, says how many, and clears with × or Escape. `DataTable` `bulkBar="floating"` puts the bulk actions in it (Users page).
- `Cell`, `CellSwitch`, `CellSelect`, `CellSlider` in a `CellGroup`: iOS-style settings rows where the whole row is the control; the slider fills the row (Settings › Appearance).
- `ItemCard` and `ItemCardGroup`: one thing per small card with an icon, title, detail and its own control; the card can be a link or button (Settings › Security sessions).
- `RadioCardGroup` and `CheckboxCardGroup`: radio and checkbox groups as cards with icon, description and a price or badge, `row` or `tile` layout (Onboarding data region and sources; `PaymentMethod` uses it).
- `NumberStepper`: round − and + buttons around a rolling number on a HeroUI NumberField (Checkout seats, Cart quantities).
- `InlineSelect`: a choice inside a sentence, single or multiple, valid inside a paragraph (Settings › Notifications digest).
- `HoverCard` and `HoverCardBody`: details on hover or keyboard focus of a name, on React Aria PreviewTrigger (Users names, Hosts list: status, CPU / memory / disk, services, first problem).
- `EmojiPicker`, `EmojiButton`, `ReactionButton`, `ReactionBar`: search, groups, recent picks, skin tones, about 1,850 emoji (emojibase data, MIT) with no network or font needed. `ChatThread` `emoji` adds the button to the composer; `ChatMessage` reactions use `ReactionButton` and offer the full picker under "More reactions".
- `Widget`: the frame of a dashboard tile with title, description, legend, actions, footer and loading / no data / failed-with-Retry states. `DashboardBoard` panels take `description`, `legend`, `actions`, `footer`, `status`, `onRetry` and `flush`.
- `KpiGroup`: three to six KPIs on one surface split by hairlines, with "of" totals, trend, caption, tone and sparkline (under the number when a cell is narrow); `columns` for narrow places (Production dashboard summary, Endpoints, Hosts hover card).
- `GeoMap`: a dotted world map from a 3.8 kB land mask (Natural Earth, public domain), status or categorical markers as buttons with tooltips, arcs, `bounds` world / fit / box. No map library, tiles or network (Endpoints › Checks by probe location; picking a location shows the table as seen from there).
- Words in English and Vietnamese for all of the above.

### Changed
- `PaymentMethod` renders its options with `RadioCardGroup` (same props).
- `DashboardBoard` panels are `Widget`s instead of `Card`s; panel titles are level-4 headings under the row heading.
- `ChatMessage`: the reaction popover closes after a quick pick.

## 0.1.9 · 2026-12-12

Two gaps found after 0.1.8. Both opt-in and backwards compatible: code written for 0.1.8 renders the same.

### Added
- `ServiceMap`: `nodeWidth` (px, default 168, or `"auto"` to fit the longest label between 168 and 360 px), so long names such as Kubernetes workloads and FQDNs are no longer cut. A cut name shows in full on hover. The Acme Console service map uses `"auto"`.
- `HostNavigator`: node `keywords` (IPs, aliases, an FQDN) are searched with `query` and by `filterHostNav()`; when a keyword matches instead of the name, it shows next to the name. The Acme Console Hosts search finds hosts by IP.

## 0.1.8 · 2026-12-12

Services with many Prometheus jobs. Everything is opt-in and backwards compatible: code written for 0.1.7 renders the same.

### Added
- `ServiceLogo`: the logo of a service from its job or exporter name ("pg_exporter" → PostgreSQL, "ingress-nginx" → NGINX, "rabbitmq_prometheus" → RabbitMQ, node → Linux, windows → Windows) in one colour (`currentColor`), so it follows the theme. About 30 services (marks from Simple Icons, CC0, and gravity-ui); kinds such as VoIP, probes or storage get their kind's icon, unknown names two letters. `tile`, three sizes, decorative unless `label` is set. `serviceInfo(name)` returns the service's name and kind for grouping.
- `ServicePicker`: pick one of many services or jobs. The main ones are buttons with their logo (services with problems first, the picked one always shown); the rest are behind "N more" in a searchable list grouped by kind (databases, messaging, web and proxies…). Replaces a row of tabs that scrolls sideways with 20+ jobs.
- `Honeycomb`: `groupIcon` puts an icon (a `ServiceLogo`) before each group name, in the headings and the rolled-up cells. A roll-up counts distinct labels, so a host shown in several groups (one per Prometheus job) counts once.
- Acme Console Hosts page: three views, By host · By service · List. By host keeps the tree (grouped by project by default; a shared host sits under each of its projects) and splits the honeycomb by Prometheus job ("Split by": job, project, cluster or nothing), so a host running node and postgres shows in both blocks and its tooltip names it. List is one row per host with its services as logos and its projects as chips, tag filters (project, service, env, site, cluster, status: OR inside one, AND across) and grouping by one or two of them. The hosts-by-project and host-inventory drafts redirect here.
- Acme Console: the service view uses the picker and logos, and every row shows the host's CPU and RAM first, then the service's last hour (transactions/s, commands/s, CPU…) as a sparkline with the latest value; clicking a service opens its panels for the last hour in a drawer (no need to go to the host page first), with "Open host" for the rest. Host tabs and service chips show logos.
- Words in English and Vietnamese for all of the above.

### Fixed
- `Honeycomb`: the label on hover and keyboard focus (name, status, detail) now shows. The per-cell HeroUI Tooltip never opened on a plain button; one shared label replaces it, which is also lighter with thousands of cells.

## 0.1.7 · 2026-12-12

Many VM clusters and thousands of hosts. Everything is opt-in and backwards compatible: code written for 0.1.6 renders the same.

### Added
- `Honeycomb`: items take a `group` (cluster, site, rack) and are drawn one labelled block per group, worst group first; small groups share a row. Past `rollupAbove` items (default 300, 0 never) each group becomes one cell with its worst status and "problems / hosts", so 2,000 hosts stay fast and readable. `onSelectGroup` reports a picked heading or group; `grouped={false}` keeps one flat grid.
- `HostNavigator`: `query` finds hosts by name or by a group above them, opens the groups down to each match, marks the matching text and says when nothing matches. `filterHostNav(items, query)` returns the same matches (`hostIds`) to filter a Honeycomb or table.
- Acme Console Hosts page: a search field in the header that narrows the tree, cards, honeycomb, top lists and list; group by site, cluster or kind; a card per group (worst first, average load); a List view (virtualized `DataTable` with filters for cluster, env, kind and status, CSV export); a "Large: ~2,000 hosts" demo fleet in 15 clusters. Hosts carry `cluster` and `env`.
- Words in English and Vietnamese for all of the above.

### Changed
- `Tree`: row lookups no longer scan the visible rows, so a branch with thousands of children opens in linear time; tri-state checkbox state is only worked out with `selectionMode="multiple"`.

## 0.1.6 · 2026-12-12

The rest of the gaps found in the monitoring project. Everything is opt-in and backwards compatible: code written for 0.1.5 renders the same.

### Added
- `DataTable`: `expandedKeys` / `onExpandedChange` control which rows are open (a search opens every branch that holds a match; `expandToMatches()` works out which). `virtualized` (`true` or `{ height, rowHeight, headingHeight }`) draws only the rows in view through React Aria's Virtualizer, so a namespace tree with 1,000+ pods scrolls smoothly; it shows every row (no pages), with one row height per density, and pinned columns do not stick.
- `ForecastChart`: `trend` (`{ slope, from?, spread?, reachesIn?, basis? }`) draws a trend computed elsewhere instead of fitting every value, and the backend's days left (`reachesIn`, `null` = never) decides the point and the verdict. `verdict` gets a third argument `{ slope, reachesIn }`. `forecastFromTrend()` is exported.
- `StatsRow`: item `tone` (`success` / `warning` / `danger` / `accent`) colours the value and puts a dot before the label; `toneLabel` (default "OK", "Warning", "Problem", "Note") is read with the label.
- `FilterBar`: `segments` takes an array of groups, each with its own value and an optional visible `label` (Status · Probe type). `FilterSegments` is exported.
- `ChatThread`: `busy` locks the composer and marks the thread busy; with `onStop` the send button becomes Stop. `composerDisabled` and `lockedPlaceholder` lock it for other reasons. `CommentBox` has `onStop`, `stopLabel`, `stopIcon`.
- `ChatMessage.time` and `ThreadMessage.time` are optional (saved turns without a time).
- `SideNav` items: `target` (`_blank` adds rel "noopener noreferrer", an icon and "opens in a new tab"; the router never catches it), `rel`, and `reloadDocument` for a full page load on a same-origin page the app does not route.
- Words in English and Vietnamese for all of the above.

### Changed
- `ChatThread`'s Send label and composer hint now go through `useKitI18n` (they were fixed in English).

## 0.1.5 · 2026-12-12

Gaps found by using the kit in a real monitoring project. Everything is opt-in and backwards compatible: code written for 0.1.4 renders the same.

### Added
- `AlertGroup`: `state: 'pending'` (the condition holds, the rule's `for` is not reached yet) with its own dot and a "N pending" chip, not counted as firing and never acknowledged; `value` (the value that broke the rule, "97.3 %"); `for` ("5m", "1h30m" or ms) and `activeAt`, so a pending row shows "2 m / 5 m" and "fires in 3 m". Helpers `parseDuration` and `formatSpan`.
- `MetricCard`: `status` (`ok` / `warning` / `critical` / `unknown`) and `statusLabel` take the status decided elsewhere (alert rules, an SLO service); with `status` the card never derives one from `thresholds` and only prints them as limits. `value` may be `null` or `undefined`: "—" and "No data", no trend, no status. `data` may hold `null` gaps. `metricLevel()` is exported.
- `TimeSeriesChart`: thresholds take `op` (`>` default, `>=`, `<`, `<=`) for rules like free disk or Apdex, and `area` to shade the side that breaks the rule (violation band). `breaches` shades the time windows where a visible series broke a warning / critical rule and lists them in words. `breaks()` and `breachWindows()` are exported.
- `ServiceMap`: `highlightPath` lights up the whole route through the hovered, focused or selected node (callers all the way up, callees all the way down, lines in accent) and fades the rest; `path` lights a route you already know (a trace). A live line names the lit route. `reachable()` and `routeThrough()` are exported.
- `BarChart`: `onSelect(category, index, seriesId)` makes bars pressable, `selected` keeps one category bright; keyboard users get one button per category, shown on focus.
- `MarkedMeter` (new): a HeroUI Meter with ticks for limits, targets or a quota, labelled under the bar and described to screen readers. The fill colour stays the one you pass.
- `StatsRow`: `onSelect` / `selectedId` turn the cards into filter buttons (aria-pressed); an item's `href` or `onPress` makes that card a link or a button (one tab stop, the label names it).
- `isComposing(event)` in `composites/_dom`: true while an input method is composing a word.
- Words in English and Vietnamese for all of the above.

### Fixed
- `CommentBox`, `Mentions`, `TagsInput` and `QueryBar` no longer send, submit, pick a suggestion or add a tag on the Enter that confirms a word typed with an input method (Vietnamese Telex / VNI, Japanese, Chinese, Korean), including Safari's keyCode 229.
- `MetricCard` and `ServiceMap` words that were fixed in English ("Healthy", "View …", "… trend", "+N healthy services") now go through `useKitI18n`.

## 0.1.4 · 2026-12-12

UI that most web apps and sites need and the kit did not have yet, found by comparing it with Ant Design, MUI, Mantine, shadcn/ui, Chakra, Tabler and the Tailwind Plus blocks. Everything is opt-in; nothing that existed changed its default behaviour.

### Added
- Editing and content: `RichTextEditor` (Tiptap: headings, marks, lists, quotes, code, links, images, @mentions, Ctrl / ⌘ + Enter) with `RichTextContent` and `isRichTextEmpty`; `MarkdownView` (safe rendering to React elements, GFM tables and task lists, `markdownHeadings()` for a table of contents, `proseClass`); `TagsInput`; `CopyButton` and `CopyField` (masked secrets).
- Files and media: `AvatarUpload` with `ImageCropper` and `cropImage()`; `FilePreview` (images with zoom, PDF, video and audio, Markdown, code, text; ← → between files); `MediaPlayer` (video and audio, keyboard shortcuts, speed, captions, full screen).
- Interaction: `ContextMenu` (right-click, long press, Shift + F10), `TopLoadingBar`, `InfiniteScroll` with `usePaged()`, `Marquee`.
- Data display: `QRCode` (with `qrToDataUrl`), `Watermark`, `JsonViewer`, `DiffViewer` (with `diffLines`), `GanttChart` (drag and keyboard editing, dependencies, day / week / month).
- Charts: `ScatterChart` (bubbles, reference lines), `RadarChart`, `TreemapChart` (drill-down), `FunnelChart`, `CalendarHeatmap`.
- Admin blocks: `ApiKeys`, `WebhookList`, `AuditLog`, `RolePermissions`, `NotificationPreferences`, `NotificationCenter`.
- Commerce blocks: `ProductCard` / `ProductGrid`, `ProductFilters` / `ActiveFilters` (with `filterProducts`), `ProductDetail` / `ProductGallery` / `ProductReviews`.
- Content blocks: `BlogList` / `BlogCard`, `Article`, `DocsLayout` / `HelpCenter`.
- Marketing sections: `StatsSection`, `TeamSection`, `NewsletterSignup`, `ContactSection`.
- `Dropzone`: queued and canceled states, thumbnails, Retry, Cancel, `maxFiles`, `compact`; `useUploads()` runs the queue and `xhrUpload()` sends files with real progress.
- `DataTable`, all opt-in: `resizable` and pinned columns (`pin`, `width`), a View menu (`columnMenu`: show / hide columns, row height), edit in place (column `edit`, `EditableCell`, F2 or Enter), `exportCsv` (`toCsv`, `csvCell`, `downloadText`), child rows (`getSubRows`).
- `SettingsSection`: `stacked` puts the heading above wide content.
- Demo app: Settings uses AvatarUpload, NotificationPreferences, a QR code for two-step setup, sign-in domains (TagsInput), RolePermissions, ApiKeys and WebhookList (tab “API and webhooks”) and a new Audit log tab with Load more; Users has a pinned, resizable, exportable table with roles edited in place; Files previews files, uploads with a queue and has a right-click menu; Tasks has a Timeline view (`/tasks?view=timeline`); Analytics has a funnel and a scatter chart, CRM a radar chart, Finance a treemap; Profile shows contributions; invoices carry a PAID / DUE watermark and a payment QR code; Inbox composes rich text with @mentions; Changelog has upgrade notes with a config diff; the header bell opens a NotificationCenter; page loads show a TopLoadingBar.
- Website: Landing has a logo marquee, numbers, posts from the blog and a newsletter; About has a contact section; Cart suggests store products; new pages Store (`/shop`, `/shop/:id`), Blog (`/blog`, `/blog/:slug`) and Help center (`/help`, `/help/:slug`), linked from the footer (no new menu items).
- Words in English and Vietnamese for all of the above.
- Dependencies: `@tiptap/*` (RichTextEditor) and `qrcode` (QRCode).

### Changed
- `useKitI18n`: `date`, `time` and `number` keep their Intl formatters instead of building one per call (same output, much faster in long lists and grids).
- Tests: `findBy*` waits up to 25 s and tests up to 40 s, because the first lazy page of a file can take longer than 10 s under a full parallel run.
- e2e: the Ctrl + K tests wait for the page heading before pressing the shortcut.

### Fixed
- Tabs without a panel in the TaskList demo, BlogList and NotificationCenter (each tab's `aria-controls` now points at a panel).

## 0.1.3 · 2026-12-12

The task features a planner app (Mindoist) still kept in its own code, moved into the kit so every project gets them.

### Added
- `TaskRow`: bulk selection (`onBulkSelect`, `bulkSelected`, `bulkMode`: a Select checkbox on hover and focus; while picking, the start checkbox selects and a row click picks, Shift for a range, Ctrl / ⌘ to add), delete and restore (`onDelete` with an Undo toast, `onRestore`, `deleted` rows in a trash show Restore), drag a row onto another to make it a subtask (`onMakeSubtask`, `depth`), a live countdown to `task.dueAt` (`countdown`: "1 h 20 min left", "2 d overdue", coloured by urgency, every 30 s) and a task `color` bar. `useDueCountdown`, `dueCountdown` and `undoToast` are exported.
- `TaskList`: subtasks under their parent (`parentId`), `selectable` with a bulk bar (Complete, Delete, Select all, Clear, your own `bulkActions`), controlled `bulkSelectedIds`, `onDelete` / `onRestore` with undo by toast or Ctrl / ⌘ + Z, `deleted` for a trash view, `onMakeSubtask` (drag onto a row, or onto the "top level" strip), `countdown`, and `shortcuts`: J / K or arrows, Shift to extend, X or Space to pick, Ctrl + A, Enter / O to open, E to complete, Delete, Alt + → / ← to nest and un-nest, Ctrl + Z, Esc, ? for the list (`TaskShortcuts`, also its own export). Rows are one tab stop with roving focus.
- `TaskProperties`: `colors` (swatches), `withTime` (due time), `repeats` (daily, weekdays, weekly, every 2 weeks, monthly, yearly or custom: every n days / weeks / months / years on chosen weekdays, counted from the due date or from completion, with the next date shown), `planned` (blocks of time on given days) and `reminders` (minutes before the due time, or a custom date and time). `toRRule`, `fromRRule`, `nextOccurrence` and `presetOf` convert and compute repeats.
- Tasks page: List view uses all of it (pick tasks and Mark urgent, delete and undo, Alt + → to nest, countdowns, ? for shortcuts); a new Trash view restores deleted tasks (`/tasks?view=trash`); the open task's panel edits colour, repeat, due time, planned time and reminders.
- Words in English and Vietnamese for all of the above.

## 0.1.2 · 2026-12-12

Gaps found while adopting the kit in a planner app: a time grid, an editable month calendar, and task pieces.

### Added
- `TimeGrid` (composite): hours down, days across, for day, 3-day, 5-day and week views. Drag an event to move it (also to another day), drag its bottom edge to resize it, drag across empty time to create one (double-click or double-tap too), drop tasks on a time; overlapping events sit side by side, all-day events get their own row, a current-time line marks now. Every drag has a key: arrows move a focused event, Shift + ↑/↓ changes its end, a focused day column picks a slot with the arrows and creates it with Enter; changes are announced. Calendar › Week / 5 days / 3 days / Day (`/calendar?view=week|work|3day|day`); a picked slot opens the New event form filled in.
- `EventCalendar` editing, all opt-in: `onCreate` (double-click a day, its "+" button, or Enter on the day number when there is no `onDayPress`), `onEventMove` (drag an event to another day, or Alt + arrows), `onDropItem` (a task dropped on a day). The "+N more" list keeps these. Used on Calendar › Month.
- Blocks `TaskRow` (one task: checkbox and a separate "Open" title, project, subtasks, length, tags, priority, due, assignee, `selected`, `draggable` onto a calendar), `TaskProperties` (status, priority, assignee, due date, project, labels and estimate edited in place; rows only for the options given) and `PlannerPanel` (tasks still to plan, grouped and searchable, dragged onto a calendar or placed with a Schedule button).
- Calendar page: a Plan panel (PlannerPanel) beside the month and time views lists open tasks; drop one on a day or a time, or press Schedule to put it in the next free slot today. Tasks › List: opening a task shows TaskProperties beside the list, kept in the URL (`/tasks?view=list&task=T-141`).
- `setKitDrag` / `readKitDrag` (`src/composites/_dom/drag.ts`): one way to drag items between kit components, so any list can feed the calendars.
- ui-kit skill: a "Calendars, tasks and planning" section and recipes for time blocking, planning tasks onto a calendar and editing a task beside its list.

### Changed
- `TaskList` renders `TaskRow` and takes `onOpen`, `selectedId`, `draggable` and `undoable`; `TaskListItem` gains `project`, `subtasks` and `duration`. With `onOpen`, the list works like Todoist, Linear and Asana: only the checkbox ticks (Space), clicking the row or its title opens the task (Enter on the title), and `undoable` shows a 6-second toast with Undo after a tick. Without `onOpen` the whole label still ticks, as in a checklist. The checkbox target is 24 × 24 px (WCAG 2.5.8).
- `NewEventModal` (demo app) takes `defaultStart`, `defaultEnd` and `defaultAllDay`; calendar events have end times and a "Planned task" kind.

## 0.1.1 · 2026-12-10

First published version: `npx shadcn@latest add Phieu-Tran/observability-ui-kit/<slug>#v0.1.1` pins it.

### Added
- i18n: `KitI18nProvider` and `useKitI18n()` (`src/composites/_i18n`, registry item `i18n`). Every word a kit component shows or speaks (labels, empty states, screen-reader announcements, status names) comes from a dictionary, English by default with Vietnamese included; `messages` overrides any of them or adds a language. Dates, numbers and relative times follow the locale instead of a fixed `en-US` / `en-GB` (times stay on a 24-hour clock); the first day of the week follows the locale in DateRangeFilter and EventCalendar; PhoneInput names countries in the page's language. The kit pages have an EN / VI switch in the preview bar.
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
- Pages load as separate chunks (`React.lazy` per route), and so does the `/kit` catalog that loads every demo: the main bundle shrinks from 3.3 MB to 454 kB.
- `src/showcase/quality.json` no longer changes on every e2e run: no timestamps, stable ids, sorted keys; theme contrast is stored as yes / no instead of a node count that moves with timing, and failed external image loads (a property of the network) are logged instead of stored.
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
- CommandPalette, and the `/kit` search box, work from the search field: ↑/↓ move through results while typing and Enter opens one (HeroUI `Autocomplete.Filter`).
- DataTable in server mode: "select all" picks the rows of the current page and keeps ids chosen on other pages (before, the selection followed whichever page was shown).
- LogViewer keeps at most one measured height per line still in the log, so a long live tail with wrapping on no longer grows memory.
- ChartCard and CookieBanner pass DOM props (`id`, `style`, `aria-*`, `data-*`, `ref`) to their root like every other component.
- CommandPalette search: "da nang" finds "Đà Nẵng" (đ is mapped, any accent folded), and letters of every script are kept ("東京", "Москва") instead of being dropped.
- TraceWaterfall drew nothing for spans whose parent is missing from the trace; they are now roots marked "parent missing", and parent cycles cannot hide spans.
- StatsRow highlight card used a hard-coded white; it uses the accent foreground token.
- Invoice lines fit a phone: quantity and unit price move under the item below sm, so the amount stays in view.
- Composer placeholders no longer clip on phones: `CommentBox` takes a `hint` for keyboard help (Chat, Incident detail).
- HeroUI doc examples are patched on `docs:sync` (`scripts/heroui-doc-patches.mjs`): avatar images get `alt=""`, InputOTP examples get a name, ScrollShadow examples become focusable. Clears the findings on the Badge, Table, Tag group, Input OTP and Scroll shadow pages. Left upstream (inside HeroUI components): Pagination ellipsis buttons, empty ListBox sections, one Input group example.
- ChatThread's message history is a focusable, named region, so it can be scrolled from the keyboard.
- 375 px review of every page: AlertItem actions wrap under the text; FilterBar and SearchResults segments scroll from the start instead of being cut on the left; PageHeader actions no longer widen the page; SettingsSection grid no longer overflows; UptimeBar fits 90 days on a phone; TaskList meta wraps under the title; Steps shows only the current title on phones; TraceWaterfall drops the middle axis ticks on phones; Carousel keeps arrows in the controls row when a multi-slide carousel collapses to one slide; SocialSignIn buttons fill their cells; Settings tabs go horizontal on phones; Hosts table and zone switch scroll inside their cards.

## Before the first release · 2026-12-09 – 12-10

Built in working steps that were numbered 0.1.0 to 0.4.0 locally and never published; 0.1.1 is the first published version.

### Added
- HeroUI v3 foundation (Vite, React 19, Tailwind v4) and a showcase of all 73 primitives with 699 official examples (`npm run docs:sync`).
- Acme Console demo app using every composite in real features; component library under `/kit`.
- Composites: 26 priority-1 (Stack, AppShell, Statistic, Steps, Timeline, Dropzone, charts, CodeBlock, DateRangeFilter…) and 22 priority-2 (TimePicker, Cascader, TreeSelect, Transfer, Mentions, Image + Lightbox, Carousel, Masonry, Splitter, ScrollSpy, Tour, ChatMessage, EventCalendar, SortableList, FileIcon, Shape, Signal, SwitchIcon, TextShimmer, Ribbon, UptimeBar, MockupBrowser / Affix), each with a showcase page, unit tests and strict axe e2e.
- Observability pack (`src/domains/observability`): TimeRangePicker, MetricCard, TimeSeriesChart, LatencyHeatmap, LogViewer, QueryBar, TraceWaterfall, SpanDetail, ServiceHealthList, AlertList / AlertRuleForm, IncidentTimeline, plus Incidents pages.
- Dashboards (Analytics, CRM, Finance) and a public site (Landing, Pricing, FAQ, Checkout, Onboarding with `SiteLayout`).

### Changed
- Charts moved from hand-made SVG to Recharts, styled like HeroUI Pro (LineChart gains `stacked` and dashed series; new RadialGauge).
- Design pass: Inter and JetBrains Mono, softer dashboard, HeroUI v3 controls everywhere; `/kit` templates link to the app pages that implement them.

### Fixed
- Steps connector no longer runs through titles; Tree and Alerts checkboxes render their input (`Checkbox.Content`, HeroUI 3.2); header buttons meet WCAG 2.5.3.

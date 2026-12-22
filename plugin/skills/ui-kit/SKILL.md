---
name: ui-kit
description: "How to use, adopt and extend this repo's HeroUI v3 UI kit (Acme Console demo). Use when building a screen or feature with the kit, choosing which component/block/page to use (and which not to), copying kit pieces into another project, or adding/updating a kit component. Keywords: ui kit, composite, domain pack, observability components, monitoring, exporters, hosts, alerts, which component, should I use, adopt kit, add component, update kit."
---

> **Installed as a plugin.** You are probably not inside the kit repo. The kit's source, demo app and the paths named
> below (`src/app/pages/...`, `src/composites/...`) live in [Phieu-Tran/observability-ui-kit](https://github.com/Phieu-Tran/observability-ui-kit); read an example there with
> `gh api repos/Phieu-Tran/observability-ui-kit/contents/<path> -H "Accept: application/vnd.github.raw"` before copying it.
>
> **Add pieces to this project** with the shadcn CLI, straight from GitHub (no build, no server):
> `npx shadcn@latest add Phieu-Tran/observability-ui-kit/<name>`, e.g. `Phieu-Tran/observability-ui-kit/data-table`. Dependencies (other kit pieces, npm packages, the
> chart tokens) come along. Files land in `src/ui/` keeping the kit's folders, so their relative imports work. The project
> needs React 19, Tailwind v4, `@heroui/react` + `@heroui/styles` and a `components.json`; then import `src/ui/kit.css` after
> `@heroui/styles` in the global CSS. The `/observability-ui-kit:kit-add` command does all of this. Item names = the slugs in
> references/components.md and blocks.md.

# Observability UI Kit: use, adopt, extend

A general-purpose UI kit built **only** from HeroUI v3 with its default theme. Observability is one domain pack, not the point of the kit. The Acme Console demo app (`src/app`) uses every piece inside a real feature, so every component has a working example to copy.

## The four layers (import only downwards)

| Layer | Where | What it is | Pick it when |
|---|---|---|---|
| 1 Primitives | `@heroui/react` (docs: `node_modules/@heroui/react/docs/components/*.md`) | Button, Select, Table, Modal… 73 components | HeroUI already has it. **Always check here first.** |
| 2 Components | `src/composites/<slug>`, `src/domains/<domain>/<slug>` | What HeroUI lacks: charts, pickers, timelines, log viewer… | Layer 1 has nothing that fits. |
| 3 Blocks | `src/blocks/<slug>` ([references/blocks.md](references/blocks.md)) | Page sections: app frame, page header, KPI row, chart card, data table with filters, task list, board… | A page needs a whole section, not one control. |
| 4 Templates | `src/app/pages/**` (routes in `src/App.tsx`) | Whole pages | Starting a new screen: copy the closest page. |

## How to decide (do this in order)

1. **Name the job, not the widget.** "Let ops see which service is worst", not "I need a list".
2. Look it up in [references/recipes.md](references/recipes.md): job → page to copy → blocks and components it uses.
3. For each block or component, read its entry in [references/blocks.md](references/blocks.md) or [references/components.md](references/components.md): **Use when / Don't use when / Instead**. If "Don't use when" matches your case, follow "Instead".
4. Build a page top-down: a frame block (SidebarLayout or Navbar + Footer), then section blocks (PageHeader, StatsRow, ChartCard, DataTable…), then components and primitives inside them. Prefer, in this order: an existing block → a HeroUI primitive → a kit component → composing two → something new (see [references/extend.md](references/extend.md)). Do not build new when a prop on an existing piece would do.
5. Copy the working usage from the page listed under **Used in the app**, not from memory.

### Building another project with the kit

The kit is copy-in source, in `src/ui/` of the project that uses it. Two ways in:
- **shadcn CLI from GitHub** (any project): `npx shadcn@latest add Phieu-Tran/observability-ui-kit/<slug>`; needs a hand-made `components.json` (never `shadcn init`) and `@import "./ui/kit.css";` after `@heroui/styles`. The `observability-ui-kit` Claude Code plugin's `/observability-ui-kit:kit-add <slugs>` does it all.
- **kit:add from a kit checkout**: `npm run kit:add -- <slug...> --to <project>` copies the pieces plus every kit folder they need, writes `kit.css` and `KIT.md` (source commit), and prints the `npm i` line.

Details: [references/adopt.md](references/adopt.md).

### Should I use the kit at all?

Yes when: the product is React 19 + Tailwind v4, you accept HeroUI's default look, and you want accessible, tested pieces.
No (or only take the ideas) when: the product uses another design system, needs a custom brand theme deeper than HeroUI tokens, or is not React. Charts additionally need Recharts; drop the chart components if you cannot take that dependency.

## Rules that keep it consistent

- HeroUI v3 only: no Provider, compound parts (`Card.Header`), React Aria props (`onPress`, `isDisabled`, `isSelected`).
- Colours from tokens only (`bg-surface`, `text-muted`, `border-separator`, `text-success`, `var(--chart-1..8)`); never hex in components. Do not change the default theme. Visual rules: `DESIGN.md`.
- Charts: Recharts styled through `src/composites/_chart/recharts.tsx`; categorical colours are palette slots, fixed per entity.
- Three colour jobs, never mixed (decide which one before you pick a colour):
  1. **Categorical** (`var(--chart-1..8)`, `seriesColor(slot)`): tells *who* — service, team, host, region, channel. Many colours, each entity keeps its slot everywhere (`slot` prop), so checkout is the same colour on every chart. Order: blue, orange, teal, purple, pink, green, amber, red; neighbours differ in hue family. Never use status tokens for identity.
  2. **Status** (option C): tells *how it is* — normal states in the accent (calm tint when it fills large areas, e.g. timeline bars), warning / danger only for problems, maintenance, done and no data grey. Never use chart slots for status.
  3. **Sequential** (one hue, accent mixed with the surface): tells *how much* — heatmaps, density. Comparisons (selection vs baseline) use accent vs grey, not two status colours.
- Status is never colour alone: a word or icon goes with it. On monitoring pages the normal state (Running, Ready, OK) uses the accent, problems use danger / warning, and done, maintenance or no data stay grey (`src/app/palette.ts`).
- A row's details open in the EntityDrawer, with the open object and tab in the URL, rather than on a new page.
- Blocks take data through props and report actions through callbacks; they never fetch, route or read app state, so they copy into another project as is.
- Every component and block passes `id`, `style`, `aria-*`, `data-*` and `ref` to its root (`DomProps` from `src/composites/_dom/dom.ts`): use them instead of wrapping in an extra `<div>`. Files start with `'use client'` so they work in Next.js App Router.
- The kit's words and number/date formats go through `useKitI18n()` (`src/composites/_i18n`): English by default, Vietnamese inside `<KitI18nProvider locale="vi-VN">`, any wording via its `messages`. Never hard-code `'en-US'` or a user-facing word in a kit component; page text in `src/app` is the app's own.
- Every component and block: a `doc.tsx` (showcase), a unit test, and it passes `npm run e2e` (light, dark, axe).

## Monitoring screens (observability pack)

Lessons from building the infrastructure pages; follow them for any monitoring UI made with the kit.

- **Host first, not one page per exporter.** A host runs one, a few or many services. Give each host one page whose tabs are built from the exporters found on it (the `job` of its `up` series: System, then PostgreSQL, Redis, Kafka…, then Checks and Logs), plus one cross-host "by service" view (every Postgres, every Redis). Example: `obs/HostDetail.tsx`, `obs/host/ServiceView.tsx`.
- **Integrate before adding a menu entry.** A new capability goes where the job already happens: a tab, a view toggle, a card, a drawer (forecast on the host's System tab, coverage as a view of Hosts, silences as a tab of Alerts). Add a page only when no existing page owns the job.
- **Show the query.** Every data panel carries a `QueryInspector` with its PromQL (or API request) and where the data comes from.
- **Real metric names, sample data.** Panels are written against real exporter metrics and APIs (node, windows, postgres, redis, mongodb, kafka, elasticsearch, Graylog, blackbox, domain_exporter, Alertmanager v2) with deterministic samples in `src/app/data/exporters.ts` and `alertmanager.ts`. The kit ships sample data; it is not tuned to one installation.
- **Say it in words.** Capacity as "full in about 40 days" (`forecast()`), alert groups as "2 of 3 active", certificates as "expires in 5 days"; the chart is the detail, not the answer.
- **Alerts:** group by shared labels (`AlertGroup`), Ack is a short silence in the user's name, silenced and inhibited alerts stay visible with the reason, and a missing Watchdog alert is shown as a problem. Pending alerts (`state: 'pending'` with the rule's `for`) are listed apart from firing ones; show the `value` that broke the rule.
- **Status comes from outside** (0.1.5): when alert rules or an SLO service already decided a status, pass it (`MetricCard status`, `MarkedMeter color`) instead of letting a component derive one from thresholds; a missing value is `null` ("No data"), never 0. Chart rules can be "<" (free disk, Apdex): `TimeSeriesChart` thresholds `op`, `area`, `breaches`.
- **Trust the backend's numbers** (0.1.6): when the backend already computed a rate and days left, pass them (`ForecastChart trend`) so the chart and the words agree with it; colour a count by what it means (`StatsRow` item `tone`: down > 0 is danger). Big trees: `DataTable` `expandedKeys` + `expandToMatches()` open every branch holding a search match, `virtualized` keeps 1,000+ rows smooth. Several filter groups on one line: `FilterBar segments` as an array. Assistant chats: `ChatThread busy` / `onStop`, `time` optional. Links the client router must not catch: `SideNav` item `target` / `reloadDocument`.
- **Typing in Vietnamese** (or any input method): kit text inputs ignore the Enter that confirms a composed word. In your own `onKeyDown` handlers, return early on `isComposing(e)` from `composites/_dom/dom`.
- **Investigate by selecting:** drag a window on a chart, then rank what is different in it (`MetricCorrelations` for metrics, `CompareSelection` for event attributes).

## Calendars, tasks and planning

- **Which calendar**: EventCalendar (month) when the day matters; TimeGrid (`days` 1, 3, 5 or 7) when the time of day matters. They share the `CalendarEvent` shape, so one list of events feeds both and a view switch (ToggleButtonGroup) flips between them, as on `/calendar`.
- **Editing is opt-in by callback**: EventCalendar `onCreate` / `onEventMove` / `onDropItem`, TimeGrid `onEventChange` / `onCreate` / `onDropItem`. The parent owns the events and applies the change; open NewEventModal-style forms prefilled from the picked slot rather than creating untitled events.
- **Drag between components** goes through `setKitDrag` / `readKitDrag` (`src/composites/_dom/drag.ts`): TaskRow `draggable` and PlannerPanel items are sources, both calendars are targets, `duration` sets the event length. HTML5 drag does not work on touch or keyboard, so every source also needs a button path (PlannerPanel's Schedule; the app picks the next free slot).
- **Tasks**: TaskList for a list (it renders TaskRow), TaskRow alone in your own layouts, TaskProperties for the open task beside the list (URL keeps `task=<id>`), KanbanBoard when the stage matters most.
- **Task list power features are props, not app code** (0.1.3): bulk selection with an action bar (`selectable`, `bulkActions`), delete with undo and a trash (`onDelete`, `onRestore`, `deleted`), subtasks (`parentId`; drag to nest with `onMakeSubtask`, Alt + arrows from the keyboard), live countdowns (`dueAt` + `countdown`) and keyboard shortcuts (`shortcuts`, `TaskShortcuts` lists them). On TaskProperties: `colors`, `withTime`, `repeats` (TaskRepeat, `toRRule` / `fromRRule` / `nextOccurrence`), `planned` (time blocks) and `reminders`. Undo handlers run later (toast, Ctrl + Z): read app state through a ref or functional updates, not the closure of the render that deleted.

## Everyday web UI (0.1.4)

- **Text people write or read**: RichTextEditor for formatted input (HTML out; show it again with RichTextContent), MarkdownView for Markdown from people or the server (safe: never sets HTML), TagsInput for free lists (emails, domains, labels), CopyField for keys and links.
- **Files**: Dropzone + `useUploads(upload)` for any upload (queue, progress, cancel, retry; `xhrUpload(url)` for real requests); AvatarUpload for profile pictures (crops before saving); FilePreview to open what was uploaded; MediaPlayer for audio and video.
- **Tables**: grow DataTable with props before building a new table: `resizable`, `pin` + `width`, `columnMenu`, `exportCsv`, column `edit`, `getSubRows`. A spreadsheet with formulas is out of scope.
- **Admin pages**: ApiKeys, WebhookList, AuditLog, RolePermissions, NotificationPreferences, and NotificationCenter in a bell Popover. Put wide ones in `SettingsSection stacked`.
- **Charts**: FunnelChart for steps, ScatterChart for two measures, RadarChart for profiles, TreemapChart for parts with levels, CalendarHeatmap for counts per day, GanttChart for dated plans.
- **Website and shop**: marketing sections (Stats, Team, Newsletter, Contact), Marquee for logo walls, BlogList + Article for a blog, HelpCenter + DocsLayout for help and docs, ProductGrid + ProductFilters + ProductDetail for a store. Demo pages: `/shop`, `/blog`, `/help`, linked from the footer.

## Pro-style pieces (0.1.10)

- **Many rows picked**: DataTable `bulkBar="floating"` (or ActionBar alone) keeps bulk actions at the bottom of the screen while the table scrolls.
- **Settings lists**: CellGroup with CellSwitch / CellSelect / CellSlider for short option lists; ItemCard / ItemCardGroup for devices, sessions, integrations. Keep SettingRow for long forms.
- **Choices that need explaining**: RadioCardGroup / CheckboxCardGroup (icon + title + one line); plain RadioGroup when the label says it all.
- **Small numbers and choices in text**: NumberStepper for counts (seats, quantity), InlineSelect for a choice inside a sentence ("Send a digest every Monday by email").
- **Peek without opening**: HoverCard on a name (user, host) shows a summary on hover or focus; the click still opens the record.
- **Emoji**: EmojiPicker in composers, ReactionButton / ReactionBar on messages (ChatThread `emoji`).
- **Numbers that change**: NumberValue (`animate="roll"` or `"count"`, `null` = No data); Statistic `animate` uses it.
- **Panels**: Widget is the one frame for a panel (title, legend, actions, loading / empty / error + Retry); KpiGroup puts several KPIs in one frame (`columns` to fix the grid).
- **Where in the world**: GeoMap for probe locations, regions, data centres (markers with status, arcs between them); not for choropleths.

## Audit and access (0.1.11)

- **Who did what**: AuditLog for a short list on a record or in a drawer; the `/audit` page (QueryBar + DataTable + EntityDrawer) when people investigate.
- **Watch a terminal or SQL session**: SessionReplay, only with a real recording; log lines alone get a table.
- **What is most frequent**: TopList beside a table, with `countBy` or counts from the store; press a value to filter.

## References (load only what you need)

- [references/blocks.md](references/blocks.md): every block, generated from the code: use / don't use / instead / which components it needs / where used.
- [references/components.md](references/components.md): every kit component, generated from the code: use / don't use / instead / deps / which blocks use it / where used. Regenerate both with `npm run usage:build`.
- [references/recipes.md](references/recipes.md): features and pages → which pieces to use.
- [references/adopt.md](references/adopt.md): bringing kit pieces into another project with `kit:add` (dependencies, CSS, staying up to date).
- [references/extend.md](references/extend.md): adding or changing a component, keeping docs and tests in sync, when NOT to add one.
- [references/upgrade.md](references/upgrade.md): upgrading HeroUI and other packages, improving a component, replacing a technology (charts, icons). The Technology map in components.md shows what each package touches.
- `CHANGELOG.md` (repo root): what changed in the kit, per version.

## Commands

`npm run dev` (app at `/`, component library at `/kit`) · `npm test` · `npm run e2e` · `npm run build` · `npm run kit:build` (usage reference + `registry.json` + plugin skill) · `npm run kit:add -- --list`

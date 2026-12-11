# Observability UI Kit — Acme Console demo

A UI kit built only from [HeroUI v3](https://heroui.com) (default theme), presented the way Tabler presents itself:
as a complete product. **`/` is "Acme Console"**, a working admin + observability app where every page is a feature
composed from the kit. **`/kit`** is the component reference.

## Using, adopting and updating the kit

To build another project with it (React 19 + Tailwind v4 + HeroUI v3):

- **With Claude Code**, install the plugin once; it brings the `ui-kit` skill (which piece to use, and when not to) and a `/observability-ui-kit:kit-add` command:
  ```
  /plugin install observability-ui-kit --marketplace Phieu-Tran/observability-ui-kit
  ```
  (older Claude Code: `/plugin marketplace add Phieu-Tran/observability-ui-kit`, then `/plugin install observability-ui-kit@observability-ui-kit`)
- **With the shadcn CLI**, straight from GitHub, no build or server: `npx shadcn@latest add Phieu-Tran/observability-ui-kit/data-table`. Each block and component is an item in [`registry.json`](registry.json); other kit pieces, npm packages and the chart tokens come along, into `src/ui/` with the kit's folder layout. Needs a `components.json` (see [adopt.md](.claude/skills/ui-kit/references/adopt.md); do not run `shadcn init`, its theme clashes with HeroUI's), then `@import "./ui/kit.css";` after `@heroui/styles`.
- **From a kit checkout**: `npm run kit:add -- sidebar-layout data-table --to ../my-app` copies the same pieces and tells you what to install (`npm run kit:add -- --list` shows all pieces).

The guide lives outside the app, as a Claude skill and plain Markdown, readable by people and AI tools alike:

- [`.claude/skills/ui-kit/SKILL.md`](.claude/skills/ui-kit/SKILL.md): layers and how to choose
- [components.md](.claude/skills/ui-kit/references/components.md): every component with *use when / don't use when / instead*, dependencies and where the app uses it (generated: `npm run usage:build`)
- [recipes.md](.claude/skills/ui-kit/references/recipes.md) · [adopt.md](.claude/skills/ui-kit/references/adopt.md) · [extend.md](.claude/skills/ui-kit/references/extend.md) · [upgrade.md](.claude/skills/ui-kit/references/upgrade.md) · [CHANGELOG.md](CHANGELOG.md) · [llms.txt](llms.txt)

## The demo app (`src/app`)

| Area | Pages | Built from |
| --- | --- | --- |
| Dashboard | KPIs with sparklines, traffic chart, sources donut, orders table, activity, onboarding checklist | Card, Statistic, Sparkline, LineChart, DonutChart, BarChart, Table, Timeline, Checkbox, ProgressBar |
| Observability | Overview, Metrics, Logs (live tail, histogram, detail drawer), Traces + waterfall, Alerts (triage + rule editor), Hosts, public Status page | TimeRangePicker 15m–14d, Table, TagGroup, Drawer, Modal, Form, NumberField, RadioGroup, Meter, Tooltip |
| Workspace | Inbox, Chat, Tasks (Kanban drag & drop), Calendar, Files | ListBox, ScrollShadow, TextArea, Calendar, Popover, Dropzone |
| Admin | Users (filters, sort, bulk actions, invite modal, drawer), Settings (6 sections), Billing (usage, plans, invoices), Invoice | Table selection, Pagination, Select, Switch, InputOTP, PasswordStrength, PhoneInput, AlertDialog |
| Pages | Profile, Sign in / up, Forgot password, 2FA, 404 / 500 / Maintenance, Changelog + FAQ | Result, Accordion, Form validation |

Layout: AppShell (folding sidebar, drawer on mobile), SideNav, Ctrl+K search, notifications, user menu, light/dark.

Infrastructure pages (Hosts, a host's page, Endpoints) are built on real exporter metrics: node_exporter, windows_exporter,
postgres_exporter, redis_exporter, mongodb_exporter, kafka_exporter, elasticsearch_exporter, Graylog metrics,
blackbox_exporter and domain_exporter. Each panel's code button shows its PromQL. They read mock data until you point
them at a Prometheus:

```bash
PROMETHEUS_TARGET=http://your-prometheus:9090 VITE_PROMETHEUS_URL=/prom npm run dev
```

Queries live in `src/app/data/exporters.ts`. A host's tabs come from its `up` series: the host is `instance` without the
port (relabel `instance` to the host name), the exporter is read from `job` by name (`node-exporter`, `pg_exporter`,
`wmi`… all work; see `techOf`). Graylog search (host Logs tab, Logs page streams) shows the REST request but is not
wired yet.

## The kit (`src/primitives`, `src/composites`, `src/domains`, `src/blocks`, `src/app/pages`)

| Layer | Content |
| --- | --- |
| 1 · Primitives | the 73 HeroUI components, 699 examples from the official docs |
| 2 · Components | 52 components HeroUI lacks (vs Ant Design, Tabler) + a 24-piece observability pack (`src/domains/observability`) |
| 3 · Blocks | 39 page sections (`src/blocks`): app frame, page header, data table, command palette, entity drawer, task row and planner… |
| 4 · Templates | 59 pages in the demo app (`src/app/pages`) |

Every component and block passes `id`, `style`, `aria-*`, `data-*` and `ref` to its root element, and starts with
`'use client'` for Next.js App Router (the shadcn CLI removes it in projects with `rsc: false`).

The kit's own words (pagination, "Showing 1–10 of 42", Back / Next, date presets…) come in English and Vietnamese.
Wrap the app in `<KitI18nProvider locale="vi-VN">` (`src/composites/_i18n`) to switch them, or pass `messages` for
your own wording or another language. Dates and numbers follow the locale (the browser's when there is no provider).
The kit pages have an EN / VI switch in the preview bar.

```bash
npm install
npm run dev        # app: http://localhost:5173   kit: http://localhost:5173/kit
npm test           # Vitest
npm run e2e        # Playwright (installed Chrome): every page in light + dark with axe, plus interaction tests
npm run kit:build  # regenerate the usage reference, registry.json and the plugin skill (npm test checks them)
npm run build
npm run docs:sync  # regenerate examples from node_modules/@heroui/react/docs after an upgrade
```

Rules for AI agents: [CLAUDE.md](./CLAUDE.md) · Theme: [DESIGN.md](./DESIGN.md)

## License

[MIT](LICENSE) © 2026 Phieu-Tran. Built on [HeroUI](https://heroui.com) (MIT); this is not an official HeroUI project.

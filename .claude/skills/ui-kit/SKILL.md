---
name: ui-kit
description: "How to use, adopt and extend this repo's HeroUI v3 UI kit (Acme Console demo). Use when building a screen or feature with the kit, choosing which component/block/page to use (and which not to), copying kit pieces into another project, or adding/updating a kit component. Keywords: ui kit, composite, domain pack, observability components, which component, should I use, adopt kit, add component, update kit."
---

# HeroUI UI Kit: use, adopt, extend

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

The kit is copy-in source. From the kit repo, `npm run kit:add -- <slug...> --to <project>` copies the blocks and components you name plus every kit folder they need into `<project>/src/ui/`, writes `kit.css` (chart palette) and `KIT.md` (source commit), and prints the `npm i` line. Details and the manual route: [references/adopt.md](references/adopt.md).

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
- Every component and block: a `doc.tsx` (showcase), a unit test, and it passes `npm run e2e` (light, dark, axe).

## References (load only what you need)

- [references/blocks.md](references/blocks.md): every block, generated from the code: use / don't use / instead / which components it needs / where used.
- [references/components.md](references/components.md): every kit component, generated from the code: use / don't use / instead / deps / which blocks use it / where used. Regenerate both with `npm run usage:build`.
- [references/recipes.md](references/recipes.md): features and pages → which pieces to use.
- [references/adopt.md](references/adopt.md): bringing kit pieces into another project with `kit:add` (dependencies, CSS, staying up to date).
- [references/extend.md](references/extend.md): adding or changing a component, keeping docs and tests in sync, when NOT to add one.
- [references/upgrade.md](references/upgrade.md): upgrading HeroUI and other packages, improving a component, replacing a technology (charts, icons). The Technology map in components.md shows what each package touches.
- `CHANGELOG.md` (repo root): what changed in the kit, per version.

## Commands

`npm run dev` (app at `/`, component library at `/kit`) · `npm test` · `npm run e2e` · `npm run build` · `npm run usage:build` / `usage:check` · `npm run kit:add -- --list`

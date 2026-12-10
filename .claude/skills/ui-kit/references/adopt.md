# Bringing the kit into another project

The kit is **copy-in source**, like shadcn/ui: there is no npm package. You own the copied files and change them freely. That keeps you off version lock-in, at the cost of pulling fixes by hand (see "Staying up to date").

## 1. Check the fit first

The target project needs React 19, Tailwind CSS v4 and HeroUI v3 (`@heroui/react` + `@heroui/styles`). If it is on HeroUI v2, Tailwind v3 or another design system, take the ideas, not the files.

## 2. Install what the pieces need

Always: `npm i @heroui/react @heroui/styles @gravity-ui/icons tailwind-variants`
Only if you take them:
- charts (LineChart, BarChart, DonutChart, Sparkline, RadialGauge, TimeSeriesChart): `recharts`
- dates and times (DateRangeFilter, TimePicker, EventCalendar): `@internationalized/date`

Each entry in `components.md` lists its **Needs**: npm packages and other kit folders.

## 3. CSS once

In the app's global CSS, after `@import "tailwindcss"; @import "@heroui/styles";`, copy from `src/styles/globals.css`:
- the `--chart-1..8` palette (light and dark blocks): required by every chart and by Shape / FileIcon slots;
- the `text-shimmer` and `chart-*` keyframes with their reduced-motion block, if you use TextShimmer;
- the font setup is optional (the kit looks fine with any sans font).

## 4. Copy the folders

Copy `src/composites/<slug>/component.tsx` (the `doc.tsx` is optional, it is the showcase page) plus every kit folder listed under **Needs**, keeping the same relative layout:
- `src/composites/_chart/` for any chart,
- `src/composites/_field/` for Cascader and TreeSelect,
- `src/composites/tree/` for TreeSelect, `chart-legend/` for line and bar charts, and so on.

Domain packs (`src/domains/observability/*`) and blocks (`src/blocks/*`) import from `src/composites`, so keep the trees side by side, e.g. `ui/composites/…`, `ui/domains/…`, `ui/blocks/…`. Blocks name the components they need under **Needs** in blocks.md; a block never imports app code, so it works as soon as those folders are there.

Fastest route for a new app: copy `src/blocks/sidebar-layout` (+ app-shell, side-nav), `command-palette`, `header-menus` and `page-header`, then fill them the way `src/app/layout/AppLayout.tsx` does.

## 5. Use it

Import from where you placed it. Then copy the usage from the demo page listed under **Used in the app**: it shows real props, state and empty states. Check light and dark, the keyboard path, and a phone width.

## Staying up to date

- Note in the target repo which kit commit you copied from (e.g. a comment in the folder's README).
- To update, diff that kit folder between your commit and the new one (`git diff <old>..<new> -- src/composites/<slug>`) and apply what you want.
- Bug fixes are listed in the kit's git log; read the messages of commits touching the folders you copied.

# Bringing the kit into another project

The kit is **copy-in source**, like shadcn/ui: there is no npm package. You own the copied files and change them freely. That keeps you off version lock-in, at the cost of pulling fixes on purpose (see "Staying up to date").

## 1. Check the fit first

The target project needs React 19, Tailwind CSS v4 and HeroUI v3 (`@heroui/react` + `@heroui/styles`). If it is on HeroUI v2, Tailwind v3 or another design system, take the ideas, not the files.

## 2. Pick the pieces

Decide from the job, not the widget: references/recipes.md (feature → page → blocks), then blocks.md and components.md for "use when / don't use when". Start with the frame (SidebarLayout + CommandPalette + header menus + PageHeader for an app, Navbar + Footer for a site), then the sections.

## 3. Copy them with kit:add

Run this **in the kit repo** (it resolves every kit folder the pieces need, transitively):

```bash
npm run kit:add -- --list                                   # everything that can be added
npm run kit:add -- sidebar-layout command-palette header-menus page-header data-table --to ../my-app
npm run kit:add -- stats-row --to ../my-app --dry-run       # show the plan only
```

It copies into `<project>/src/ui/` (change with `--base`), keeping the kit layout: `src/ui/blocks/…`, `src/ui/composites/…`, `src/ui/domains/…`. Demos (`doc.tsx`) and tests stay in the kit. Existing files are kept unless you pass `--force`. It also writes:
- `src/ui/kit.css`: the `--chart-1..8` palette (light and dark) and the kit animations;
- `src/ui/KIT.md`: which folders came from which kit commit, for later updates.

Then follow what it prints:
1. `npm i …` for the packages the copied files import (only the missing ones are listed).
2. In the global CSS, after `@import "tailwindcss";` and `@import "@heroui/styles";`, add `@import "./ui/kit.css";` (path relative to that CSS file).
3. Import from `src/ui/<folder>/component` (or through your `@/` alias).

Checked on a fresh Vite + React project: the copied files compile with `strict` TypeScript and render with no console errors.

## 4. Use it

Copy the usage from the demo page listed under **Used in the app**: it shows real props, state and empty states. For an app frame, `src/app/layout/AppLayout.tsx` shows how SidebarLayout, CommandPalette and the header menus are filled with an app's nav, search index and account actions. Check light and dark, the keyboard path, and a phone width.

## By hand (no Node in the kit checkout)

Copy `src/<folder>/component.tsx` (and any other non-demo `.ts`/`.tsx` in the folder) plus every kit folder listed under **Needs**, keeping the same relative layout (`blocks/`, `composites/`, `domains/` side by side; `composites/_chart` for charts, `_field` for Cascader and TreeSelect). Copy the palette and keyframes from `src/styles/globals.css` (from "Categorical chart palette" to the end).

## Staying up to date

- `src/ui/KIT.md` in the target records the kit commit the files came from.
- To update, diff the kit folders between that commit and a newer one (`git diff <old>..<new> -- src/blocks/data-table` in the kit), and apply what you want; or re-run `kit:add … --force` for folders you never changed.
- `CHANGELOG.md` in the kit lists changes per version; "Breaking" lines mean props changed.

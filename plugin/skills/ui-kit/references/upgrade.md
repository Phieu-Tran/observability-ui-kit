# Upgrading versions, improving components, replacing technology

The kit's safety net is its tests: 300+ unit tests, e2e on every page in light and dark with axe, and a build. Every upgrade below ends with the same gate, so a green run means the upgrade is done.

**The gate:** `npm run usage:build` → `npm test` → `npm run e2e` → `npm run build`, then look at `/` and `/kit` in light and dark.

## Before any upgrade

1. Read the **Technology map** at the top of `components.md`: it lists which components each package touches (generated from the imports, always current).
2. Read the package's release notes for every version you skip. HeroUI: `node_modules/@heroui/react/docs` after install, or https://heroui.com/docs/react/releases.
3. One package per branch and per commit. Never mix an upgrade with feature work.

## Package by package

| Package | What breaks usually | Where to look | Extra step |
|---|---|---|---|
| `@heroui/react` + `@heroui/styles` (always together, same version) | compound part names, prop names, CSS slot classes, required wrappers (e.g. 3.2 needs `Checkbox.Content`) | every folder; `_field/picker-field.tsx` uses `selectVariants` directly | `npm run docs:sync` to regenerate the 73 primitive pages, then compare `git diff src/primitives/generated` to see what changed upstream |
| `tailwindcss` v4.x | utility renames, `@theme` syntax | `src/styles/globals.css` | check arbitrary values like `[clip-path:…]` |
| `recharts` | tooltip / cursor props, `ResponsiveContainer`, animation props | `src/composites/_chart/recharts.tsx` first, then chart components | charts in a hidden tab may not animate; screenshot with Playwright |
| `@internationalized/date` | `CalendarDate` / `Time` API | date and time pickers, calendar | test DST and RTL in the demos |
| `react`, `react-dom` | stricter effects, ref typing | anything with refs and effects | run e2e twice (StrictMode double effects) |
| `react-router-dom` | route / Link APIs | `src/App.tsx`, layouts | only the demo app uses it, not the components |
| `@gravity-ui/icons` | renamed icons | build errors name them | `node -e "console.log('Name' in require('@gravity-ui/icons'))"` |
| `vite`, `vitest`, `@playwright/test`, `typescript` | config keys, jsdom polyfills | `vite.config.ts`, `src/test/setup.ts`, `playwright.config.ts` | tooling only; components unaffected |

## Improving a component

1. Write down the problem as a failing test or a screenshot first.
2. Change the component; keep the props backward compatible when possible (add an optional prop rather than change one).
3. Update its `doc.tsx` demo and, if "when to use" changed, its note in `scripts/usage-notes.json`.
4. Run the gate. Add a line to `CHANGELOG.md` under *Unreleased* (Added / Changed / Fixed / Breaking).

## Replacing a technology

Example: swapping Recharts for another chart library, or the icon set.

1. Find the blast radius in the Technology map.
2. Keep each component's **props** the same; only the inside changes. Pages then need no edits.
3. Route the new library through one adapter file, the way charts go through `_chart/recharts.tsx`, so the next swap is one file.
4. Do it on a branch, compare before/after screenshots of the pages that use it, run the gate, record it as *Changed* (or *Breaking* if props had to change) in `CHANGELOG.md`.
5. Update `CLAUDE.md` and this skill if the convention changed (e.g. "Charts: Recharts").

## When NOT to upgrade

- A major version with no fix or feature you need, close to a release: wait.
- HeroUI pre-releases (alpha / beta / rc) for the kit's main branch: the kit tracks stable only.
- When the gate cannot run (no time for e2e): do not merge.

## Kit versions

`CHANGELOG.md` at the repo root records kit changes in Keep a Changelog style. Projects that copied components (references/adopt.md) read it to decide what to pull.

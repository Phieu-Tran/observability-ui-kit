# Adding or changing a kit component or block

This file is the checklist for updating the kit. The guide stays true only if every change goes through it.

## Should it be added at all?

Add a component only when all of these hold:
1. HeroUI has nothing that does the job (check `node_modules/@heroui/react/docs/components`), and no prop on an existing kit component would.
2. At least one real page needs it now (put it in the demo app in the same change).
3. It is general: it does not hard-code one product's data or copy. Product-specific UI belongs in the page or in a domain pack (`src/domains/<domain>`).

Do **not** add: wrappers that only rename HeroUI props, one-off page sections (keep them in the page, or extract a block once two pages share it), or a second component that overlaps an existing one (extend the existing one with a variant instead).

## Where it goes

- Generic → `src/composites/<slug>/`
- Belongs to one domain (observability, commerce…) → `src/domains/<domain>/<slug>/`
- A page section reused by 2+ pages → `src/blocks/<slug>/` (layer 3). A block takes data through props and reports actions through callbacks; it never fetches, routes (`useNavigate`) or imports from `src/app`. Prefer extending a block with a prop over a near-duplicate block.
- A whole page → `src/app/pages/` + a route in `src/App.tsx` + `e2e/app.spec.ts`

## Large changes: prototype first

For a new page, a new section or a batch of features, build it in the demo app first, screenshot it (light, dark, 375 px; headless with `reducedMotion: 'reduce'` so charts below the fold draw), and get the owner's OK before writing docs and tests. Ask whether it should be a new page or part of an existing one; the owner prefers integrating into existing pages.

## The checklist (one change = all of it)

1. `component.tsx`: starts with `'use client'`; its props interface extends `DomProps` (`../_dom/dom`) and the root element gets `{...rest}` (merge `style`, and use `mergeRefs` if the component has its own ref); HeroUI primitives first, tokens only, `tailwind-variants` for variants, RTL-safe (`start`/`end`, mirrored arrows), reduced motion respected, a real accessible name and keyboard path. Words the component itself shows or speaks (labels, empty text, aria-labels) are keys in `src/composites/_i18n/messages.ts` (English and Vietnamese) read with `useKitI18n().t`; numbers and dates use its `number` / `time` / `date`, never a fixed locale. Props that take text keep a default from the dictionary.
2. `doc.tsx`: description, `covers`, `builtFrom`, props table, `a11y` notes, **at least two demos**.
3. A note in `scripts/usage-notes.json` (components) or `scripts/block-notes.json` (blocks): `use`, and `avoid` or `alternative`. Be concrete; this is what readers decide on.
4. Unit test in `src/composites/*.test.tsx`, the domain's test file, or `src/blocks/*.test.tsx`: the behaviour, not the markup. Blocks also get `e2e` automatically (`/kit/blocks/<slug>`, light + dark + axe).
5. Use it in the demo app where it belongs.
6. Run, in order: `npm run kit:build` (usage reference, `registry.json`, plugin skill) → `npm test` → `npm run e2e` → `npm run build`. `npm test` fails if any of the three is stale or a component has no note.
7. Commit with a message that says what changed and which pages use it.

## Changing an existing component

- Breaking a prop: update every usage in `src/app` in the same commit (search for the import path), and say "breaking" in the commit message so people who copied it know to look.
- Behaviour change: update the `doc.tsx` demo and the usage note if "when to use" changed.
- Removing a component: delete the folder, its note and its usages; `usage:check` reports leftovers.

## Keeping the guide honest

`references/components.md` and `llms.txt` are generated from the code by `scripts/build-usage.mjs`: names, descriptions, dependencies and "Used in the app" come from the source, so they cannot drift. Only the judgement (use / avoid / alternative) is hand-written, in `scripts/usage-notes.json`. A test runs `usage:check`, so a component without a note, or a stale reference, fails CI.

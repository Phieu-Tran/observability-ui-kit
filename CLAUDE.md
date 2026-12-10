# Observability UI Kit — rules for coding agents

A general-purpose UI kit built **only** from HeroUI v3 (`@heroui/react` + `@heroui/styles`, default theme).
Observability is one domain pack, not the purpose of the kit.

## Sources of truth
- Component API: `node_modules/@heroui/react/docs/components/*.md` (always the installed version), or the HeroUI MCP server in `.mcp.json`.
- Visual language: follow [DESIGN.md](./DESIGN.md) for all visual and interaction decisions. Use semantic tokens
  (`bg-background`, `bg-surface`, `text-muted`, `border-separator`, `text-success`…), never hard-coded colors.
- Skills: `.claude/skills/ui-kit` (how to choose, adopt, extend, upgrade the kit), `.claude/skills/heroui-react`, `.claude/skills/heroui-theming`.
- After adding or changing a component: add its note to `scripts/usage-notes.json`, run `npm run kit:build` (usage reference, shadcn `registry.json`, plugin skill), add a `CHANGELOG.md` line.
- Plan: https://claude.ai/artifact/Y2mTtjK5KECmBoxNfexzH6

## Layers (import only downwards)
1. `src/primitives` — the 73 HeroUI components; `generated/` is produced by `npm run docs:sync`, never edit by hand.
2. `src/composites`, `src/domains/*` — components HeroUI lacks, composed from primitives; variants with `tailwind-variants`. Each props interface extends `DomProps` (`src/composites/_dom/dom.ts`) and spreads `...rest` on its root element; files start with `'use client'`.
3. `src/blocks` — reusable page sections.
4. `src/app/pages` — full pages (the Acme Console demo app; routes in `src/App.tsx`).
`src/showcase` renders everything.

## Conventions
- HeroUI v3: no Provider, compound parts (`Card.Header`), React Aria props (`onPress`, `isDisabled`).
- Kit words and number/date formats go through `useKitI18n()` (`src/composites/_i18n`; add new words to `messages.ts` in English and Vietnamese); no fixed `'en-US'` in kit code.
- Icons: `@gravity-ui/icons`. Charts: Recharts (what HeroUI Pro charts use) styled with HeroUI tokens via `src/composites/_chart/recharts.tsx`; colors from `--chart-1..8`.
- Every new component: showcase page, unit test, passes `npm run e2e` (light + dark, axe).
- Do not change the default theme. Do not push or create remotes without the owner's approval.
- Commits are the owner's: no `Co-Authored-By` or other AI attribution lines in commit messages or PRs (owner's rule, 2026-12-10).

## Commands
`npm run dev` · `npm test` · `npm run e2e` · `npm run build` · `npm run docs:sync`

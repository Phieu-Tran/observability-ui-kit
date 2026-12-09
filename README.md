# HeroUI UI Kit

General-purpose UI kit built only from [HeroUI v3](https://heroui.com) (default theme), with a showcase app that lists every component.

| Layer | Content | Status |
| --- | --- | --- |
| 1 · Primitives | 73 HeroUI components, 699 examples from the official docs | done |
| 2 · Composites | 48 components HeroUI lacks (vs Ant Design, Tabler) + 12 observability | 26 of 48 built (priority 1) |
| 3 · Blocks | 34 page sections | planned |
| 4 · Templates | 53 pages in 9 packs | planned |

```bash
npm install
npm run dev        # showcase: http://localhost:5173
npm test           # Vitest
npm run e2e        # Playwright (installed Chrome): every showcase page in light + dark, axe (composites must be axe-clean)
npm run build
npm run docs:sync  # regenerate examples from node_modules/@heroui/react/docs after an upgrade
```

Plan: https://claude.ai/artifact/Y2mTtjK5KECmBoxNfexzH6 · Rules for AI agents: [CLAUDE.md](./CLAUDE.md) · Theme: [DESIGN.md](./DESIGN.md)

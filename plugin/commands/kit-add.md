---
description: Install Observability UI Kit blocks or components into this project (shadcn CLI, straight from GitHub)
argument-hint: <name> [name...]   e.g. data-table stats-row time-series-chart
allowed-tools: Bash(npx shadcn@latest add:*), Bash(npx shadcn@latest view:*), Bash(npm i:*), Read, Edit, Write, Glob
---

Install these kit pieces into the current project: $ARGUMENTS

Names are the slugs in the ui-kit skill's references (components.md, blocks.md). If no names were given, ask which job the
screen should do, pick the pieces with the ui-kit skill, and say which you picked before installing.

1. Check the project: `package.json` has React 19, Tailwind v4 (`tailwindcss`, `@tailwindcss/vite` or PostCSS), and
   `@heroui/react` + `@heroui/styles`. If HeroUI is missing, install `@heroui/react @heroui/styles` and make sure the global
   CSS has `@import "tailwindcss";` then `@import "@heroui/styles";`. If it is not React or not Tailwind v4, stop and say so.
2. If there is no `components.json`, create this one. Do **not** run `shadcn init`: it writes its own theme variables
   (`--background`, `--accent`…), which clash with HeroUI's. Set `tailwind.css` to the project's global CSS file.
   ```json
   {
     "$schema": "https://ui.shadcn.com/schema.json",
     "style": "new-york",
     "rsc": false,
     "tsx": true,
     "tailwind": { "config": "", "css": "src/index.css", "baseColor": "neutral", "cssVariables": true, "prefix": "" },
     "aliases": { "components": "@/components", "utils": "@/lib/utils", "ui": "@/components/ui", "lib": "@/lib", "hooks": "@/hooks" }
   }
   ```
3. Run, with every name prefixed: `npx shadcn@latest add Phieu-Tran/observability-ui-kit/<name> ... -y`. Dependencies (other kit
   pieces, npm packages, the chart tokens) come along; files land in `src/ui/` with the kit's folder layout. A private repo
   needs `gh auth login` (or `GH_TOKEN`) first.
4. Make sure the global CSS imports the kit tokens after HeroUI: `@import "./ui/kit.css";` (path relative to that CSS file).
5. Show the import line for each piece (`import { DataTable } from './ui/blocks/data-table/component'`, path from the file
   that uses it) and the matching example from the kit's demo app (the "Used in the app" page in the skill's references).

import { Card, Link } from '@heroui/react'
import { AppShell } from '../AppShell'
import { HEROUI_VERSION } from '../registry'
import { CodeBlock } from '../../composites/code-block/component'

// Semantic tokens from @heroui/styles default theme (see DESIGN.md).
const TOKENS = [
  ['background', 'foreground'],
  ['surface', 'surface-foreground'],
  ['surface-secondary', 'surface-secondary-foreground'],
  ['default', 'default-foreground'],
  ['accent', 'accent-foreground'],
  ['accent-soft', 'accent-soft-foreground'],
  ['success', 'success-foreground'],
  ['warning', 'warning-foreground'],
  ['danger', 'danger-foreground'],
] as const

export function GettingStarted() {
  return (
    <AppShell crumbs={[{ label: 'Getting started' }]}>
      <div className="flex max-w-3xl flex-col gap-8">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold">Getting started</h1>
          <p className="text-muted">
            The kit follows HeroUI’s official{' '}
            <Link href="https://github.com/heroui-inc/vite-template" target="_blank" rel="noreferrer">
              vite-template
            </Link>
            : HeroUI {HEROUI_VERSION}, React 19, Tailwind CSS 4, no provider.
          </p>
        </header>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">Run it</h2>
          <CodeBlock code={'npm install\nnpm run dev        # showcase on http://localhost:5173\nnpm test           # unit tests\nnpm run e2e        # light/dark render + axe on every component page\nnpm run docs:sync  # regenerate examples after upgrading @heroui/react'} />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">Styles</h2>
          <p className="text-sm">One CSS entry, Tailwind first:</p>
          <CodeBlock code={'@import "tailwindcss";\n@import "@heroui/styles";'} />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">Default theme tokens</h2>
          <p className="text-sm text-muted">Use these semantic utilities instead of fixed colors so every screen works in light and dark.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {TOKENS.map(([bg, fg]) => (
              <Card key={bg} variant="secondary">
                <Card.Content className="flex flex-col gap-2">
                  <div className="flex h-14 items-center justify-center rounded-lg border border-separator text-sm font-medium" style={{ background: `var(--${bg})`, color: `var(--${fg})` }}>
                    Aa
                  </div>
                  <code className="font-mono text-xs">bg-{bg}</code>
                </Card.Content>
              </Card>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">Icons</h2>
          <p className="text-sm">
            Icons come from <code className="font-mono">@gravity-ui/icons</code>, the set used throughout the HeroUI docs.
          </p>
          <CodeBlock code={"import {Bell} from '@gravity-ui/icons'"} />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">AI tooling (project scope)</h2>
          <ul className="ms-5 list-disc space-y-1 text-sm">
            <li>
              <code className="font-mono">.mcp.json</code> registers the HeroUI MCP server (<code className="font-mono">@heroui/react-mcp</code>).
            </li>
            <li>
              <code className="font-mono">.claude/skills/heroui-react</code> and <code className="font-mono">heroui-theming</code> are HeroUI’s Agent Skills.
            </li>
            <li>
              <code className="font-mono">CLAUDE.md</code> and <code className="font-mono">DESIGN.md</code> hold the kit rules and HeroUI’s visual language.
            </li>
          </ul>
        </section>
      </div>
    </AppShell>
  )
}

import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import registry from '../src/primitives/generated/registry.json' with { type: 'json' }

const OUT = 'e2e/.results'
mkdirSync(OUT, { recursive: true })

// Noise that is not a component failure.
const IGNORE = [/Download the React DevTools/, /\[vite\]/]
// External demo images (heroui CDN) may be unreachable from this network.
const NETWORK = [/Failed to load resource/]
// Bugs inside the official HeroUI doc examples themselves, reproduced verbatim.
// Recorded on the Quality tab instead of failing the run.
const UPSTREAM: Record<string, RegExp[]> = {
  breadcrumbs: [/cannot be a descendant of|cannot contain a nested/],
  'color-field': [/both value and defaultValue props/],
}

for (const c of registry.components) {
  test(`${c.slug}: renders in light and dark, axe`, async ({ page }) => {
    const result: Record<string, unknown> = { checkedAt: new Date().toISOString() }

    for (const scheme of ['light', 'dark'] as const) {
      const errors: string[] = []
      const upstream: string[] = []
      const network: string[] = []
      page.removeAllListeners('console')
      page.removeAllListeners('pageerror')
      page.on('console', (m) => {
        if (m.type() !== 'error') return
        const t = m.text()
        if (IGNORE.some((r) => r.test(t))) return
        if (NETWORK.some((r) => r.test(t))) network.push(t.slice(0, 200))
        else if ((UPSTREAM[c.slug] ?? []).some((r) => r.test(t))) upstream.push(t.slice(0, 300))
        else errors.push(t.slice(0, 300))
      })
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message.slice(0, 300)}`))
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto(`/primitives/${c.slug}`)
      await page.waitForLoadState('networkidle')
      await expect(page.getByTestId('example')).toHaveCount(c.examples.length)
      await page.waitForTimeout(500)
      const failed = await page.getByTestId('example-error').count()
      if (failed) errors.push(`${failed} example(s) failed to render`)
      await page.screenshot({ path: `e2e/.screenshots/${c.slug}-${scheme}.png`, fullPage: false })
      result[scheme] = { ok: errors.length === 0, errors, upstream: [...new Set(upstream)], network: network.length }

      if (scheme === 'light') {
        const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
        const serious = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
        // color-contrast comes from the HeroUI default theme tokens (muted 4.43:1 on background),
        // which the kit must keep unchanged; it is reported separately.
        const contrast = serious.find((v) => v.id === 'color-contrast')
        const other = serious.filter((v) => v.id !== 'color-contrast')
        result.axe = { violations: other.length, ids: other.map((v) => `${v.id} (${v.nodes.length})`), themeContrastNodes: contrast?.nodes.length ?? 0 }
      }
    }

    writeFileSync(`${OUT}/${c.slug}.json`, JSON.stringify(result))
    expect((result.light as { errors: string[] }).errors, 'light console errors').toEqual([])
    expect((result.dark as { errors: string[] }).errors, 'dark console errors').toEqual([])
  })
}

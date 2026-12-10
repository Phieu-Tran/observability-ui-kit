import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'

export const OUT = 'e2e/.results'
mkdirSync(OUT, { recursive: true })
mkdirSync('e2e/.screenshots', { recursive: true })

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

/** Opens a showcase page in light and dark, records console errors, failed demos, axe; writes the Quality entry. */
export async function checkPage(page: Page, { url, key, examples, upstreamKey }: { url: string; key: string; examples?: number; upstreamKey?: string }) {
  // No timestamps or random ids in the result: quality.json is tracked, and a re-run with the same outcome must not change it.
  const result: Record<string, unknown> = {}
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
      else if ((UPSTREAM[upstreamKey ?? ''] ?? []).some((r) => r.test(t))) upstream.push(t.slice(0, 300))
      else errors.push(t.slice(0, 300))
    })
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message.slice(0, 300)}`))
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto(url)
    await page.waitForLoadState('networkidle')
    const attr = await page.locator('[data-demo-count]').getAttribute('data-demo-count', { timeout: 2000 }).catch(() => null)
    const expected = examples ?? (attr === null ? null : Number(attr))
    if (expected !== null) await expect(page.getByTestId('example')).toHaveCount(expected)
    else await expect(page.locator('main').first()).toBeVisible()
    await page.waitForTimeout(500)
    const failed = await page.getByTestId('example-error').count()
    if (failed) errors.push(`${failed} example(s) failed to render`)
    await page.screenshot({ path: `e2e/.screenshots/${key.replace(/[:/?]/g, '_')}-${scheme}.png`, fullPage: false })
    // Failed external loads depend on the network of the machine, so they are logged, not stored.
    if (network.length) console.log(`${key} [${scheme}]: ${network.length} external resource(s) failed to load`)
    result[scheme] = { ok: errors.length === 0, errors, upstream: [...new Set(upstream)] }

    {
      // axe in both schemes: dark mode has its own tokens and can break where light does not.
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
      const serious = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      // color-contrast comes from the HeroUI default theme tokens (muted 4.43:1 on background),
      // which the kit must keep unchanged; it is reported separately.
      const contrast = serious.find((v) => v.id === 'color-contrast')
      const other = serious.filter((v) => v.id !== 'color-contrast')
      const stable = (t: string) => t.replace(/react-aria\d+-_r_\w+?_/g, 'react-aria-id').replace(/_r_\w+?_/g, 'r-id')
      const prev = result.axe as { violations: number; ids: string[]; themeContrast: boolean; details: string[] } | undefined
      const ids = other.map((v) => `${v.id} (${v.nodes.length})${scheme === 'dark' ? ' [dark]' : ''}`)
      const details = other.flatMap((v) => v.nodes.slice(0, 3).map((n) => stable(`${v.id}: ${n.target.join(' ')}`)))
      result.axe = {
        violations: (prev?.violations ?? 0) + other.length,
        ids: [...(prev?.ids ?? []), ...ids],
        // Whether, not how many: the node count moves with timing (animations, lazy content) from run to run.
        themeContrast: Boolean(prev?.themeContrast || contrast),
        details: [...(prev?.details ?? []), ...details],
      }
    }
  }
  // '?' is not allowed in Windows file names; collect-quality turns %3F back into '?'.
  writeFileSync(`${OUT}/${key.replace(':', '__').replace(/\//g, '~').replace(/\?/g, '%3F')}.json`, JSON.stringify(result))
  return result as { light: { errors: string[] }; dark: { errors: string[] }; axe: { violations: number; ids: string[] } }
}

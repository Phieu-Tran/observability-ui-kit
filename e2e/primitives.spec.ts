import { expect, test } from '@playwright/test'
import registry from '../src/primitives/generated/registry.json' with { type: 'json' }
import { checkPage } from './check-page'

for (const c of registry.components) {
  test(`primitive ${c.slug}: light + dark, axe`, async ({ page }) => {
    const r = await checkPage(page, { url: `/kit/primitives/${c.slug}`, key: c.slug, examples: c.examples.length, upstreamKey: c.slug })
    expect(r.light.errors, 'light console errors').toEqual([])
    expect(r.dark.errors, 'dark console errors').toEqual([])
  })
}

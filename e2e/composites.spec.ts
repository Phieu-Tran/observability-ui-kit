import { expect, test } from '@playwright/test'
import { readdirSync } from 'node:fs'
import { checkPage } from './check-page'

// Discover composites and their demo counts from src/composites/*/doc.tsx.
const slugs = readdirSync('src/composites', { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name)

for (const slug of slugs) {
  test(`composite ${slug}: light + dark, axe (strict)`, async ({ page }) => {
    const r = await checkPage(page, { url: `/kit/composites/${slug}`, key: `composite:${slug}` })
    expect(r.light.errors, 'light console errors').toEqual([])
    expect(r.dark.errors, 'dark console errors').toEqual([])
    // Our own components must be axe-clean (theme contrast reported separately).
    expect(r.axe.ids, 'axe violations').toEqual([])
  })
}

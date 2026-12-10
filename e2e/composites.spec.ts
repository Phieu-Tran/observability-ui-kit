import { expect, test } from '@playwright/test'
import { readdirSync } from 'node:fs'
import { checkPage } from './check-page'

const dirs = (root: string) =>
  readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
    .map((d) => d.name)
// Composites plus every domain pack (src/domains/<domain>/<slug>), which share the composite pages.
const slugs = [...dirs('src/composites'), ...dirs('src/domains').flatMap((d) => dirs(`src/domains/${d}`))]

// Layer 3 blocks have the same page shape under /kit/blocks.
const blockSlugs = dirs('src/blocks')

for (const slug of blockSlugs) {
  test(`block ${slug}: light + dark, axe (strict)`, async ({ page }) => {
    const r = await checkPage(page, { url: `/kit/blocks/${slug}`, key: `block:${slug}` })
    expect(r.light.errors, 'light console errors').toEqual([])
    expect(r.dark.errors, 'dark console errors').toEqual([])
    expect(r.axe.ids, 'axe violations').toEqual([])
  })
}

for (const slug of slugs) {
  test(`composite ${slug}: light + dark, axe (strict)`, async ({ page }) => {
    const r = await checkPage(page, { url: `/kit/composites/${slug}`, key: `composite:${slug}` })
    expect(r.light.errors, 'light console errors').toEqual([])
    expect(r.dark.errors, 'dark console errors').toEqual([])
    // Our own components must be axe-clean (theme contrast reported separately).
    expect(r.axe.ids, 'axe violations').toEqual([])
  })
}

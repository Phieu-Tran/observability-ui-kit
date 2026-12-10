import { expect, test, type Page } from '@playwright/test'

// Behaviour that a page load and axe cannot see: tooltips open on hover, the command palette works from the keyboard.

async function hoverTrigger(page: Page, index = 2) {
  const trigger = page.locator('main [data-slot="tooltip-trigger"]').nth(index)
  await trigger.scrollIntoViewIfNeeded()
  const box = await trigger.boundingBox()
  if (!box) throw new Error('tooltip trigger has no box')
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 })
}

for (const [url, text] of [
  ['/status', /available/],
  ['/observability/traces/9f3a31af', /ms, starts at/],
  ['/observability/kubernetes?view=timeline', /ago/],
] as const) {
  test(`tooltip opens on hover: ${url}`, async ({ page }) => {
    await page.goto(url)
    await page.waitForLoadState('networkidle')
    await hoverTrigger(page)
    await expect(page.getByRole('tooltip').filter({ hasText: text }).first()).toBeVisible()
  })
}

test('command palette: type, arrow keys and Enter from the search field', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  await page.keyboard.press('Control+k')
  const field = page.getByRole('dialog').getByRole('searchbox')
  await expect(field).toBeFocused()
  await page.keyboard.type('hosts')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowUp')
  await expect(field).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/observability\/hosts$/)
})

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
  // Under a full parallel run the page can still be rendering at network idle: wait for its heading, then press.
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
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

/** A finger drag through Chrome's touch input (pointerType "touch"), in small steps like a real swipe. */
async function touchDrag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from.x, y: from.y }] })
  for (let i = 1; i <= 12; i++) {
    const p = { x: from.x + ((to.x - from.x) * i) / 12, y: from.y + ((to.y - from.y) * i) / 12 }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [p] })
    await page.waitForTimeout(16)
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

const centre = async (page: Page, selector: string) => {
  const b = await page.locator(selector).first().boundingBox()
  if (!b) throw new Error(`no box for ${selector}`)
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
}

test.describe('drag on touch screens', () => {
  test.use({ hasTouch: true })

  test('kanban: a card moves to another column by its grip', async ({ page }) => {
    await page.goto('/tasks')
    await page.waitForLoadState('networkidle')
    const todo = page.locator('[data-kanban-column="todo"] [data-kanban-card]').first()
    const id = await todo.getAttribute('data-kanban-card')
    const grip = await centre(page, `[data-kanban-card="${id}"] .touch-none`)
    const target = await centre(page, '[data-kanban-column="doing"]')
    await touchDrag(page, grip, target)
    await expect(page.locator(`[data-kanban-card="${id}"]`).locator('xpath=ancestor::*[@data-kanban-column][1]')).not.toHaveAttribute('data-kanban-column', 'todo')
  })

  test('sortable list: a row moves down by its handle', async ({ page }) => {
    await page.goto('/kit/composites/sortable-list')
    await page.waitForLoadState('networkidle')
    const list = page.getByRole('list').filter({ has: page.getByRole('button', { name: /^Reorder / }) }).first()
    const handles = list.getByRole('button', { name: /^Reorder / })
    const firstName = (await handles.first().getAttribute('aria-label'))!.replace(/^Reorder (.*), position.*$/, '$1')
    const a = await handles.nth(0).boundingBox()
    const c = await handles.nth(2).boundingBox()
    await touchDrag(page, { x: a!.x + a!.width / 2, y: a!.y + a!.height / 2 }, { x: c!.x + c!.width / 2, y: c!.y + c!.height / 2 + 8 })
    await expect(list.getByRole('button', { name: new RegExp(`^Reorder ${firstName}, position 3`) })).toBeVisible()
  })
})

test('kit preview switches language: words, numbers and dates follow', async ({ page }) => {
  await page.goto('/kit/blocks/data-table')
  await page.waitForLoadState('networkidle')
  await expect(page.getByText(/^Showing 1–\d+ of \d+$/).first()).toBeVisible()
  await page.getByRole('radio', { name: 'Tiếng Việt' }).or(page.getByRole('button', { name: 'Tiếng Việt' })).first().click()
  await expect(page.getByText(/^Hiển thị 1–\d+ trên \d+$/).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Trang sau' }).first()).toBeVisible()
  await expect(page.getByText(/^Showing 1–/)).toHaveCount(0)
})

test('kit search box: type, arrow down and Enter opens the result', async ({ page }) => {
  await page.goto('/kit')
  await page.waitForLoadState('networkidle')
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
  await page.keyboard.press('Control+k')
  const field = page.getByRole('searchbox', { name: 'Search components and examples' })
  await field.fill('data table')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/kit\/(blocks|composites|primitives)\//)
})

import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, describe, expect, it } from 'vitest'
import { AppRoutes, HeroRouter } from '../App'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <HeroRouter>
        <AppRoutes />
      </HeroRouter>
    </MemoryRouter>,
  )
}

const PAGES: [string, string | RegExp][] = [
  ['/', /Good (morning|afternoon|evening), Mai/],
  ['/observability', 'System overview'],
  ['/observability/metrics', 'Metrics'],
  ['/observability/logs', 'Logs'],
  ['/observability/traces', 'Traces'],
  ['/observability/alerts', 'Alerts'],
  ['/observability/hosts', 'Hosts'],
  ['/inbox', 'Inbox'],
  ['/chat', 'Chat'],
  ['/tasks', 'Tasks'],
  ['/calendar', 'December 2026'],
  ['/files', 'Files'],
  ['/users', 'Users'],
  ['/settings', 'Settings'],
  ['/billing', 'Billing'],
  ['/changelog', 'Changelog'],
]

describe('Acme Console pages', () => {
  // Load the lazy page modules once, with time to spare: under a full parallel run the first transform of the app frame
  // can take longer than a findBy wait.
  beforeAll(async () => {
    await Promise.all([import('./pages/Dashboard'), import('./pages/obs/ObsOverview'), import('./pages/obs/Metrics'), import('./layout/AppLayout')])
  }, 120_000)

  for (const [path, heading] of PAGES) {
    it(`${path} renders its page heading inside the app frame`, async () => {
      renderAt(path)
      expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
      expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    })
  }

  it('unknown routes show the 404 result', async () => {
    renderAt('/definitely-not-here')
    expect(await screen.findByText('Page not found')).toBeInTheDocument()
  })

  it('status page renders without the app frame', async () => {
    renderAt('/status')
    expect(await screen.findByText('Partial outage')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()
  })
})

describe('features', () => {
  it('users: searching narrows the table', async () => {
    const user = userEvent.setup()
    renderAt('/users')
    const table = await screen.findByRole('grid', { name: 'Users' })
    const before = within(table).getAllByRole('row').length
    await user.type(screen.getByRole('searchbox', { name: 'Search users' }), 'Mai')
    expect(within(table).getAllByRole('row').length).toBeLessThan(before)
    expect(within(table).getByText('Mai Tran')).toBeInTheDocument()
  })

  it('logs: filtering by a service updates the count', async () => {
    renderAt('/observability/logs?service=billing')
    const desc = await screen.findByText(/matching lines/)
    const n = Number(desc.textContent!.match(/^[\d,]+/)![0].replace(/,/g, ''))
    expect(n).toBeGreaterThan(0)
    expect(n).toBeLessThan(240)
  })

  it('tasks: moving a card through its menu changes the column', async () => {
    const user = userEvent.setup()
    renderAt('/tasks')
    const done = await screen.findByRole('region', { name: 'Done' })
    const before = within(done).queryAllByRole('article').length + within(done).getAllByText(/^T-\d+$/).length
    // The card's menu is named after its title; find it from the task id shown on the card.
    const card = screen.getByText('T-140').closest('[data-kanban-card]') as HTMLElement
    await user.click(within(card).getByRole('button', { name: /^Move / }))
    await user.click(await screen.findByRole('menuitem', { name: 'Move to Done' }))
    expect(within(done).getAllByText(/^T-\d+$/).length).toBeGreaterThan(before - within(done).queryAllByRole('article').length)
    expect(within(done).getByText('T-140')).toBeInTheDocument()
  })
})

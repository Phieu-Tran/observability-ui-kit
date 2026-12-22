import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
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

const PAGES: [string, string][] = [
  ['/sign-in/illustration', 'Sign in'],
  ['/sign-in/magic-link', 'Sign in with a link'],
  ['/verify-email', 'Verify your email'],
  ['/lock', 'Your session is locked'],
  ['/cart', 'Your cart'],
  ['/careers', 'Work at Acme'],
  ['/terms', 'Terms of service'],
  ['/about', 'We build the console we wanted at 3 a.m.'],
  ['/blank', 'Blank page'],
  ['/observability/services', 'Service catalog'],
  ['/observability/kubernetes', 'Kubernetes'],
  ['/observability/hosts/sgp-pg-03', 'sgp-pg-03'],
  ['/observability/endpoints', 'Endpoints'],
  ['/audit', 'Audit & access'],
]

describe('templates added in batch D', () => {
  for (const [path, heading] of PAGES) {
    it(`${path} renders its page heading`, async () => {
      renderAt(path)
      expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    })
  }

  it('magic link: submitting the address shows where the link went and a resend countdown', async () => {
    renderAt('/sign-in/magic-link')
    await userEvent.type(screen.getByRole('textbox', { name: /work email/i }), 'mai@acme.io')
    await userEvent.click(screen.getByRole('button', { name: 'Email me a link' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Check your email' })).toBeInTheDocument()
    expect(screen.getByText('mai@acme.io')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Resend in \d+ s/ })).toBeDisabled()
  })

  it('careers: the remote segment narrows the roles', async () => {
    renderAt('/careers')
    const list = await screen.findByRole('list', { name: 'Open roles' })
    const all = within(list).getAllByRole('listitem').length
    await userEvent.click(screen.getByRole('radio', { name: /In office/ }))
    expect(within(screen.getByRole('list', { name: 'Open roles' })).getAllByRole('listitem').length).toBeLessThan(all)
  })

  it('cart: removing an item takes it out of the list', async () => {
    renderAt('/cart')
    const list = await screen.findByRole('list', { name: 'Items in your cart' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)
    await userEvent.click(screen.getByRole('button', { name: 'Remove Log retention pack' }))
    expect(within(screen.getByRole('list', { name: 'Items in your cart' })).getAllByRole('listitem')).toHaveLength(2)
  })

  it('service catalog: picking a team in the tree filters the table', async () => {
    renderAt('/observability/services')
    const tree = await screen.findByRole('tree', { name: 'Services by team' })
    await userEvent.click(within(tree).getByText('Payments'))
    expect(await screen.findByText('2 of 7 services')).toBeInTheDocument()
  })

  it('kubernetes: a pod in the URL opens the shared drawer on the right tab', async () => {
    renderAt('/observability/kubernetes?open=pod:cart-cache-0&tab=yaml')
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'cart-cache-0' })).toBeInTheDocument()
    expect(within(dialog).getByRole('tab', { name: 'YAML', selected: true })).toBeInTheDocument()
  })

  it('hosts: a honeycomb cell opens the host in the drawer', async () => {
    renderAt('/observability/hosts')
    await screen.findByRole('group', { name: 'Hosts' })
    await userEvent.click(within(screen.getByRole('group', { name: 'Hosts: postgres' })).getByRole('button', { name: /^sgp-pg-02: Critical/ }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'sgp-pg-02' })).toBeInTheDocument()
    expect(within(dialog).getByText('PostgreSQL is down')).toBeInTheDocument()
  })

  it('hosts: the search in the header narrows the tree and the honeycomb', async () => {
    renderAt('/observability/hosts')
    await userEvent.type(await screen.findByRole('searchbox', { name: 'Find a host' }), 'sgp-pg-0')
    const fleet = screen.getByRole('group', { name: 'Hosts' })
    const names = within(fleet).getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? '')
    expect(new Set(names.filter((n) => /^sgp-pg-0\d:/.test(n)).map((n) => n.split(':')[0])).size).toBe(4)
    expect(within(fleet).queryByRole('button', { name: /^sgp-k8s-01:/ })).toBeNull()
    expect(screen.getByText('4 hosts match “sgp-pg-0”')).toBeInTheDocument()
  })

  it('hosts: the large demo fleet rolls clusters up and a cluster opens its hosts', async () => {
    renderAt('/observability/hosts?fleet=large&split=cluster')
    const fleet = await screen.findByRole('group', { name: 'Hosts' })
    await userEvent.click(within(fleet).getByRole('button', { name: /^hcm-dev-lab: / }))
    expect(await screen.findByText(/200 hosts in hcm-dev-lab/)).toBeInTheDocument()
  })

  it('hosts: the map splits by job, a host with several exporters sits in each, and the list shows one row per host', async () => {
    renderAt('/observability/hosts')
    const fleet = await screen.findByRole('group', { name: 'Hosts' })
    const blocks = within(fleet).getAllByRole('region').map((r) => r.getAttribute('aria-label'))
    expect(blocks).toEqual(expect.arrayContaining(['node', 'postgres', 'redis']))
    expect(within(screen.getByRole('group', { name: 'Hosts: postgres' })).getAllByRole('button', { name: /^sgp-pg-0\d:/ })).toHaveLength(3)
    expect(within(screen.getByRole('group', { name: 'Hosts: redis' })).getByRole('button', { name: /^sgp-pg-03:/ })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: /List/ }))
    expect(await screen.findByRole('group', { name: 'Filters' })).toBeInTheDocument()
  })

  it('services: a node in the URL opens the service drawer with its calls', async () => {
    renderAt('/observability/services?service=billing')
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'billing' })).toBeInTheDocument()
    expect(within(dialog).getByText('postgres (sgp-pg-02)')).toBeInTheDocument()
  })

  it('kubernetes: the timeline tab draws a lane per pod', async () => {
    renderAt('/observability/kubernetes?view=timeline')
    const lanes = await screen.findByRole('list', { name: 'Pods over the last hour' })
    expect(within(lanes).getAllByRole('listitem').length).toBeGreaterThan(5)
  })

  it('logs: the patterns view groups lines and "Show lines" filters them', async () => {
    renderAt('/observability/logs?view=patterns')
    const list = await screen.findByRole('list', { name: 'Log patterns' })
    await userEvent.click(within(list).getAllByRole('button', { name: /^Show the/ })[0])
    expect(await screen.findByRole('grid', { name: 'Log lines' })).toBeInTheDocument()
  })

  it('issues: the list filters by severity and the detail shows the stack trace', async () => {
    renderAt('/observability/issues/ACME-1F3')
    expect(await screen.findByRole('heading', { level: 1, name: /ConnectionRefusedError/ })).toBeInTheDocument()
    expect(screen.getByText('S1 Critical')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Stack trace' })).toBeInTheDocument()
  })

  it('host page: one tab per exporter found on the host, none for a host without one', async () => {
    const { unmount } = renderAt('/observability/hosts/sgp-pg-03')
    const tabs = await screen.findByRole('tablist', { name: 'Services on sgp-pg-03' })
    expect(within(tabs).getAllByRole('tab').map((t) => t.textContent)).toEqual(['System', 'PostgreSQL', 'Redis', 'Access', 'Logs'])
    unmount()
    renderAt('/observability/hosts/sgp-sw-01')
    const only = await screen.findByRole('tablist', { name: 'Services on sgp-sw-01' })
    expect(within(only).getAllByRole('tab').map((t) => t.textContent)).toEqual(['Checks', 'Logs'])
    expect(screen.getByText(/No exporter on this host/)).toBeInTheDocument()
  })

  it('host page: a service that stopped answering says so', async () => {
    renderAt('/observability/hosts/sgp-pg-02?tab=postgres')
    expect(await screen.findByText(/The postgres_exporter target is down/)).toBeInTheDocument()
  })

  it('hosts by service: one table across hosts, filtered by kind', async () => {
    renderAt('/observability/hosts?view=services')
    const table = await screen.findByRole('grid', { name: 'Services across hosts' })
    expect(within(table).getAllByRole('row').length).toBe(15)
    await userEvent.click(screen.getByRole('radio', { name: /^Redis/ }))
    expect(within(screen.getByRole('grid', { name: 'Services across hosts' })).getAllByRole('row').length).toBe(5)
  })

  it('endpoints: certificates sort soonest first and a check opens its drawer', async () => {
    renderAt('/observability/endpoints?tab=certificates')
    const table = await screen.findByRole('grid', { name: 'Certificates' })
    expect(within(within(table).getAllByRole('row')[1]).getByText('grafana.internal.acme.io')).toBeInTheDocument()
    expect(within(table).getByText('expired 2 d ago')).toBeInTheDocument()
  })

  it('logs: picking a Graylog stream narrows the lines', async () => {
    renderAt('/observability/logs?stream=61b2a0f3c1e4')
    expect(await screen.findByText(/Graylog stream "Production · errors"/)).toBeInTheDocument()
  })

  it('alerts: groups by alertname, Ack silences the group, silenced alerts stay listed', async () => {
    renderAt('/observability/alerts')
    const group = (await screen.findByRole('list', { name: 'ProbeFailed alerts' })).closest('.card') as HTMLElement
    expect(within(group).getByText('Inhibited')).toBeInTheDocument()
    await userEvent.click(within(group).getByRole('button', { name: 'Acknowledge ProbeFailed for 1 hour' }))
    expect(await within(group).findAllByText('Silenced')).toHaveLength(3)
    expect(screen.getByText(/Alert pipeline OK/)).toBeInTheDocument()
  })

  it('alerts: silences and state history tabs', async () => {
    const { unmount } = renderAt('/observability/alerts?tab=silences')
    const silences = await screen.findByRole('grid', { name: 'Silences' })
    expect(within(silences).getByText(/print spooler disabled on purpose/)).toBeInTheDocument()
    unmount()
    renderAt('/observability/alerts?tab=history')
    const changes = await screen.findByRole('grid', { name: 'State changes' })
    await userEvent.click(within(changes).getAllByRole('button', { name: 'Show only alertname=PostgresqlDown' })[0])
    expect(within(screen.getByRole('grid', { name: 'State changes' })).getAllByRole('row')).toHaveLength(3)
  })

  it('alerts: a lost Watchdog turns into a warning', async () => {
    renderAt('/observability/alerts?watchdog=missing')
    expect(await screen.findByText('No Watchdog alert for 12 minutes')).toBeInTheDocument()
  })

  it('hosts by service: coverage shows hosts without an OS exporter first', async () => {
    renderAt('/observability/hosts?view=services')
    await userEvent.click(await screen.findByRole('radio', { name: 'Coverage' }))
    const grid = await screen.findByRole('grid', { name: 'Exporters per host' })
    expect(within(grid).getAllByText('missing')).toHaveLength(2)
    expect(screen.getByText(/2 hosts have no OS exporter/)).toBeInTheDocument()
  })

  it('host page: filesystems say when they fill up, Graylog shows a failed input', async () => {
    const { unmount } = renderAt('/observability/hosts/sgp-pg-03?tab=system')
    expect(await screen.findAllByText(/Full in about \d+ days/)).not.toHaveLength(0)
    expect(screen.getByText(/Drag across a spike/)).toBeInTheDocument()
    unmount()
    renderAt('/observability/hosts/sgp-vm-04?tab=graylog')
    expect(await screen.findByText('bind: address already in use (port 5555)')).toBeInTheDocument()
    expect(screen.getByRole('grid', { name: 'Index sets' })).toBeInTheDocument()
  })

  it('metrics: cardinality names the labels that multiply series', async () => {
    renderAt('/observability/metrics')
    expect(await screen.findByText('Series and cardinality')).toBeInTheDocument()
    expect(screen.getByRole('note')).toHaveTextContent('uri has 38.2K values')
  })

  it('dashboard: renders tabs and rows', async () => {
    renderAt('/dashboards/production')
    expect(await screen.findByRole('heading', { level: 1, name: 'Production overview' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Infrastructure' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Golden signals/ })).toHaveAttribute('aria-expanded', 'true')
  })
})

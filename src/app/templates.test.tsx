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
    const fleet = await screen.findByRole('group', { name: 'Hosts' })
    await userEvent.click(within(fleet).getByRole('button', { name: /^sgp-pg-02: Critical/ }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'sgp-pg-02' })).toBeInTheDocument()
    expect(within(dialog).getByText('PostgreSQL is down')).toBeInTheDocument()
  })
})

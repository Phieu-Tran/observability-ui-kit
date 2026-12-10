import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Changelog } from './changelog/component'
import { ChatThread, ConversationList, type ThreadMessage } from './chat-thread/component'
import { CommandPalette } from './command-palette/component'
import { Faq } from './faq/component'
import { MailList } from './mail-list/component'
import { CallToAction, FeatureGrid, Hero } from './marketing-sections/component'
import { CookieBanner, TrialBanner } from './notice-banners/component'
import { OnboardingChecklist } from './onboarding-checklist/component'
import { ProfileHeader } from './profile-header/component'
import { highlight, SearchResults } from './search-results/component'
import { UserGrid } from './user-grid/component'

describe('content blocks', () => {
  it('ProfileHeader makes the name the page heading', () => {
    render(<ProfileHeader name="Duc Nguyen" initials="DN" meta={['Payments engineer']} actions={<button>Follow</button>} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Duc Nguyen' })).toBeInTheDocument()
    expect(screen.getByText('Payments engineer')).toBeInTheDocument()
  })

  it('UserGrid is a named list with linked names and presence in words', () => {
    render(<UserGrid aria-label="Team" users={[{ id: 'a', name: 'Mai Tran', initials: 'MT', presence: 'online', href: '/users/a' }]} />)
    const list = screen.getByRole('list', { name: 'Team' })
    expect(within(list).getByRole('link', { name: 'Mai Tran' })).toHaveAttribute('href', '/users/a')
    expect(within(list).getByText(/online/i)).toBeInTheDocument()
  })

  it('Faq searches questions and answers', async () => {
    const user = userEvent.setup()
    render(
      <Faq
        searchable
        sections={[
          { id: 'a', title: 'Billing', items: [{ question: 'How does pricing work?', answer: 'Per seat.' }] },
          { id: 'b', title: 'Data', items: [{ question: 'Where is data stored?', answer: 'In Singapore or Frankfurt.' }] },
        ]}
      />,
    )
    expect(screen.getByText('2 questions in 2 topics')).toBeInTheDocument()
    await user.type(screen.getByRole('searchbox', { name: 'Search questions' }), 'frankfurt')
    expect(screen.getByText('1 matching question')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Billing' })).not.toBeInTheDocument()
  })

  it('Changelog gives every release an anchor and a heading', () => {
    render(<Changelog releases={[{ version: '2.14.0', date: 'Dec 9', kind: 'latest', notes: ['Live logs'] }]} />)
    const section = screen.getByRole('region', { name: 'v2.14.0' })
    expect(section).toHaveAttribute('id', 'v2-14-0')
    expect(within(section).getByText('latest')).toBeInTheDocument()
  })

  it('ChatThread sends on Enter and lists conversations', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    function Harness() {
      const [draft, setDraft] = useState('')
      const [messages, setMessages] = useState<ThreadMessage[]>([{ id: '1', body: 'Hi', time: new Date('2026-12-10T09:00:00') }])
      return (
        <>
          <ConversationList items={[{ id: 'duc', name: 'Duc', initials: 'D', unread: 2 }]} activeId="duc" onSelect={onSelect} />
          <ChatThread title="Duc" initials="D" me={{ name: 'Mai', initials: 'M' }} messages={messages} draft={draft} onDraftChange={setDraft} onSend={(t) => { setMessages((l) => [...l, { id: '2', mine: true, body: t, time: new Date('2026-12-10T09:01:00') }]); setDraft('') }} />
        </>
      )
    }
    render(<Harness />)
    expect(screen.getByRole('option', { name: /Duc, 2 unread/ })).toBeInTheDocument()
    await user.type(screen.getByRole('textbox', { name: 'Message Duc' }), 'On it{Enter}')
    expect(within(screen.getByRole('list', { name: 'Messages with Duc' })).getByText('On it')).toBeInTheDocument()
  })

  it('MailList names unread items and reports the selection', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<MailList items={[{ id: 'm1', from: 'Duc', initials: 'D', subject: 'Review?', time: '9:42', unread: true }, { id: 'm2', from: 'Linh', initials: 'L', subject: 'Postmortem', time: 'Mon' }]} selectedId="m2" onSelect={onSelect} />)
    await user.click(screen.getByRole('option', { name: 'Unread, Duc: Review?, 9:42' }))
    expect(onSelect).toHaveBeenCalledWith('m1')
  })

  it('SearchResults marks the query and filters by kind', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [type, setType] = useState('all')
      return (
        <SearchResults
          query="checkout"
          results={[
            { id: '1', type: 'service', title: 'checkout', href: '#a' },
            { id: '2', type: 'incident', title: 'Checkout latency', href: '#b' },
          ]}
          types={[{ id: 'service', label: 'Services' }, { id: 'incident', label: 'Incidents' }]}
          activeType={type}
          onTypeChange={setType}
        />
      )
    }
    render(<Harness />)
    expect(screen.getByText('2 results for “checkout”')).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /Incidents/ }))
    expect(screen.getByText('1 result for “checkout”')).toBeInTheDocument()
    const { container } = render(<p>{highlight('Checkout latency', 'checkout')}</p>)
    expect(container.querySelector('mark')).toHaveTextContent('Checkout')
  })

  it('CommandPalette offers "See all results" for the query', async () => {
    const user = userEvent.setup()
    const onSeeAll = vi.fn()
    render(<CommandPalette shortcut={false} items={[{ id: 'a', label: 'Logs' }]} onSelect={() => {}} onSeeAll={onSeeAll} />)
    await user.click(screen.getByRole('button', { name: /Search/ }))
    await user.type(screen.getByRole('searchbox'), 'billing')
    await user.click(screen.getByRole('option', { name: /See all results for .billing./ }))
    expect(onSeeAll).toHaveBeenCalledWith('billing')
  })
})

describe('marketing and notices', () => {
  it('Hero holds the h1; sections are named by their headings', () => {
    render(
      <>
        <Hero title="Know what broke" />
        <FeatureGrid title="Everything on call needs" features={[{ icon: <span />, title: 'Logs', text: 'Search them' }]} />
        <CallToAction title="Start today" actions={<button>Start free</button>} />
      </>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Know what broke' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Everything on call needs' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Start today' })).toBeInTheDocument()
  })

  it('CookieBanner offers both choices with equal weight', async () => {
    const user = userEvent.setup()
    const reject = vi.fn()
    render(<CookieBanner isOpen position="inline" onAcceptAll={() => {}} onRejectNonEssential={reject} />)
    expect(screen.getByRole('region', { name: 'Cookie consent' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reject non-essential' }))
    expect(reject).toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Accept all' })).toBeInTheDocument()
  })

  it('TrialBanner warns while days remain and explains the ended state', () => {
    const { rerender } = render(<TrialBanner state="ending" daysLeft={2} onChoosePlan={() => {}} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Your trial ends in 2 days.')
    rerender(<TrialBanner state="ended" onChoosePlan={() => {}} onExport={() => {}} />)
    expect(screen.getByText('Your trial has ended')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Export data' })).toBeInTheDocument()
  })

  it('OnboardingChecklist counts steps and offers hiding when complete', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [done, setDone] = useState(false)
      return <OnboardingChecklist steps={[{ id: 'a', label: 'Invite your team', done: true }, { id: 'b', label: 'Connect data', done }]} onToggle={(_, v) => setDone(v)} onDismiss={() => {}} />
    }
    render(<Harness />)
    expect(screen.getByText('1 of 2 steps complete')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Hide Get started' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: 'Connect data' }))
    expect(screen.getByRole('button', { name: 'Hide Get started' })).toBeInTheDocument()
  })
})

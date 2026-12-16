import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi as mock } from 'vitest'
import { Button } from '@heroui/react'
import { KitI18nProvider } from './_i18n/i18n'
import { ActionBar } from './action-bar/component'
import { Cell, CellGroup, CellSelect, CellSlider, CellSwitch } from './cell/component'
import { CheckboxCardGroup, RadioCardGroup } from './choice-cards/component'
import { EmojiPicker, ReactionBar, ReactionButton, emojiGroups, withTone } from './emoji-picker/component'
import { GeoMap } from './geo-map/component'
import { HoverCard, HoverCardBody } from './hover-card/component'
import { InlineSelect } from './inline-select/component'
import { ItemCard, ItemCardGroup } from './item-card/component'
import { KpiGroup } from './kpi-group/component'
import { NumberStepper } from './number-stepper/component'
import { NumberValue } from './number-value/component'
import { Widget } from './widget/component'

describe('NumberValue', () => {
  it('formats with Intl and keeps the final value readable while digits roll', () => {
    const { container, rerender } = render(<NumberValue value={1234.5} format={{ style: 'currency', currency: 'USD' }} />)
    expect(screen.getByText('$1,234.50')).toHaveClass('sr-only')
    // The visible digits are decorative columns; the real text is in one place only.
    expect(container.querySelector('[aria-hidden]')).toBeInTheDocument()
    rerender(<NumberValue value={99} animate={false} suffix="ms" />)
    expect(screen.getAllByText('99').length).toBeGreaterThan(0)
    expect(screen.getByText('ms')).toBeInTheDocument()
  })

  it('says No data for null, never 0, and hides the affixes', () => {
    render(<NumberValue value={null} suffix="ms" />)
    expect(screen.getByText('No data')).toBeInTheDocument()
    expect(screen.getByText('–')).toBeInTheDocument()
    expect(screen.queryByText('ms')).toBeNull()
  })

  it('follows the page locale', () => {
    render(
      <KitI18nProvider locale="vi-VN">
        <NumberValue value={1234.5} animate={false} />
      </KitI18nProvider>,
    )
    expect(screen.getAllByText('1.234,5').length).toBeGreaterThan(0)
  })
})

describe('ActionBar', () => {
  it('shows the count, clears with × and Escape, and is a named toolbar', async () => {
    const onClear = mock.fn()
    const { rerender } = render(
      <ActionBar isOpen count={3} onClear={onClear}>
        <Button size="sm">Archive</Button>
      </ActionBar>,
    )
    const bar = screen.getByRole('toolbar', { name: 'Actions for the selection' })
    expect(within(bar).getByText('3 selected')).toBeInTheDocument()
    await userEvent.click(within(bar).getByRole('button', { name: 'Clear selection' }))
    expect(onClear).toHaveBeenCalledTimes(1)
    fireEvent.keyDown(within(bar).getByRole('button', { name: 'Archive' }), { key: 'Escape' })
    expect(onClear).toHaveBeenCalledTimes(2)
    rerender(
      <ActionBar isOpen={false} count={0} onClear={onClear}>
        <Button size="sm">Archive</Button>
      </ActionBar>,
    )
    await act(() => new Promise((r) => setTimeout(r, 300)))
    expect(screen.queryByRole('toolbar')).toBeNull()
  })
})

describe('Cell', () => {
  it('groups rows under a named section; switch and link rows work as one control', async () => {
    const onChange = mock.fn()
    render(
      <CellGroup title="Display">
        <CellSwitch label="Compact tables" description="Smaller rows" onChange={onChange} />
        <Cell label="Profile" value="Mai Tran" href="/profile" />
        <CellSlider label="Text size" defaultValue={50} />
        <CellSelect label="Theme" defaultValue="dark" options={[{ id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark' }]} />
      </CellGroup>,
    )
    expect(screen.getByRole('region', { name: 'Display' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('switch', { name: /Compact tables/ }))
    expect(onChange).toHaveBeenCalledWith(true)
    expect(screen.getByRole('link', { name: /Profile/ })).toHaveAttribute('href', '/profile')
    expect(screen.getByRole('slider', { name: 'Text size' })).toHaveValue('50')
    expect(screen.getByRole('button', { name: /Theme/ })).toHaveTextContent('Dark')
  })
})

describe('Choice cards', () => {
  it('RadioCardGroup picks one card by its title', async () => {
    const onChange = mock.fn()
    render(<RadioCardGroup label="Plan" onChange={onChange} options={[{ id: 'free', title: 'Hobby' }, { id: 'team', title: 'Team', description: '10 projects' }]} />)
    expect(screen.getByRole('radiogroup', { name: 'Plan' })).toBeInTheDocument()
    await userEvent.click(screen.getByText('Team'))
    expect(onChange).toHaveBeenCalledWith('team')
    expect(screen.getByRole('radio', { name: /Team/ })).toBeChecked()
  })

  it('CheckboxCardGroup returns every picked id and skips disabled cards', async () => {
    const onChange = mock.fn()
    render(<CheckboxCardGroup label="Sources" defaultValue={['a']} onChange={onChange} options={[{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }, { id: 'c', title: 'C', isDisabled: true }]} />)
    await userEvent.click(screen.getByText('B'))
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b'])
    expect(screen.getByRole('checkbox', { name: 'C' })).toBeDisabled()
  })
})

describe('NumberStepper', () => {
  it('steps with the buttons and stops at the limits', async () => {
    const onChange = mock.fn()
    render(<NumberStepper label="Seats" defaultValue={2} minValue={1} maxValue={3} onChange={onChange} />)
    const plus = screen.getByRole('button', { name: /Increase/ })
    await userEvent.click(plus)
    expect(onChange).toHaveBeenLastCalledWith(3)
    expect(plus).toBeDisabled()
    expect(screen.getByRole('textbox', { name: 'Seats' })).toHaveValue('3')
  })
})

describe('InlineSelect', () => {
  it('is a button named by its label and value, valid inside a paragraph', async () => {
    const onChange = mock.fn()
    const { container } = render(
      <p>
        Errors in the <InlineSelect aria-label="Time range" defaultValue="1h" onChange={onChange} name="range" options={[{ id: '1h', label: 'last hour' }, { id: '24h', label: 'last day' }]} />
      </p>,
    )
    expect(container.querySelector('p div')).toBeNull()
    const trigger = screen.getByRole('button', { name: 'Time range last hour' })
    await userEvent.click(trigger)
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'last day' }))
    expect(onChange).toHaveBeenCalledWith('24h')
    expect(container.querySelector('input[type="hidden"][name="range"]')).toHaveValue('24h')
  })

  it('lists several picks the way the language does', () => {
    render(<InlineSelect aria-label="Services" selectionMode="multiple" defaultValue={['a', 'b']} options={[{ id: 'a', label: 'checkout' }, { id: 'b', label: 'payments' }]} />)
    expect(screen.getByRole('button', { name: 'Services checkout and payments' })).toBeInTheDocument()
  })
})

describe('ItemCard', () => {
  it('is one link over the card and keeps its own action separate', async () => {
    const onAction = mock.fn()
    render(
      <ItemCardGroup aria-label="Devices">
        <ItemCard title="Chrome on macOS" description="this device" href="/sessions/1" action={<Button onPress={onAction}>Sign out</Button>} />
      </ItemCardGroup>,
    )
    expect(screen.getByRole('list', { name: 'Devices' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Chrome on macOS' })).toHaveAttribute('href', '/sessions/1')
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(onAction).toHaveBeenCalled()
  })
})

describe('HoverCard', () => {
  it('opens on keyboard focus and closes with Escape', async () => {
    render(
      <HoverCard aria-label="Host summary" delay={0} content={<HoverCardBody title="sgp-pg-01" subtitle="10.0.0.1" />}>
        sgp-pg-01
      </HoverCard>,
    )
    await userEvent.tab()
    expect(await screen.findByRole('dialog', { name: 'Host summary' })).toHaveTextContent('10.0.0.1')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})

describe('EmojiPicker', () => {
  it('has the full set with tones and finds emoji by name, best match first', async () => {
    const all = emojiGroups().flatMap((g) => g.emojis)
    expect(all.length).toBeGreaterThan(1500)
    expect(withTone(all.find((e) => e.emoji === '👍')!, 3)).toBe('👍🏽')
    const onSelect = mock.fn()
    render(<EmojiPicker onSelect={onSelect} recentKey={false} />)
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search emoji' }), 'fire')
    const results = screen.getByRole('region', { name: 'Search results' })
    const first = within(results).getAllByRole('button')[0]
    expect(first).toHaveAccessibleName('fire')
    await userEvent.click(first)
    expect(onSelect).toHaveBeenCalledWith('🔥', expect.objectContaining({ name: 'fire' }))
  })

  it('reactions say the count and whether you reacted', async () => {
    const onReact = mock.fn()
    render(<ReactionBar reactions={[{ emoji: '👍', count: 3, mine: true }, { emoji: '🎉', count: 1 }]} onReact={onReact} />)
    expect(screen.getByRole('button', { name: '👍 3, including you' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: '🎉 1' }))
    expect(onReact).toHaveBeenCalledWith('🎉')
    expect(screen.getByRole('button', { name: 'Add reaction' })).toBeInTheDocument()
  })

  it('a read-only reaction shows its count but does nothing', async () => {
    const onChange = mock.fn()
    render(<ReactionButton emoji="👀" count={2} isReadOnly onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: '👀 2' }))
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('Widget', () => {
  it('is a section named by its title, with loading, empty and error states', async () => {
    const onRetry = mock.fn()
    const { rerender } = render(
      <Widget title="Disk" status="loading">
        <p>72%</p>
      </Widget>,
    )
    expect(screen.getByRole('region', { name: 'Disk' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByText('72%')).toBeNull()
    rerender(
      <Widget title="Disk" status="empty">
        <p>72%</p>
      </Widget>,
    )
    expect(screen.getByText('No data to show.')).toBeInTheDocument()
    rerender(
      <Widget title="Disk" status="error" onRetry={onRetry}>
        <p>72%</p>
      </Widget>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load this panel.')
    await userEvent.click(screen.getByRole('button', { name: /Retry/ }))
    expect(onRetry).toHaveBeenCalled()
    rerender(
      <Widget title="Disk" legend={[{ label: 'used', color: 0 }]}>
        <p>72%</p>
      </Widget>,
    )
    expect(screen.getByText('72%')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Legend' })).toHaveTextContent('used')
  })
})

describe('KpiGroup', () => {
  it('pairs labels and values in a description list and says the tone in words', () => {
    render(
      <KpiGroup
        items={[
          { id: 'up', label: 'Hosts up', value: 47, of: 48, tone: 'warning' },
          { id: 'lat', label: 'Latency', value: null, suffix: 'ms' },
          { id: 'ver', label: 'Version', value: 'v2.4' },
        ]}
      />,
    )
    const terms = screen.getAllByRole('term')
    expect(terms).toHaveLength(3)
    expect(terms[0]).toHaveTextContent('Hosts up, Warning')
    expect(screen.getAllByRole('definition')[0]).toHaveTextContent('/ 48')
    expect(screen.getByText('No data')).toBeInTheDocument()
    expect(screen.getByText('v2.4')).toBeInTheDocument()
  })
})

describe('GeoMap', () => {
  it('lists places as buttons named with their status, and reports presses', async () => {
    const onPress = mock.fn()
    render(
      <GeoMap
        aria-label="Probes"
        markers={[
          { id: 'sgp', label: 'Singapore', lat: 1.35, lon: 103.8, status: '18 of 18 OK' },
          { id: 'fra', label: 'Frankfurt', lat: 50.1, lon: 8.7, tone: 'danger' },
        ]}
        arcs={[{ from: 'fra', to: 'sgp' }]}
        onMarkerPress={onPress}
        selectedId="sgp"
      />,
    )
    const map = screen.getByRole('group', { name: 'Probes' })
    expect(within(map).getByRole('button', { name: 'Singapore, 18 of 18 OK' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(within(map).getByRole('button', { name: 'Frankfurt, Problem' }))
    expect(onPress).toHaveBeenCalledWith(expect.objectContaining({ id: 'fra' }))
    // Land dots and the arc are one decorative SVG.
    expect(map.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(map.querySelectorAll('svg path')).toHaveLength(2)
  })

  it('fits the view to the markers and hides markers outside a box', () => {
    render(<GeoMap aria-label="EU" bounds={{ north: 60, south: 35, west: -10, east: 30 }} markers={[{ id: 'fra', label: 'Frankfurt', lat: 50.1, lon: 8.7 }, { id: 'sgp', label: 'Singapore', lat: 1.35, lon: 103.8 }]} />)
    expect(screen.getByRole('button', { name: 'Frankfurt' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Singapore' })).toBeNull()
  })
})

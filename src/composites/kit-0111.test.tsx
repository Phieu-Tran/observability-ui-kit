import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi as mock } from 'vitest'
import { KitI18nProvider } from './_i18n/i18n'
import { advanceReplay, formatReplayTime, SessionReplay, stripAnsi, type ReplayEvent } from './session-replay/component'
import { countBy, TopList } from './top-list/component'

const EVENTS: ReplayEvent[] = [
  { at: 1, type: 'input', prompt: '$', text: 'whoami' },
  { at: 1.5, type: 'output', text: '\u001b[32mdeploy\u001b[0m' },
  { at: 60, type: 'input', prompt: '$', text: 'sudo reboot', tone: 'danger', reason: 'Ran as root' },
]

describe('session replay helpers', () => {
  it('strips colour, cursor and title codes', () => {
    expect(stripAnsi('\u001b[1;31mred\u001b[0m\r\n\u001b]0;title\u0007ok')).toBe('red\nok')
  })

  it('formats minutes and hours, never NaN', () => {
    expect(formatReplayTime(65)).toBe('1:05')
    expect(formatReplayTime(3725)).toBe('1:02:05')
    expect(formatReplayTime(Number.NaN)).toBe('0:00')
  })

  it('skips long pauses only, and stops at the end', () => {
    const times = [1, 1.5, 60]
    expect(advanceReplay(2.4, 0.2, times, 70, 3)).toBe(59.5)
    expect(advanceReplay(2.4, 0.2, times, 70, null)).toBeCloseTo(2.6)
    expect(advanceReplay(1, 0.1, times, 70, 3)).toBeCloseTo(1.1)
    expect(advanceReplay(69.9, 5, times, 70, null)).toBe(70)
  })
})

describe('SessionReplay', () => {
  afterEach(() => mock.useRealTimers())

  it('a command jumps the screen to the moment it ran', async () => {
    render(<SessionReplay title="SSH on web-01" events={EVENTS} duration={62} />)
    const view = screen.getByRole('region', { name: 'Session screen' })
    expect(within(view).queryByText('whoami')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: /sudo reboot/ }))
    expect(within(view).getByText('sudo reboot')).toBeInTheDocument()
    expect(within(view).getByText('deploy')).toBeInTheDocument()
    expect(screen.getByText('1:00 / 1:02')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sudo reboot/ })).toHaveAttribute('aria-current', 'step')
    // The reason is in words, not only a colour.
    expect(screen.getByText('Ran as root')).toBeInTheDocument()
  })

  it('searches the commands', async () => {
    render(<SessionReplay title="SSH on web-01" events={EVENTS} />)
    await userEvent.type(screen.getByRole('searchbox'), 'reboot')
    expect(screen.queryByRole('button', { name: /whoami/ })).toBeNull()
    expect(screen.getByRole('button', { name: /sudo reboot/ })).toBeInTheDocument()
  })

  it('plays, stops at the end, and reports the first play once', () => {
    mock.useFakeTimers()
    const onFirstPlay = mock.fn()
    render(<SessionReplay title="SSH on web-01" events={EVENTS} duration={62} onFirstPlay={onFirstPlay} />)
    const root = screen.getByRole('group', { name: 'SSH on web-01' })
    fireEvent.keyDown(root, { key: ' ' })
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument()
    act(() => mock.advanceTimersByTime(10_000))
    // The 58 second pause was skipped, so ten seconds are enough to reach the end.
    expect(screen.getByText('1:02 / 1:02')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument()
    fireEvent.keyDown(root, { key: ' ' })
    expect(onFirstPlay).toHaveBeenCalledTimes(1)
  })
})

describe('TopList', () => {
  const rows = ['a', 'b', 'a', 'c', undefined, 'a', 'b']

  it('countBy counts highest first and leaves out missing values', () => {
    expect(countBy(rows, (x) => x).map((x) => [x.id, x.value])).toEqual([['a', 3], ['b', 2], ['c', 1]])
  })

  it('keeps a selected value visible below the limit and reports presses', async () => {
    const onSelect = mock.fn()
    render(<TopList aria-label="Paths" items={countBy(rows, (x) => x)} limit={1} selectedId="c" onSelect={onSelect} />)
    const list = screen.getByRole('list', { name: 'Paths' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)
    expect(within(list).getByRole('button', { name: /^c/ })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(within(list).getByRole('button', { name: /^a/ }))
    expect(onSelect).toHaveBeenCalledWith('a')
  })

  it('shares follow the given total and the page locale', () => {
    render(
      <KitI18nProvider locale="vi-VN">
        <TopList aria-label="Paths" items={[{ id: 'a', label: 'a', value: 1500 }]} total={3000} />
      </KitI18nProvider>,
    )
    expect(screen.getByText('1.500')).toBeInTheDocument()
    expect(screen.getByText('50%')).toBeInTheDocument()
  })
})

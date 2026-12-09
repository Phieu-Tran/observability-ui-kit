import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AppShell } from './app-shell/component'
import { Banner } from './banner/component'
import { BackTop, FloatButton } from './float-button/component'
import { BarChart } from './bar-chart/component'
import { ChartLegend } from './chart-legend/component'
import { CodeBlock } from './code-block/component'
import { DescriptionList } from './description-list/component'
import { DonutChart } from './donut-chart/component'
import { Dropzone } from './dropzone/component'
import { LineChart } from './line-chart/component'
import { List } from './list/component'
import { PasswordStrength, scorePassword } from './password-strength/component'
import { PhoneInput } from './phone-input/component'
import { Popconfirm } from './popconfirm/component'
import { RadialGauge } from './radial-gauge/component'
import { Rating } from './rating/component'
import { Result } from './result/component'
import { SideNav } from './side-nav/component'
import { Sparkline } from './sparkline/component'
import { Grid, Stack } from './stack-grid/component'
import { Statistic } from './statistic/component'
import { StatusDot } from './status-dot/component'
import { Steps } from './steps/component'
import { ThemeSwitcher } from './theme-switcher/component'
import { Timeline } from './timeline/component'
import { Trending } from './trending/component'
import { Tree } from './tree/component'
import { Button } from '@heroui/react'

describe('Trending', () => {
  it('announces direction in words and colors by meaning', () => {
    const { rerender } = render(<Trending value={12.4} />)
    expect(screen.getByText('up 12.4 percent').parentElement).toHaveClass('text-success')
    rerender(<Trending value={12.4} invert />)
    expect(screen.getByText('up 12.4 percent').parentElement).toHaveClass('text-danger')
    rerender(<Trending value={0} />)
    expect(screen.getByText('no change').parentElement).toHaveClass('text-muted')
  })
})

describe('Statistic', () => {
  it('formats numbers with Intl and shows trend', () => {
    render(<Statistic label="Revenue" value={1234.5} format={{ style: 'currency', currency: 'USD' }} locale="en-US" trend={-3} />)
    expect(screen.getByText('$1,234.50')).toBeInTheDocument()
    expect(screen.getByText('down 3.0 percent')).toBeInTheDocument()
  })
  it('shows a skeleton while loading', () => {
    render(<Statistic label="Users" value={5} loading />)
    expect(screen.queryByText('5')).not.toBeInTheDocument()
  })
})

describe('Steps', () => {
  const items = [{ title: 'Account' }, { title: 'Workspace' }, { title: 'Done' }]
  it('marks completed, current and waiting steps', () => {
    render(<Steps items={items} current={1} />)
    expect(screen.getByLabelText('Account, completed')).toBeInTheDocument()
    expect(screen.getByLabelText('Workspace, current').closest('li')).toHaveAttribute('aria-current', 'step')
    expect(screen.getByLabelText('Done, not started')).toBeInTheDocument()
  })
  it('navigates when clickable', async () => {
    const onChange = vi.fn()
    render(<Steps items={items} current={0} onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Done, not started' }))
    expect(onChange).toHaveBeenCalledWith(2)
  })
})

describe('Timeline', () => {
  it('renders events in order with a pending item', () => {
    render(<Timeline items={[{ id: 'a', title: 'Placed' }, { id: 'b', title: 'Shipped' }]} pending="Waiting" />)
    const items = within(screen.getByRole('list', { name: 'Timeline' })).getAllByRole('listitem')
    expect(items.map((i) => i.textContent)).toEqual(['Placed', 'Shipped', 'Waiting'])
  })
  it('reverses order', () => {
    render(<Timeline reverse items={[{ id: 'a', title: 'First' }, { id: 'b', title: 'Second' }]} />)
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Second')
  })
})

describe('DescriptionList', () => {
  it('pairs terms and details semantically', () => {
    render(<DescriptionList items={[{ label: 'Plan', value: 'Business' }]} />)
    expect(screen.getByText('Plan').tagName).toBe('DT')
    expect(screen.getByText('Business').tagName).toBe('DD')
  })
})

describe('Result', () => {
  it('uses alert role for errors and status otherwise', () => {
    const { rerender } = render(<Result status="error" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
    rerender(<Result status="404" />)
    expect(screen.getByRole('status')).toHaveTextContent('Page not found')
  })
})

describe('List', () => {
  it('shows items, empty content and loading state', () => {
    const { rerender } = render(<List aria-label="People" items={[{ id: '1', title: 'Mai' }]} />)
    expect(screen.getByText('Mai')).toBeInTheDocument()
    rerender(<List aria-label="People" items={[]} emptyContent="Nobody here" />)
    expect(screen.getByText('Nobody here')).toBeInTheDocument()
    rerender(<List aria-label="People" items={[]} loading />)
    expect(screen.getByLabelText('People')).toHaveAttribute('aria-busy', 'true')
  })
})

describe('StatusDot', () => {
  it('always exposes a text label', () => {
    render(<StatusDot status="busy" label={null} />)
    expect(screen.getByRole('status', { name: 'Busy' })).toBeInTheDocument()
  })
})

describe('Stack / Grid', () => {
  it('maps props to layout classes', () => {
    render(
      <>
        <Stack data-testid="s" direction="row" gap="lg" />
        <Grid data-testid="g" cols={{ base: 1, md: 3 }} />
      </>,
    )
    expect(screen.getByTestId('s')).toHaveClass('flex-row', 'gap-6')
    expect(screen.getByTestId('g')).toHaveClass('grid-cols-1', 'md:grid-cols-3')
  })
})

describe('SideNav', () => {
  it('marks the active item and opens its parent group', () => {
    render(<SideNav sections={[{ items: [{ id: 'shop', label: 'Shop', children: [{ id: 'orders', label: 'Orders', href: '#' }] }] }]} activeId="orders" />)
    expect(screen.getByRole('link', { name: 'Orders' })).toHaveAttribute('aria-current', 'page')
  })
  it('keeps accessible names when collapsed', () => {
    render(<SideNav collapsed sections={[{ items: [{ id: 'home', label: 'Home', href: '#' }] }]} />)
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument()
  })
})

describe('ThemeSwitcher', () => {
  it('toggle variant flips between light and dark', async () => {
    render(<ThemeSwitcher variant="toggle" />)
    const btn = screen.getByRole('button', { name: /Switch to (dark|light) theme/ })
    const before = document.documentElement.classList.contains('dark')
    await userEvent.click(btn)
    expect(document.documentElement.classList.contains('dark')).toBe(!before)
  })
})

describe('Rating', () => {
  it('is a radio group that changes with clicks and arrow keys', async () => {
    const onChange = vi.fn()
    render(<Rating label="Score" defaultValue={2} onChange={onChange} />)
    const group = screen.getByRole('radiogroup', { name: 'Score' })
    await userEvent.click(within(group).getByRole('radio', { name: '4 stars' }))
    expect(onChange).toHaveBeenLastCalledWith(4)
    fireEvent.keyDown(group, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith(5)
  })
  it('read-only announces the value', () => {
    render(<Rating readOnly value={4} />)
    expect(screen.getByRole('img', { name: 'Rating: 4 out of 5' })).toBeInTheDocument()
  })
})

describe('Tree', () => {
  const items = [{ id: 'team', label: 'Team', children: [{ id: 'read', label: 'Read' }, { id: 'write', label: 'Write' }] }]
  it('propagates checks to parents as mixed / checked', async () => {
    const onSel = vi.fn()
    render(<Tree aria-label="Perms" items={items} selectionMode="multiple" defaultExpandedKeys={['team']} onSelectionChange={onSel} />)
    await userEvent.click(screen.getByText('Read'))
    expect(onSel).toHaveBeenLastCalledWith(new Set(['read']))
    expect(screen.getByRole('treeitem', { name: 'Team' })).toHaveAttribute('aria-checked', 'mixed')
    await userEvent.click(screen.getByText('Team'))
    expect(onSel).toHaveBeenLastCalledWith(new Set(['read', 'write']))
  })
  it('expands with the keyboard', () => {
    render(<Tree aria-label="Files" items={items} />)
    const team = screen.getByRole('treeitem', { name: 'Team' })
    expect(team).toHaveAttribute('aria-expanded', 'false')
    fireEvent.keyDown(team, { key: 'ArrowRight' })
    expect(team).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('treeitem', { name: 'Write' })).toBeInTheDocument()
  })
})

describe('PasswordStrength', () => {
  it('scores rules', () => {
    expect(scorePassword('')).toBe(0)
    expect(scorePassword('abc')).toBe(0)
    expect(scorePassword('Correct-Horse-9')).toBe(4)
  })
  it('lists rule state in words', async () => {
    render(<PasswordStrength />)
    await userEvent.type(screen.getByLabelText('Password'), 'abcdefghijkL1')
    expect(screen.getByText('At least 12 characters').parentElement).toHaveTextContent('(met)')
    expect(screen.getByText('A symbol').parentElement).toHaveTextContent('(not met)')
  })
})

describe('PhoneInput', () => {
  it('emits E.164 and drops a leading 0', async () => {
    const onChange = vi.fn()
    render(<PhoneInput onChange={onChange} />)
    await userEvent.type(screen.getByLabelText('Phone number'), '0912345678')
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ e164: '+84912345678' }))
  })
})

describe('Popconfirm', () => {
  it('waits for async confirm, then closes', async () => {
    let resolve!: () => void
    const onConfirm = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    render(
      <Popconfirm title="Delete?" onConfirm={onConfirm}>
        <Button>Delete</Button>
      </Popconfirm>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm' }))
    expect(onConfirm).toHaveBeenCalled()
    await act(async () => resolve())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('Dropzone', () => {
  it('accepts matching files and rejects others with a reason', () => {
    const onFiles = vi.fn()
    const onReject = vi.fn()
    render(<Dropzone accept="image/*" maxSize={1000} onFiles={onFiles} onReject={onReject} />)
    const ok = new File(['x'], 'a.png', { type: 'image/png' })
    const big = new File(['x'.repeat(2000)], 'b.png', { type: 'image/png' })
    const pdf = new File(['x'], 'c.pdf', { type: 'application/pdf' })
    fireEvent.drop(screen.getByTestId('dropzone'), { dataTransfer: { files: [ok, big, pdf] } })
    expect(onFiles).toHaveBeenCalledWith([ok])
    expect(onReject.mock.calls[0][0].map((r: { reason: string }) => r.reason)).toEqual(['Larger than 1000 B', 'File type not allowed'])
  })
})

describe('Banner', () => {
  it('can be dismissed', async () => {
    const onDismiss = vi.fn()
    render(<Banner dismissible onDismiss={onDismiss}>Hello</Banner>)
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(screen.queryByText('Hello')).not.toBeInTheDocument()
    expect(onDismiss).toHaveBeenCalled()
  })
})

describe('CodeBlock', () => {
  it('renders line numbers outside the text', () => {
    render(<CodeBlock code={'a\nb'} showLineNumbers title="x.ts" />)
    expect(screen.getByText('a')).toBeInTheDocument()
    expect(screen.getByText('2')).toHaveAttribute('aria-hidden')
  })
})

describe('charts', () => {
  it('Sparkline summarises the trend', () => {
    render(<Sparkline data={[1, 5, 3]} />)
    expect(screen.getByRole('img', { name: 'Trend from 1 to 3' })).toBeInTheDocument()
  })

  it('LineChart switches to a data table', async () => {
    render(<LineChart title="Latency" labels={['a', 'b']} series={[{ id: 'p50', name: 'p50', data: [1, 2] }, { id: 'p95', name: 'p95', data: [3, 4] }]} />)
    expect(screen.getByRole('img', { name: 'Latency: p50, p95' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Show data table' }))
    const table = screen.getByRole('grid', { name: 'Latency data' })
    expect(within(table).getAllByRole('row')).toHaveLength(3)
  })

  it('LineChart legend hides a series but never the last one', async () => {
    render(<LineChart title="L" labels={['a', 'b']} series={[{ id: 'x', name: 'X', data: [1, 2] }, { id: 'y', name: 'Y', data: [3, 4] }]} />)
    await userEvent.click(screen.getByRole('button', { name: 'X' }))
    expect(screen.getByRole('img', { name: 'L: Y' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Y' }))
    expect(screen.getByRole('img', { name: 'L: Y' })).toBeInTheDocument()
  })

  it('BarChart table lists every category', async () => {
    render(<BarChart title="Sales" categories={['Q1', 'Q2', 'Q3']} series={[{ id: 's', name: 'Sales', data: [1, 2, 3] }]} />)
    await userEvent.click(screen.getByRole('button', { name: 'Show data table' }))
    expect(within(screen.getByRole('grid')).getAllByRole('row')).toHaveLength(4)
  })

  it('DonutChart labels every share', () => {
    render(<DonutChart title="Mix" segments={[{ id: 'a', label: 'A', value: 3 }, { id: 'b', label: 'B', value: 1 }]} />)
    expect(screen.getByRole('img', { name: 'Mix: A 75.0%, B 25.0%' })).toBeInTheDocument()
  })

  it('Sparkline fills its parent when width is 100%', () => {
    render(<Sparkline data={[0.93, 0.95, 0.94]} width="100%" aria-label="Apdex" />)
    expect(screen.getByRole('img', { name: 'Apdex' })).toHaveStyle({ width: '100%' })
  })

  it('LineChart keeps a dashed comparison series in the legend and the table', async () => {
    render(
      <LineChart
        title="Revenue"
        area
        labels={['a', 'b']}
        series={[
          { id: 'now', name: 'This period', data: [3, 4] },
          { id: 'prev', name: 'Previous period', data: [2, 3], dashed: true },
        ]}
      />,
    )
    expect(screen.getByRole('img', { name: 'Revenue: This period, Previous period' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous period' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Show data table' }))
    expect(within(screen.getByRole('grid')).getByRole('columnheader', { name: 'Previous period' })).toBeInTheDocument()
  })

  it('RadialGauge names its value and inverts the scale for "lower is better"', () => {
    render(
      <>
        <RadialGauge value={0.94} max={1} label="Apdex" valueLabel="0.94" />
        <RadialGauge value={88} invert label="Disk" />
      </>,
    )
    expect(screen.getByRole('img', { name: 'Apdex: 94%' })).toBeInTheDocument()
    expect(screen.getByText('0.94')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Disk: 88%' })).toBeInTheDocument()
    expect(screen.getByText('88%')).toBeInTheDocument()
  })

  it('ChartLegend toggles are buttons with aria-pressed', async () => {
    const onToggle = vi.fn()
    render(<ChartLegend items={[{ id: 'a', name: 'A', color: 'red' }]} hidden={new Set(['a'])} onToggle={onToggle} />)
    const b = screen.getByRole('button', { name: 'A' })
    expect(b).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(b)
    expect(onToggle).toHaveBeenCalledWith('a')
  })
})

describe('AppShell', () => {
  it('renders landmarks and a fold toggle', async () => {
    render(
      <AppShell sidebar={({ collapsed }) => <span>{collapsed ? 'icons' : 'full nav'}</span>} header={<span>Head</span>} footer="Foot">
        <p>Body</p>
      </AppShell>,
    )
    expect(screen.getByRole('main')).toHaveTextContent('Body')
    expect(screen.getByRole('complementary', { name: 'Sidebar' })).toHaveTextContent('full nav')
    const fold = screen.getByRole('button', { name: 'Collapse sidebar' })
    await userEvent.click(fold)
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('complementary', { name: 'Sidebar' })).toHaveTextContent('icons')
  })
})

describe('FloatButton / BackTop', () => {
  it('FloatButton is a labelled icon button', () => {
    render(<FloatButton icon={<span />} label="Create" />)
    expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument()
  })
  it('BackTop appears only after scrolling past the threshold', () => {
    const box = document.createElement('div')
    document.body.appendChild(box)
    render(<BackTop threshold={100} target={() => box} />)
    expect(screen.queryByRole('button', { name: 'Back to top' })).not.toBeInTheDocument()
    box.scrollTop = 150
    fireEvent.scroll(box)
    expect(screen.getByRole('button', { name: 'Back to top' })).toBeInTheDocument()
  })
})

import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { ActivityFeed } from './activity-feed/component'
import { ChartCard } from './chart-card/component'
import { CommandPalette, norm } from './command-palette/component'
import { DataTable, pageList } from './data-table/component'
import { EmptyBlock } from './empty-block/component'
import { DashboardBoard } from './dashboard-board/component'
import { EntityDrawer } from './entity-drawer/component'
import { FilterBar } from './filter-bar/component'
import { NotificationMenu, UserMenu } from './header-menus/component'
import { KanbanBoard, moveCard } from './kanban-board/component'
import { Navbar } from './navbar/component'
import { PageHeader } from './page-header/component'
import { StatsRow } from './stats-row/component'
import { TaskList, type TaskListItem } from './task-list/component'

describe('page frame blocks', () => {
  it('PageHeader renders the page h1 and actions', () => {
    render(<PageHeader pretitle="Admin" title="Users" actions={<button>Invite</button>} breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Users' }]} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Users' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Invite' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument()
  })

  it('Navbar marks the current page and folds links into a menu', async () => {
    const user = userEvent.setup()
    render(<Navbar brand="Acme" links={[{ href: '/a', label: 'Product' }, { href: '/b', label: 'Pricing' }]} current="/b" skipTo="main" />)
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main')
    const pricing = screen.getAllByRole('link', { name: 'Pricing' })[0]
    expect(pricing).toHaveAttribute('aria-current', 'page')
    const toggle = screen.getByRole('button', { name: 'Open menu' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('link', { name: 'Product' })).toHaveLength(2)
  })

  it('CommandPalette matches without accents and returns the chosen item', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<CommandPalette items={[{ id: 'mai', label: 'Mai Trần', hint: 'User' }, { id: 'logs', label: 'Logs', hint: 'Page' }]} onSelect={onSelect} />)
    await user.click(screen.getByRole('button', { name: /Search/ }))
    await user.type(screen.getByRole('searchbox'), 'tran')
    const list = screen.getByRole('listbox', { name: 'Results' })
    expect(within(list).getAllByRole('option')).toHaveLength(1)
    await user.click(within(list).getByRole('option', { name: /Mai/ }))
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'mai' }))
  })

  it('CommandPalette: arrow keys and Enter work from the search field', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<CommandPalette items={[{ id: 'hosts', label: 'Hosts' }, { id: 'hcm', label: 'Host HCM' }, { id: 'logs', label: 'Logs' }]} onSelect={onSelect} />)
    await user.click(screen.getByRole('button', { name: /Search/ }))
    await user.type(screen.getByRole('searchbox'), 'host')
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'hcm' }))
  })

  it('CommandPalette search folds đ and accents and keeps every script', () => {
    expect(norm('Đà Nẵng')).toBe(norm('da nang'))
    expect(norm('Mai Trần')).toBe('maitran')
    expect(norm('東京 タワー')).toBe('東京タワー')
    expect(norm('Москва')).toBe('москва')
  })

  it('NotificationMenu names the unread count; UserMenu is named by the person', () => {
    render(
      <>
        <NotificationMenu items={[{ id: '1', title: 'A', unread: true }, { id: '2', title: 'B', unread: true }, { id: '3', title: 'C' }]} onOpen={() => {}} />
        <UserMenu name="Mai Tran" detail="Owner" initials="MT" items={[{ id: 'out', label: 'Sign out', danger: true }]} onAction={() => {}} />
      </>,
    )
    expect(screen.getByRole('button', { name: 'Notifications, 2 unread' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Mai Tran/ })).toBeInTheDocument()
  })
})

describe('data blocks', () => {
  it('StatsRow formats numbers and shows the trend', () => {
    render(<StatsRow locale="en-US" items={[{ id: 'r', label: 'Revenue', value: 1200, format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }, trend: 8.1 }, { id: 'c', label: 'Cycle', value: 38, suffix: 'days' }]} />)
    const row = screen.getByRole('region', { name: 'Key figures' })
    expect(row).toHaveTextContent('$1,200')
    expect(row).toHaveTextContent('8.1%')
    expect(row).toHaveTextContent('38days')
  })

  it('ChartCard reports the chosen metric', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <ChartCard title="Traffic" metrics={{ options: [{ id: 'v', label: 'Visitors' }, { id: 's', label: 'Sign-ups' }], value: 'v', onChange }}>
        <p>chart</p>
      </ChartCard>,
    )
    await user.click(screen.getByRole('radio', { name: 'Sign-ups' }))
    expect(onChange).toHaveBeenCalledWith('s')
  })

  it('pageList keeps the first, last and neighbours with gaps', () => {
    expect(pageList(1, 5)).toEqual([1, 2, 3, 4, 5])
    expect(pageList(6, 12)).toEqual([1, 'gap', 5, 6, 7, 'gap', 12])
    expect(pageList(1, 12)).toEqual([1, 2, 'gap', 12])
  })

  it('DataTable sorts, pages and shows bulk actions for the selection', async () => {
    const user = userEvent.setup()
    const rows = Array.from({ length: 12 }, (_, i) => ({ id: `r${i}`, name: `Person ${String.fromCharCode(76 - i)}`, n: i }))
    render(
      <DataTable
        aria-label="People"
        rows={rows}
        getRowId={(r) => r.id}
        getRowLabel={(r) => r.name}
        columns={[{ id: 'name', header: 'Name', cell: (r) => r.name, sortValue: (r) => r.name }]}
        defaultSort={{ column: 'name', direction: 'ascending' }}
        pageSize={5}
        selectable
        bulkActions={(ids) => <span>Acting on {ids.length}</span>}
      />,
    )
    const grid = screen.getByRole('grid', { name: 'People' })
    expect(within(grid).getAllByRole('row')[1]).toHaveTextContent('Person A')
    expect(screen.getByText('Showing 1–5 of 12')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Page 3' }))
    expect(screen.getByText('Showing 11–12 of 12')).toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: /Select Person K/ }))
    expect(screen.getByRole('toolbar', { name: 'Bulk actions' })).toHaveTextContent('1 selected')
  })

  it('DataTable bulkBar="floating" moves the bulk actions into a floating ActionBar', async () => {
    const user = userEvent.setup()
    const rows = [
      { id: 'a', name: 'Ana' },
      { id: 'b', name: 'Bao' },
    ]
    render(
      <DataTable
        aria-label="People"
        rows={rows}
        getRowId={(r) => r.id}
        getRowLabel={(r) => r.name}
        columns={[{ id: 'name', header: 'Name', cell: (r) => r.name }]}
        selectable
        bulkBar="floating"
        bulkActions={(ids, clear) => <button onClick={clear}>Archive {ids.length}</button>}
      />,
    )
    expect(screen.queryByRole('toolbar')).toBeNull()
    await user.click(screen.getByRole('checkbox', { name: /Select Ana/ }))
    await user.click(screen.getByRole('checkbox', { name: /Select Bao/ }))
    const bar = screen.getByRole('toolbar', { name: 'Bulk actions' })
    expect(bar).toHaveTextContent('2 selected')
    await user.click(within(bar).getByRole('button', { name: 'Clear selection' }))
    expect(screen.getByRole('checkbox', { name: /Select Ana/ })).not.toBeChecked()
  })

  it('FilterBar reports segments and clears', async () => {
    const user = userEvent.setup()
    const onClear = vi.fn()
    const onChange = vi.fn()
    render(<FilterBar segments={{ 'aria-label': 'Status', value: 'all', onChange, options: [{ id: 'all', label: 'All', count: 3 }, { id: 'active', label: 'Active', count: 2 }] }} isFiltered onClear={onClear} />)
    await user.click(screen.getByRole('radio', { name: /Active/ }))
    expect(onChange).toHaveBeenCalledWith('active')
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(onClear).toHaveBeenCalled()
  })

  it('ActivityFeed groups by day and reads as sentences', () => {
    render(
      <ActivityFeed
        items={[
          { id: '1', day: 'Today', actor: { name: 'Duc', initials: 'D' }, action: 'deployed', target: 'v2', time: 'now' },
          { id: '2', day: 'Yesterday', actor: { name: 'Mai', initials: 'M' }, action: 'invited', target: 'Emma', time: '18:20' },
        ]}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Yesterday' })).toBeInTheDocument()
    expect(screen.getByText('deployed').closest('p')).toHaveTextContent('Duc deployed v2')
  })

  it('TaskList toggles and adds tasks', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [items, setItems] = useState<TaskListItem[]>([{ id: 'a', title: 'Write postmortem', due: 'Dec 8', overdue: true }])
      return <TaskList items={items} onToggle={(id, done) => setItems((l) => l.map((t) => (t.id === id ? { ...t, done } : t)))} onAdd={(title) => setItems((l) => [...l, { id: 'b', title }])} />
    }
    render(<Harness />)
    expect(screen.getByText('Overdue · Dec 8')).toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: 'Write postmortem' }))
    expect(screen.getByRole('checkbox', { name: 'Write postmortem' })).toBeChecked()
    await user.type(screen.getByRole('textbox', { name: 'Add a task' }), 'Rotate keys{Enter}')
    expect(screen.getByRole('checkbox', { name: 'Rotate keys' })).toBeInTheDocument()
  })

  it('KanbanBoard moves a card with its menu', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [cards, setCards] = useState([{ id: 'c1', title: 'Fix cache', col: 'todo' }])
      return (
        <KanbanBoard
          columns={[{ id: 'todo', title: 'To do' }, { id: 'done', title: 'Done' }]}
          items={cards}
          getId={(c) => c.id}
          getColumn={(c) => c.col}
          getTitle={(c) => c.title}
          onMove={(id, col) => setCards((l) => l.map((c) => (c.id === id ? { ...c, col } : c)))}
        />
      )
    }
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Move Fix cache' }))
    await user.click(screen.getByRole('menuitem', { name: 'Move to Done' }))
    expect(within(screen.getByRole('region', { name: 'Done' })).getByText('Fix cache')).toBeInTheDocument()
  })

  it('KanbanBoard reorders inside a column from the menu (Move up / Move down)', async () => {
    const user = userEvent.setup()
    type C = { id: string; title: string; col: string }
    function Harness() {
      const [cards, setCards] = useState<C[]>([
        { id: 'a', title: 'First', col: 'todo' },
        { id: 'b', title: 'Second', col: 'todo' },
        { id: 'c', title: 'Third', col: 'todo' },
      ])
      return (
        <KanbanBoard
          columns={[{ id: 'todo', title: 'To do' }]}
          items={cards}
          getId={(c) => c.id}
          getColumn={(c) => c.col}
          getTitle={(c) => c.title}
          onMove={(id, col, index) => setCards((l) => moveCard(l, (c) => c.id, (c) => c.col, (c, to) => ({ ...c, col: to }), id, col, index))}
        />
      )
    }
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Move Third' }))
    await user.click(screen.getByRole('menuitem', { name: 'Move up' }))
    const order = () => [...document.querySelectorAll('[data-kanban-card]')].map((e) => (e as HTMLElement).dataset.kanbanCard)
    expect(order()).toEqual(['a', 'c', 'b'])
  })

  it('moveCard puts a card at an index among the target column', () => {
    const list = [
      { id: 'a', col: 'x' },
      { id: 'b', col: 'y' },
      { id: 'c', col: 'y' },
    ]
    const mv = (id: string, col: string, index?: number) => moveCard(list, (c) => c.id, (c) => c.col, (c, to) => ({ ...c, col: to }), id, col, index).map((c) => `${c.id}${c.col}`)
    expect(mv('a', 'y', 1)).toEqual(['by', 'ay', 'cy'])
    expect(mv('a', 'y')).toEqual(['by', 'cy', 'ay'])
    expect(mv('c', 'y', 0)).toEqual(['ax', 'cy', 'by'])
  })

  it('EmptyBlock gives the empty section a heading and a next step', () => {
    render(<EmptyBlock title="No dashboards yet" actions={<button>New dashboard</button>} />)
    expect(screen.getByRole('heading', { name: 'No dashboards yet' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New dashboard' })).toBeInTheDocument()
  })
})

describe('EntityDrawer', () => {
  function Harness({ onTab }: { onTab?: (id: string) => void }) {
    const [open, setOpen] = useState(true)
    return (
      <EntityDrawer
        isOpen={open}
        onOpenChange={setOpen}
        kind="Pod"
        title="billing-api-1"
        subtitle="billing"
        onTabChange={onTab}
        tabs={[
          { id: 'overview', label: 'Overview', content: <p>Overview body</p> },
          { id: 'logs', label: 'Logs', count: 3, content: <p>Logs body</p> },
        ]}
      />
    )
  }

  it('shows the same header for any kind and the content per kind as tabs', async () => {
    const onTab = vi.fn()
    render(<Harness onTab={onTab} />)
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'billing-api-1' })).toBeInTheDocument()
    expect(within(dialog).getByText('Overview body')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('tab', { name: /Logs/ }))
    expect(onTab).toHaveBeenCalledWith('logs')
  })

  it('resizes from the keyboard on its edge (from sm up)', async () => {
    const mm = window.matchMedia
    window.matchMedia = ((q: string) => ({ ...mm(q), matches: true })) as typeof window.matchMedia
    render(<Harness />)
    const handle = await screen.findByRole('separator', { name: 'Resize panel' })
    const before = Number(handle.getAttribute('aria-valuenow'))
    handle.focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(Number(handle.getAttribute('aria-valuenow'))).toBe(before + 24)
    window.matchMedia = mm
  })
})

describe('DashboardBoard', () => {
  const tabs = [
    { id: 't1', label: 'One', rows: [{ id: 'r1', title: 'Row', panels: [{ id: 'p1', title: 'Full', content: <p>data</p> }, { id: 'p2', title: 'Empty panel', empty: true, content: null }] }] },
    { id: 't2', label: 'Two', rows: [] },
  ]
  it('collapses rows and hides empty panels', async () => {
    render(<DashboardBoard tabs={tabs} outline={false} />)
    expect(screen.getByRole('heading', { name: 'Empty panel' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('switch', { name: 'Hide empty panels' }))
    expect(screen.queryByRole('heading', { name: 'Empty panel' })).toBeNull()
    const row = screen.getByRole('button', { name: /Row/ })
    expect(row).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(row)
    expect(row).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('DataTable server-side', () => {
  it('shows the server page as is, pages from totalRows and asks for the next page', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    const onSortChange = vi.fn()
    const rows = [{ id: 'z', name: 'Zed' }, { id: 'a', name: 'Ann' }]
    render(
      <DataTable
        aria-label="Remote"
        manual
        totalRows={42}
        pageSize={2}
        page={1}
        onPageChange={onPageChange}
        sortDescriptor={{ column: 'name', direction: 'ascending' }}
        onSortChange={onSortChange}
        rows={rows}
        getRowId={(r) => r.id}
        columns={[{ id: 'name', header: 'Name', isRowHeader: true, sortValue: (r) => r.name, cell: (r) => r.name }]}
      />,
    )
    const cells = screen.getAllByRole('rowheader').map((c) => c.textContent)
    expect(cells).toEqual(['Zed', 'Ann'])
    expect(screen.getByText('Showing 1–2 of 42')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
    await user.click(screen.getByRole('columnheader', { name: /Name/ }))
    expect(onSortChange).toHaveBeenCalledWith(expect.objectContaining({ column: 'name', direction: 'descending' }))
  })

  it('select all keeps the ids chosen on other pages', async () => {
    const user = userEvent.setup()
    const pages = [
      [{ id: 'a' }, { id: 'b' }],
      [{ id: 'c' }, { id: 'd' }],
    ]
    function Harness() {
      const [page, setPage] = useState(1)
      return (
        <DataTable
          aria-label="Remote"
          manual
          selectable
          totalRows={4}
          pageSize={2}
          page={page}
          onPageChange={setPage}
          rows={pages[page - 1]}
          getRowId={(r) => r.id}
          bulkActions={(ids) => <span data-testid="ids">{ids.join(',')}</span>}
          columns={[{ id: 'id', header: 'Id', isRowHeader: true, cell: (r) => r.id }]}
        />
      )
    }
    render(<Harness />)
    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }))
    expect(screen.getByTestId('ids')).toHaveTextContent('a,b')
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    await user.click(screen.getByRole('checkbox', { name: /^Select c/ }))
    expect(screen.getByTestId('ids')).toHaveTextContent('a,b,c')
    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }))
    expect(screen.getByTestId('ids')).toHaveTextContent('a,b,c,d')
    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }))
    expect(screen.getByTestId('ids')).toHaveTextContent('a,b')
  })

  it('is busy and shows a spinner while the first page loads', () => {
    render(<DataTable aria-label="Remote" manual loading rows={[]} getRowId={(r: { id: string }) => r.id} columns={[{ id: 'id', header: 'Id', isRowHeader: true, cell: (r) => r.id }]} />)
    expect(screen.getByRole('grid', { name: 'Remote' }).closest('[aria-busy]')).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByLabelText('Loading rows')).toBeInTheDocument()
  })
})


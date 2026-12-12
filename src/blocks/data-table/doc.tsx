import { useEffect, useMemo, useState } from 'react'
import type { SortDescriptor } from '@heroui/react'
import { Avatar, Button, Chip, Dropdown, Label, toast } from '@heroui/react'
import { EllipsisVertical, Envelope } from '@gravity-ui/icons'
import { Result } from '../../composites/result/component'
import { StatusDot } from '../../composites/status-dot/component'
import { ago, PEOPLE, type DemoPerson } from '../_demo/people'
import { FilterBar } from '../filter-bar/component'
import type { BlockDoc } from '../types'
import { SearchField } from '@heroui/react'
import { DataTable, expandToMatches, type DataTableColumn } from './component'

const STATUS_KIND = { active: 'success', invited: 'pending', suspended: 'error' } as const

const COLUMNS: DataTableColumn<DemoPerson>[] = [
  {
    id: 'name',
    header: 'Name',
    sortValue: (u) => u.name,
    cell: (u) => (
      <div className="flex items-center gap-3">
        <Avatar size="sm">
          <Avatar.Fallback>{u.initials}</Avatar.Fallback>
        </Avatar>
        <div className="flex min-w-0 flex-col">
          <span className="font-medium">{u.name}</span>
          <span className="truncate text-xs text-muted">{u.email}</span>
        </div>
      </div>
    ),
  },
  {
    id: 'role',
    header: 'Role',
    sortValue: (u) => u.role,
    cell: (u) => (
      <Chip size="sm" variant="soft" color={u.role === 'Owner' ? 'accent' : 'default'}>
        {u.role}
      </Chip>
    ),
  },
  { id: 'team', header: 'Team', sortValue: (u) => u.team, cell: (u) => u.team },
  { id: 'status', header: 'Status', sortValue: (u) => u.status, cell: (u) => <StatusDot status={STATUS_KIND[u.status]} label={u.status} size="sm" variant="badge" /> },
  { id: 'last', header: 'Last active', sortValue: (u) => u.lastActive, cell: (u) => <span className="text-sm text-muted">{ago(u.lastActive)}</span> },
  {
    id: 'actions',
    header: 'Actions',
    hideHeader: true,
    cell: (u) => (
      <Dropdown>
        <Button isIconOnly size="sm" variant="ghost" aria-label={`Actions for ${u.name}`}>
          <EllipsisVertical />
        </Button>
        <Dropdown.Popover placement="bottom end">
          <Dropdown.Menu aria-label={`Actions for ${u.name}`} onAction={(k) => void toast(`${String(k)}: ${u.name}`)}>
            <Dropdown.Item id="Open" textValue="Open">
              <Label>Open</Label>
            </Dropdown.Item>
            <Dropdown.Item id="Suspend" textValue="Suspend" variant="danger">
              <Label>Suspend</Label>
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
    ),
  },
]

function Users() {
  const [status, setStatus] = useState('all')
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('')
  const [page, setPage] = useState(1)
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PEOPLE.filter((u) => (status === 'all' || u.status === status) && (!role || u.role === role) && (!q || u.name.toLowerCase().includes(q) || u.email.includes(q)))
  }, [status, query, role])
  const count = (s: string) => PEOPLE.filter((u) => s === 'all' || u.status === s).length
  const reset = <V,>(set: (v: V) => void) => (v: V) => {
    set(v)
    setPage(1)
  }
  return (
    <DataTable
      aria-label="Users"
      columns={COLUMNS}
      rows={rows}
      getRowId={(u) => u.id}
      getRowLabel={(u) => u.name}
      defaultSort={{ column: 'name', direction: 'ascending' }}
      selectable
      pageSize={6}
      page={page}
      onPageChange={setPage}
      minWidth={760}
      onRowAction={(u) => void toast(`Open ${u.name}`)}
      toolbar={
        <FilterBar
          segments={{ 'aria-label': 'Status', value: status, onChange: reset(setStatus), options: ['all', 'active', 'invited', 'suspended'].map((s) => ({ id: s, label: s[0].toUpperCase() + s.slice(1), count: count(s) })) }}
          search={{ 'aria-label': 'Search users', value: query, onChange: reset(setQuery), placeholder: 'Name or email' }}
          filters={[{ id: 'role', label: 'Role', value: role, onChange: reset(setRole), options: ['Admin', 'Editor', 'Viewer'].map((r) => ({ id: r, label: r })) }]}
          isFiltered={Boolean(query || role || status !== 'all')}
          onClear={() => {
            setQuery('')
            setRole('')
            setStatus('all')
            setPage(1)
          }}
        />
      }
      bulkActions={(ids, clear) => (
        <Button
          size="sm"
          variant="secondary"
          onPress={() => {
            toast(`Reminder sent to ${ids.length} people`)
            clear()
          }}
        >
          <Envelope />
          Send reminder
        </Button>
      )}
      emptyState={<Result status="info" title="No users match" description="Try another search or clear the filters." />}
    />
  )
}

/** A fake API: sorts and pages on the "server" after a short delay, like a real request. */
function fetchPeople(page: number, size: number, sort: SortDescriptor) {
  const key = String(sort.column) as keyof DemoPerson
  const all = [...PEOPLE].sort((a, b) => String(a[key]).localeCompare(String(b[key])) * (sort.direction === 'descending' ? -1 : 1))
  return new Promise<{ rows: DemoPerson[]; total: number }>((done) => setTimeout(() => done({ rows: all.slice((page - 1) * size, page * size), total: all.length }), 450))
}

function ServerSide() {
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<SortDescriptor>({ column: 'name', direction: 'ascending' })
  const [data, setData] = useState<{ rows: DemoPerson[]; total: number }>({ rows: [], total: 0 })
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let live = true
    setLoading(true)
    fetchPeople(page, 5, sort).then((d) => {
      if (!live) return
      setData(d)
      setLoading(false)
    })
    return () => {
      live = false
    }
  }, [page, sort])
  return (
    <DataTable
      aria-label="Users from the API"
      columns={COLUMNS.slice(0, 4)}
      rows={data.rows}
      getRowId={(u) => u.id}
      manual
      totalRows={data.total}
      loading={loading}
      pageSize={5}
      page={page}
      onPageChange={setPage}
      sortDescriptor={sort}
      onSortChange={setSort}
      minWidth={560}
    />
  )
}

function PowerTable() {
  const [people, setPeople] = useState(PEOPLE.slice(0, 14))
  const update = (id: string, patch: Partial<DemoPerson>) => setPeople((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  const columns: DataTableColumn<DemoPerson>[] = [
    { ...COLUMNS[0], pin: 'start', width: 240 },
    {
      ...COLUMNS[1],
      edit: { type: 'select', options: ['Admin', 'Editor', 'Viewer'].map((r) => ({ id: r, label: r })), value: (u) => u.role, onSave: (u, v) => update(u.id, { role: v as DemoPerson['role'] }) },
    },
    {
      id: 'email',
      header: 'Email',
      width: 260,
      sortValue: (u) => u.email,
      cell: (u) => u.email,
      edit: { value: (u) => u.email, onSave: (u, v) => (/^[^\s@]+@[^\s@]+$/.test(v) ? update(u.id, { email: v }) : 'Not an email address') },
    },
    COLUMNS[2],
    COLUMNS[3],
    { ...COLUMNS[4], defaultHidden: true },
  ]
  return (
    <DataTable
      aria-label="Team members"
      columns={columns}
      rows={people}
      getRowId={(u) => u.id}
      getRowLabel={(u) => u.name}
      selectable
      resizable
      columnMenu
      exportCsv={{ filename: 'team-members.csv' }}
      pageSize={6}
      minWidth={980}
    />
  )
}

interface Line {
  id: string
  name: string
  qty?: number
  total: number
  lines?: Line[]
}
const ORDERS: Line[] = [
  { id: 'o-1042', name: 'Order #1042 · Mai Tran', total: 184, lines: [{ id: 'o-1042-1', name: 'Desk lamp', qty: 1, total: 64 }, { id: 'o-1042-2', name: 'Monitor arm', qty: 1, total: 120 }] },
  { id: 'o-1043', name: 'Order #1043 · Duc Nguyen', total: 42, lines: [{ id: 'o-1043-1', name: 'USB-C cable', qty: 3, total: 42 }] },
  { id: 'o-1044', name: 'Order #1044 · Linh Pham', total: 910, lines: [{ id: 'o-1044-1', name: 'Standing desk', qty: 1, total: 790 }, { id: 'o-1044-2', name: 'Chair mat', qty: 1, total: 120 }] },
  { id: 'o-1045', name: 'Order #1045 · Huy Le', total: 18 },
]


interface PodRow {
  id: string
  name: string
  kind: 'namespace' | 'pod'
  phase?: 'Running' | 'Pending' | 'Failed'
  restarts: number
  pods?: PodRow[]
}

const PHASES = ['Running', 'Running', 'Running', 'Running', 'Pending', 'Failed'] as const
// 6 namespaces, 1,260 pods: every branch open is far more than a page can draw at once without virtualization.
const NAMESPACES: PodRow[] = ['payments', 'checkout', 'search', 'ingest', 'monitoring', 'kube-system'].map((ns, n) => ({
  id: ns,
  name: ns,
  kind: 'namespace',
  restarts: 0,
  pods: Array.from({ length: 150 + n * 30 }, (_, i) => ({
    id: `${ns}/${i}`,
    name: `${ns}-${['api', 'worker', 'cron', 'web'][i % 4]}-${(i * 7919).toString(36).padStart(5, '0').slice(-5)}`,
    kind: 'pod' as const,
    phase: PHASES[(i * 13 + n) % PHASES.length],
    restarts: (i * 31 + n) % 9 === 0 ? (i % 5) + 1 : 0,
  })),
}))

/** B1 + B2: a pod tree that opens down to every search match (controlled expandedKeys) and draws only the rows in view. */
function PodTree() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<string[]>(['payments'])
  const q = query.trim().toLowerCase()
  const rows = useMemo(
    () => (q ? NAMESPACES.map((ns) => ({ ...ns, pods: ns.pods!.filter((p) => p.name.includes(q)) })).filter((ns) => ns.name.includes(q) || ns.pods.length) : NAMESPACES),
    [q],
  )
  // While a search is on, every namespace holding a match is open; clearing it gives back what the user had open.
  const searchOpen = useMemo(() => (q ? expandToMatches(rows, (r) => r.pods, (r) => r.id, (r) => r.name.includes(q)) : null), [rows, q])
  const total = rows.reduce((n, ns) => n + (ns.pods?.length ?? 0), 0)
  return (
    <DataTable<PodRow>
      aria-label="Pods by namespace"
      rows={rows}
      getRowId={(r) => r.id}
      getRowLabel={(r) => r.name}
      getSubRows={(r) => r.pods}
      expandedKeys={searchOpen ?? open}
      onExpandedChange={(ids) => !searchOpen && setOpen(ids)}
      virtualized={{ height: 360 }}
      density="compact"
      minWidth={560}
      toolbar={
        <div className="flex flex-wrap items-center gap-3">
          <SearchField aria-label="Search pods" value={query} onChange={setQuery}>
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input className="w-56" placeholder="Search pods…" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          <span className="text-sm text-muted tabular-nums" aria-live="polite">
            {total.toLocaleString()} pods
          </span>
        </div>
      }
      columns={[
        { id: 'name', header: 'Name', cell: (r) => (r.kind === 'namespace' ? <span className="font-medium">{r.name}</span> : <span className="font-mono text-xs">{r.name}</span>) },
        {
          id: 'phase',
          header: 'Phase',
          width: 140,
          cell: (r) => (r.phase ? <StatusDot status={r.phase === 'Running' ? 'running' : r.phase === 'Pending' ? 'pending' : 'error'} label={r.phase} size="sm" /> : <span className="text-xs text-muted">{r.pods?.length} pods</span>),
        },
        { id: 'restarts', header: 'Restarts', align: 'end', width: 110, cell: (r) => (r.kind === 'pod' ? <span className={`tabular-nums ${r.restarts ? 'text-warning' : 'text-muted'}`}>{r.restarts}</span> : '') },
      ]}
    />
  )
}

export const doc: BlockDoc = {
  slug: 'data-table',
  name: 'DataTable',
  group: 'Data',
  description: 'A table for records: columns defined once with how to render and sort them, checkbox selection with bulk actions, row actions, numbered pagination with gaps, a summary line and an empty state. Opt in to resizable and pinned columns, a View menu (show / hide columns, row height), edit in place, CSV export and child rows.',
  covers: ['Tailwind Plus tables', 'shadcn data table', 'Tabler datatables', 'AntD Table (sort, selection, pagination)'],
  builtFrom: ['Table', 'Checkbox', 'Pagination'],
  props: [
    {
      component: 'DataTable<T>',
      rows: [
        { name: 'aria-label', type: 'string', description: 'Names the table.' },
        { name: 'columns', type: 'DataTableColumn<T>[]', description: '`{ id, header, cell(row), sortValue?(row), isRowHeader?, align?, hideHeader? }`. A column sorts only when it has `sortValue`.' },
        { name: 'rows / getRowId / getRowLabel', type: 'T[] / (row) => string', description: 'Already filtered rows; ids must be stable. The label names each row checkbox.' },
        { name: 'defaultSort', type: 'SortDescriptor', description: '`{ column, direction }` on first render.' },
        { name: 'selectable / bulkActions', type: 'boolean / (ids, clear) => ReactNode', description: 'Checkbox column; the bulk toolbar shows while something is selected. With `manual`, "select all" picks the rows of the current page and ids chosen on other pages stay selected.' },
        { name: 'pageSize / page / onPageChange', type: 'number', default: '10', description: '0 shows all. Control `page` to send users back to page 1 when filters change.' },
        { name: 'sortDescriptor / onSortChange', type: 'SortDescriptor / (sort) => void', description: 'Controlled sort, e.g. to send it to an API.' },
        { name: 'manual / totalRows / loading', type: 'boolean / number / boolean', description: 'Server-side data: `rows` is the current page, sorted by the server; the table neither sorts nor slices, pages from `totalRows`, and dims with aria-busy while `loading`. A new sort goes back to page 1.' },
        { name: 'toolbar', type: 'ReactNode', description: 'Filters above the table, usually a FilterBar.' },
        { name: 'onRowAction', type: '(row) => void', description: 'Click or Enter on a row.' },
        { name: 'emptyState / summary', type: 'ReactNode / (info) => ReactNode', description: 'What shows with no rows; the line before pagination.' },
        { name: 'minWidth / variant', type: 'number / "primary" | "secondary"', default: '640 / "secondary"', description: 'Below `minWidth` the table scrolls sideways.' },
        { name: 'resizable', type: 'boolean', default: 'false', description: 'Drag a header edge (or focus it and use the arrows) to change a column width; columns take `width` and `minWidth`.' },
        { name: 'columnMenu / hiddenColumns / onHiddenColumnsChange', type: 'boolean / string[]', description: 'A View menu with row height and show / hide columns; column `defaultHidden` and `hideable` set the start.' },
        { name: 'density / defaultDensity / onDensityChange', type: '"compact" | "normal" | "comfortable"', default: '"normal"', description: 'Row height.' },
        { name: 'exportCsv', type: 'boolean | { filename }', description: 'Export button: every filtered row (all pages, child rows too), visible columns. Values come from `csvValue`, `sortValue`, then the cell text.' },
        { name: 'getSubRows / defaultExpanded', type: '(row) => T[] / string[] | "all"', description: 'Child rows under a chevron in the row-header column.' },
        { name: 'expandedKeys / onExpandedChange', type: 'string[] / (ids) => void', description: 'Controlled open rows: open every branch that holds a search match (`expandToMatches`), remember what was open, open from a URL.' },
        { name: 'virtualized', type: 'boolean | { height?, rowHeight?, headingHeight? }', description: 'Draws only the rows in view (React Aria Virtualizer): a tree of 1,000+ rows stays fast. Fixed height (480 px), one row height per density, all rows (no pages); pinned columns do not stick.' },
      ],
    },
    {
      component: 'DataTableColumn<T> (new fields)',
      rows: [
        { name: 'width / minWidth', type: 'number | "1fr" | "20%"', description: 'Column size (resizable tables), or a fixed width.' },
        { name: 'pin', type: '"start"', description: 'Stays in view while scrolling sideways; needs a numeric `width`.' },
        { name: 'edit', type: '{ value(row), onSave(row, value), type?, options? }', description: 'Edit in place: double-click, the pencil, Enter or F2. onSave can return an error message.' },
        { name: 'csvValue', type: '(row) => string | number', description: 'Value written to the CSV.' },
        { name: 'defaultHidden / hideable', type: 'boolean', description: 'Columns menu start state; false keeps a column always on.' },
      ],
    },
    {
      component: 'Helpers',
      rows: [
        { name: 'EditableCell', type: 'component', description: 'The in-place editor, to use in your own `cell`.' },
        { name: 'toCsv(rows, columns) / csvCell(value) / downloadText(text, filename)', type: 'functions', description: 'CSV text (quoted, formula-safe) and a download.' },
        { name: 'expandToMatches(rows, getSubRows, getRowId, matches)', type: 'function', description: 'Ids of every row with a match below it: pass as `expandedKeys` while searching.' },
      ],
    },
  ],
  a11y: [
    'React Aria grid: arrow keys move between cells, Space toggles selection, Enter runs the row action.',
    'Each row checkbox is named after the row ("Select Mai Tran"); sortable headers announce their direction.',
    'Bulk actions are a named toolbar that states how many rows are selected.',
    'While a server request runs the table is aria-busy and the summary line is a polite live region, so the new range is read out.',
    'Column resizers are named ("Resize Email") and move with the arrow keys; the edit button is named after the cell and keeps the grid keys out of the field while typing.',
    'Child rows use React Aria tree rows: the chevron button says Expand or Collapse, and the rows announce their level.',
  ],
  demos: [
    { title: 'Users with filters, selection and bulk actions', description: 'Sort by any column, select rows across pages, Enter opens a row.', Demo: Users },
    { title: 'Pinned, resizable, editable, with a View menu and CSV', description: 'Scroll sideways: Name stays. Double-click a role or an email to edit it; View hides columns and changes row height.', Demo: PowerTable },
    {
      title: 'Child rows',
      Demo: () => (
        <DataTable<Line>
          aria-label="Orders"
          pageSize={0}
          minWidth={480}
          rows={ORDERS}
          getRowId={(r) => r.id}
          getRowLabel={(r) => r.name}
          getSubRows={(r) => r.lines}
          defaultExpanded={['o-1042']}
          exportCsv
          columns={[
            { id: 'name', header: 'Order', cell: (r) => (r.lines ? <span className="font-medium">{r.name}</span> : r.name) },
            { id: 'qty', header: 'Qty', align: 'end', cell: (r) => (r.qty ? <span className="tabular-nums">{r.qty}</span> : ''), csvValue: (r) => r.qty ?? '' },
            { id: 'total', header: 'Total', align: 'end', cell: (r) => <span className="tabular-nums">${r.total}</span>, csvValue: (r) => r.total },
          ]}
        />
      ),
    },
    {
      title: 'A big tree: search opens the branches, only visible rows are drawn',
      description: '1,260 pods in 6 namespaces. Searching opens every namespace with a match (controlled `expandedKeys`); clearing it restores what you had open. `virtualized` keeps scrolling smooth with every branch open.',
      Demo: PodTree,
    },
    { title: 'Server-side: sorting and pages from an API', description: 'The table only shows what the request returned; sort and page changes go back to it.', Demo: ServerSide },
    {
      title: 'Read-only, all rows',
      Demo: () => (
        <DataTable
          aria-label="Teams"
          pageSize={0}
          minWidth={420}
          rows={['Platform', 'Payments', 'Growth', 'Support'].map((t) => ({ team: t, people: PEOPLE.filter((p) => p.team === t).length }))}
          getRowId={(r) => r.team}
          columns={[
            { id: 'team', header: 'Team', cell: (r) => r.team, sortValue: (r) => r.team },
            { id: 'people', header: 'People', align: 'end', cell: (r) => <span className="tabular-nums">{r.people}</span>, sortValue: (r) => r.people },
          ]}
        />
      ),
    },
  ],
}

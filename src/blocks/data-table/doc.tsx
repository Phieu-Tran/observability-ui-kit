import { useEffect, useMemo, useState } from 'react'
import type { SortDescriptor } from '@heroui/react'
import { Avatar, Button, Chip, Dropdown, Label, toast } from '@heroui/react'
import { EllipsisVertical, Envelope } from '@gravity-ui/icons'
import { Result } from '../../composites/result/component'
import { StatusDot } from '../../composites/status-dot/component'
import { ago, PEOPLE, type DemoPerson } from '../_demo/people'
import { FilterBar } from '../filter-bar/component'
import type { BlockDoc } from '../types'
import { DataTable, type DataTableColumn } from './component'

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

export const doc: BlockDoc = {
  slug: 'data-table',
  name: 'DataTable',
  group: 'Data',
  description: 'A table for records: columns defined once with how to render and sort them, checkbox selection with bulk actions, row actions, numbered pagination with gaps, a summary line and an empty state.',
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
      ],
    },
  ],
  a11y: [
    'React Aria grid: arrow keys move between cells, Space toggles selection, Enter runs the row action.',
    'Each row checkbox is named after the row ("Select Mai Tran"); sortable headers announce their direction.',
    'Bulk actions are a named toolbar that states how many rows are selected.',
    'While a server request runs the table is aria-busy and the summary line is a polite live region, so the new range is read out.',
  ],
  demos: [
    { title: 'Users with filters, selection and bulk actions', description: 'Sort by any column, select rows across pages, Enter opens a row.', Demo: Users },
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

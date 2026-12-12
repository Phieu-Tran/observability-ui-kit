import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { csvCell, DataTable, toCsv, type DataTableColumn } from './data-table/component'

interface Row {
  id: string
  name: string
  role: string
  children?: Row[]
}
const ROWS: Row[] = [
  { id: 'a', name: 'Ada', role: 'Admin', children: [{ id: 'a1', name: 'Ada’s token', role: 'Bot' }] },
  { id: 'b', name: 'Bao', role: 'Viewer' },
]

describe('DataTable power features', () => {
  it('hides a column from the View menu', async () => {
    const columns: DataTableColumn<Row>[] = [
      { id: 'name', header: 'Name', cell: (r) => r.name },
      { id: 'role', header: 'Role', cell: (r) => r.role },
    ]
    render(<DataTable aria-label="People" rows={ROWS} columns={columns} getRowId={(r) => r.id} columnMenu />)
    expect(screen.getByRole('columnheader', { name: 'Role' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'View' }))
    await userEvent.click(await screen.findByRole('menuitemcheckbox', { name: 'Role' }))
    expect(screen.queryByRole('columnheader', { name: 'Role' })).toBeNull()
  })

  it('shows child rows under a chevron', async () => {
    const columns: DataTableColumn<Row>[] = [{ id: 'name', header: 'Name', cell: (r) => r.name }]
    render(<DataTable aria-label="Tree" rows={ROWS} columns={columns} getRowId={(r) => r.id} getSubRows={(r) => r.children} />)
    expect(screen.queryByText('Ada’s token')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: /^Expand row/ }))
    expect(screen.getByText('Ada’s token')).toBeInTheDocument()
  })

  it('edits a cell in place and keeps the field open on an error', async () => {
    const onSave = vi.fn((_r: Row, v: string) => (v.length < 2 ? 'Too short' : undefined))
    const columns: DataTableColumn<Row>[] = [
      { id: 'name', header: 'Name', cell: (r) => r.name, edit: { value: (r) => r.name, onSave } },
      { id: 'role', header: 'Role', cell: (r) => r.role },
    ]
    render(<DataTable aria-label="People" rows={ROWS} columns={columns} getRowId={(r) => r.id} getRowLabel={(r) => r.name} />)
    await userEvent.click(screen.getByRole('button', { name: 'Edit Name of Bao' }))
    const field = screen.getByRole('textbox', { name: 'Edit Name of Bao' })
    await userEvent.clear(field)
    await userEvent.type(field, 'B{Enter}')
    expect(screen.getByRole('alert')).toHaveTextContent('Too short')
    await userEvent.type(field, 'ob{Enter}')
    expect(onSave).toHaveBeenLastCalledWith(ROWS[1], 'Bob')
    expect(screen.queryByRole('textbox', { name: 'Edit Name of Bao' })).toBeNull()
  })

  it('writes safe CSV', () => {
    expect(csvCell('a,b')).toBe('"a,b"')
    expect(csvCell('say "hi"')).toBe('"say ""hi"""')
    expect(csvCell('=SUM(A1)')).toBe("'=SUM(A1)")
    expect(csvCell(-5)).toBe('-5')
    expect(toCsv(ROWS, [{ header: 'Name', value: (r) => r.name }])).toBe('Name\r\nAda\r\nBao')
  })

  it('names the resizers of a resizable table', () => {
    const columns: DataTableColumn<Row>[] = [
      { id: 'name', header: 'Name', cell: (r) => r.name, width: 200 },
      { id: 'role', header: 'Role', cell: (r) => r.role },
    ]
    render(<DataTable aria-label="People" rows={ROWS} columns={columns} getRowId={(r) => r.id} resizable />)
    const header = screen.getByRole('columnheader', { name: /Name/ })
    expect(within(header).getByRole('slider', { name: 'Resize Name', hidden: true })).toBeInTheDocument()
  })
})

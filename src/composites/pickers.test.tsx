import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Time } from '@internationalized/date'
import { describe, expect, it, vi } from 'vitest'
import { LOCATIONS, PEOPLE, PERMISSIONS, SERVICE_TREE } from './_demo/pickers'
import { Cascader } from './cascader/component'
import { findMentions, Mentions, renderMentions } from './mentions/component'
import { TimePicker } from './time-picker/component'
import { Transfer } from './transfer/component'
import { TreeSelect } from './tree-select/component'

describe('Cascader', () => {
  it('names the trigger with label and path, and commits a leaf from the columns', async () => {
    const onChange = vi.fn()
    render(<Cascader label="Office" options={LOCATIONS} defaultValue={['vn', 'hcm', 'd1']} onChange={onChange} />)
    const trigger = screen.getByRole('button', { name: 'Office Vietnam / Ho Chi Minh City / District 1' })
    await userEvent.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Office' })
    await userEvent.click(within(dialog).getByRole('option', { name: 'Japan' }))
    await userEvent.click(await within(dialog).findByRole('option', { name: 'Tokyo' }))
    await userEvent.click(await within(dialog).findByRole('option', { name: 'Minato' }))
    expect(onChange).toHaveBeenLastCalledWith(['jp', 'tokyo', 'minato'], expect.any(Array))
    expect(screen.getByRole('button', { name: 'Office Japan / Tokyo / Minato' })).toBeInTheDocument()
  })

  it('search lists matching paths and skips disabled branches', async () => {
    render(<Cascader label="Office" options={LOCATIONS} showSearch />)
    await userEvent.click(screen.getByRole('button', { name: /Office/ }))
    await userEvent.type(await screen.findByRole('searchbox', { name: 'Search options' }), 'mu')
    expect(screen.queryByRole('option', { name: /Munich/ })).not.toBeInTheDocument()
    await userEvent.clear(screen.getByRole('searchbox', { name: 'Search options' }))
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search options' }), 'shib')
    expect(screen.getByRole('option', { name: 'Japan / Tokyo / Shibuya' })).toBeInTheDocument()
  })
})

describe('TreeSelect', () => {
  it('summarises a fully checked team as one chip (SHOW_PARENT)', () => {
    render(<TreeSelect label="Services" items={SERVICE_TREE} selectionMode="multiple" defaultValue={['checkout', 'billing', 'search']} />)
    expect(screen.getByRole('button', { name: /Services/ })).toHaveAccessibleName('Services Payments, search')
  })

  it('checks a parent to select all of its leaves', async () => {
    const onChange = vi.fn()
    render(<TreeSelect label="Services" items={SERVICE_TREE} selectionMode="multiple" onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: /Services/ }))
    const tree = await screen.findByRole('tree')
    await userEvent.click(within(tree).getByRole('checkbox', { name: 'Platform', hidden: true }))
    expect(onChange).toHaveBeenLastCalledWith(['api-gateway', 'auth', 'notifications'])
  })
})

describe('TimePicker', () => {
  it('picks hour and minute from the columns', async () => {
    const onChange = vi.fn()
    render(<TimePicker label="Starts" defaultValue={new Time(9, 30)} onChange={onChange} minuteStep={15} />)
    await userEvent.click(screen.getByRole('button', { name: 'Choose starts' }))
    const dialog = await screen.findByRole('dialog', { name: 'Starts' })
    await userEvent.click(within(within(dialog).getByRole('listbox', { name: 'Hour' })).getByRole('option', { name: '14' }))
    expect(onChange).toHaveBeenLastCalledWith(new Time(14, 30))
    await userEvent.click(within(within(dialog).getByRole('listbox', { name: 'Minute' })).getByRole('option', { name: '45' }))
    expect(onChange).toHaveBeenLastCalledWith(new Time(14, 45))
  })

  it('disables hours outside min/max', async () => {
    render(<TimePicker label="Meeting" defaultValue={new Time(9, 0)} minValue={new Time(8, 0)} maxValue={new Time(18, 0)} />)
    await userEvent.click(screen.getByRole('button', { name: 'Choose meeting' }))
    const hours = await screen.findByRole('listbox', { name: 'Hour' })
    expect(within(hours).getByRole('option', { name: '07' })).toHaveAttribute('aria-disabled', 'true')
    expect(within(hours).getByRole('option', { name: '08' })).not.toHaveAttribute('aria-disabled')
  })
})

describe('Transfer', () => {
  it('moves checked items to the target list', async () => {
    const onChange = vi.fn()
    render(<Transfer dataSource={PERMISSIONS} defaultTargetKeys={['dash.read']} titles={['Available', 'Granted']} onChange={onChange} />)
    const move = screen.getByRole('button', { name: 'Move to Granted' })
    expect(move).toBeDisabled()
    await userEvent.click(within(screen.getByRole('listbox', { name: 'Available' })).getByRole('option', { name: /^Read logs/ }))
    await userEvent.click(move)
    expect(onChange).toHaveBeenLastCalledWith(['dash.read', 'logs.read'], 'right', ['logs.read'])
    expect(within(screen.getByRole('listbox', { name: 'Granted' })).getByRole('option', { name: /^Read logs/ })).toBeInTheDocument()
  })

  it('select-all skips disabled items and shows a mixed state', async () => {
    render(<Transfer dataSource={PERMISSIONS} titles={['Available', 'Granted']} />)
    const all = screen.getByRole('checkbox', { name: 'Select all in Available' })
    await userEvent.click(within(screen.getByRole('listbox', { name: 'Available' })).getByRole('option', { name: /^Read logs/ }))
    expect(all).toBePartiallyChecked()
    await userEvent.click(all)
    expect(within(screen.getByRole('listbox', { name: 'Available' })).getByRole('option', { name: /^Pay invoices/ })).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Move to Granted' }))
    expect(within(screen.getByRole('listbox', { name: 'Available' })).getAllByRole('option')).toHaveLength(1)
  })
})

describe('Mentions', () => {
  it('suggests after @ and inserts the name on Enter', async () => {
    const onIds = vi.fn()
    render(<Mentions aria-label="Comment" options={PEOPLE} onMentionsChange={onIds} />)
    const box = screen.getByRole('textbox', { name: 'Comment' })
    await userEvent.type(box, 'ping @hu')
    const list = screen.getByRole('listbox', { name: 'Suggestions' })
    expect(within(list).getAllByRole('option')).toHaveLength(1)
    expect(box).toHaveAttribute('aria-activedescendant')
    await userEvent.keyboard('{Enter}')
    expect(box).toHaveValue('ping @Huy Tanaka ')
    expect(onIds).toHaveBeenLastCalledWith(['huy'])
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('finds and renders mentions, longest name first', () => {
    const opts = [...PEOPLE, { id: 'l', label: 'Linh' }]
    expect(findMentions('cc @Linh Bui and @Linh', opts)).toEqual(['linh', 'l'])
    render(<p>{renderMentions('hi @Mai Tran!', PEOPLE)}</p>)
    expect(screen.getByText('@Mai Tran')).toBeInTheDocument()
  })
})

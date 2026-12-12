import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BarChart } from './bar-chart/component'
import { MarkedMeter, markPercent } from './marked-meter/component'
import { Mentions } from './mentions/component'
import { TagsInput } from './tags-input/component'
import { isComposing } from './_dom/dom'

// 0.1.5: gaps found by using the kit in a real project.

describe('isComposing', () => {
  it('is true while an IME composes, including Safari’s keyCode 229', () => {
    expect(isComposing({ nativeEvent: { isComposing: true } })).toBe(true)
    expect(isComposing({ keyCode: 229 })).toBe(true)
    expect(isComposing({ nativeEvent: { isComposing: false }, keyCode: 13 })).toBe(false)
  })
})

describe('Mentions and TagsInput ignore the Enter that ends an IME word', () => {
  it('Mentions does not pass a composing Enter on', () => {
    const onKeyDown = vi.fn()
    render(<Mentions aria-label="Note" options={[]} onKeyDown={onKeyDown} />)
    const box = screen.getByRole('textbox', { name: 'Note' })
    fireEvent.keyDown(box, { key: 'Enter', isComposing: true })
    fireEvent.keyDown(box, { key: 'Enter', keyCode: 229 })
    expect(onKeyDown).not.toHaveBeenCalled()
    fireEvent.keyDown(box, { key: 'Enter' })
    expect(onKeyDown).toHaveBeenCalledTimes(1)
  })

  it('TagsInput does not add a half-typed tag', async () => {
    const onChange = vi.fn()
    render(<TagsInput aria-label="Domains" value={[]} onChange={onChange} />)
    const input = screen.getByRole('textbox', { name: 'Domains' })
    await userEvent.type(input, 'việt')
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledWith(['việt'])
  })
})

describe('BarChart onSelect', () => {
  it('gives keyboard users one button per category, pressed when selected', async () => {
    const onSelect = vi.fn()
    render(<BarChart title="Errors" categories={['api', 'db']} series={[{ id: 'e', name: 'Errors', data: [3, 1] }]} selected="db" onSelect={onSelect} />)
    const db = screen.getByRole('button', { name: 'db' })
    expect(db).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'api' })).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(screen.getByRole('button', { name: 'api' }))
    expect(onSelect).toHaveBeenCalledWith('api', 0, 'e')
  })

  it('without onSelect there are no category buttons (as before)', () => {
    render(<BarChart title="Errors" categories={['api']} series={[{ id: 'e', name: 'Errors', data: [3] }]} />)
    expect(screen.queryByRole('button', { name: 'api' })).toBeNull()
  })
})

describe('MarkedMeter', () => {
  it('places marks on the range and describes them in words', () => {
    expect(markPercent(80)).toBe(80)
    expect(markPercent(150, 0, 200)).toBe(75)
    expect(markPercent(-5)).toBe(0)
    render(<MarkedMeter label="Disk used" value={83} color="warning" marks={[{ value: 95, label: 'Critical', tone: 'danger' }, { value: 80, label: 'Warning', tone: 'warning' }]} />)
    const meter = screen.getByRole('meter', { name: 'Disk used' })
    expect(meter).toHaveAccessibleDescription('Marks: Warning at 80%, Critical at 95%')
    expect(screen.getByText('Warning 80%')).toBeInTheDocument()
    expect(document.querySelectorAll('[data-mark]')).toHaveLength(2)
  })

  it('never changes the fill colour when a mark is passed', () => {
    render(<MarkedMeter aria-label="Quota" value={99} marks={[{ value: 90, label: 'Limit', tone: 'danger' }]} showMarkLabels={false} />)
    const meter = screen.getByRole('meter', { name: 'Quota' })
    expect(meter.className).toContain('meter--accent')
    expect(screen.queryByText('Limit 90%')).toBeNull()
    expect(meter).toHaveAccessibleDescription('Marks: Limit at 90%')
  })
})

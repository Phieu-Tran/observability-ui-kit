import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CommentBox } from './comment-box/component'
import { StatsRow } from './stats-row/component'

// 0.1.5: gaps found by using the kit in a real project.

describe('CommentBox and input methods', () => {
  it('the Enter that confirms a Vietnamese (IME) word does not send', () => {
    const onSubmit = vi.fn()
    render(<CommentBox aria-label="Message" submitOnEnter onSubmit={onSubmit} value="Xin chào" onChange={() => {}} />)
    const box = screen.getByRole('textbox', { name: 'Message' })
    fireEvent.keyDown(box, { key: 'Enter', isComposing: true })
    fireEvent.keyDown(box, { key: 'Enter', keyCode: 229 })
    expect(onSubmit).not.toHaveBeenCalled()
    fireEvent.keyDown(box, { key: 'Enter' })
    expect(onSubmit).toHaveBeenCalledWith('Xin chào', [])
  })

  it('same for Ctrl+Enter in comment mode', () => {
    const onSubmit = vi.fn()
    render(<CommentBox aria-label="Update" onSubmit={onSubmit} value="Đã xử lý" onChange={() => {}} />)
    const box = screen.getByRole('textbox', { name: 'Update' })
    fireEvent.keyDown(box, { key: 'Enter', ctrlKey: true, isComposing: true })
    expect(onSubmit).not.toHaveBeenCalled()
    fireEvent.keyDown(box, { key: 'Enter', ctrlKey: true })
    expect(onSubmit).toHaveBeenCalledWith('Đã xử lý', [])
  })
})

describe('StatsRow you can press', () => {
  const items = [
    { id: 'open', label: 'Open', value: 42 },
    { id: 'solved', label: 'Solved', value: 318, href: '/tickets?status=solved' },
  ]

  it('onSelect makes each card a button named by its label; the selected one is pressed', async () => {
    const onSelect = vi.fn()
    render(<StatsRow items={items} selectedId="open" onSelect={onSelect} />)
    const open = screen.getByRole('button', { name: 'Open' })
    expect(open).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(open)
    expect(onSelect).toHaveBeenCalledWith('open')
    // An item's own href wins: it is a link, not a filter button.
    expect(screen.getByRole('link', { name: 'Solved' })).toHaveAttribute('href', '/tickets?status=solved')
  })

  it('an item onPress works without onSelect; plain items stay plain', async () => {
    const onPress = vi.fn()
    render(<StatsRow items={[{ id: 'a', label: 'Errors', value: 3, onPress }, { id: 'b', label: 'Hosts', value: 12 }]} />)
    await userEvent.click(screen.getByRole('button', { name: 'Errors' }))
    expect(onPress).toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'Hosts' })).toBeNull()
  })
})

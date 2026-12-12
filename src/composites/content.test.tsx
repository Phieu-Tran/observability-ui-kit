import { act, render, renderHook, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { clampCrop, INITIAL_CROP } from './avatar-upload/component'
import { ContextMenu } from './context-menu/component'
import { CopyButton, CopyField } from './copy-button/component'
import { useUploads, type UploadFn } from './dropzone/component'
import { InfiniteScroll, usePaged } from './infinite-scroll/component'
import { MarkdownView, markdownHeadings, parseMarkdown, safeUrl } from './markdown-view/component'
import { isRichTextEmpty, RichTextEditor } from './rich-text-editor/component'
import { TagsInput } from './tags-input/component'
import { TopLoadingBar } from './top-loading-bar/component'

describe('MarkdownView', () => {
  it('renders headings, lists, tables, code and links as elements', () => {
    render(<MarkdownView headingIds>{'# Title\n\nSome **bold** and `code`.\n\n- one\n- two\n  - nested\n\n| A | B |\n| - | -: |\n| 1 | 2 |\n\n[docs](https://example.com)'}</MarkdownView>)
    expect(screen.getByRole('heading', { level: 1, name: 'Title' })).toHaveAttribute('id', 'title')
    expect(screen.getByText('bold').tagName).toBe('STRONG')
    expect(screen.getByText('code').tagName).toBe('CODE')
    expect(screen.getAllByRole('list')).toHaveLength(2)
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'B' })).toBeInTheDocument()
    const link = screen.getByRole('link', { name: 'docs' })
    expect(link).toHaveAttribute('href', 'https://example.com')
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('never turns text into markup or script links', () => {
    const { container } = render(<MarkdownView>{'<img src=x onerror=alert(1)> and [x](javascript:alert(1))'}</MarkdownView>)
    expect(container.querySelector('img')).toBeNull()
    expect(screen.queryByRole('link')).toBeNull()
    expect(safeUrl('javascript:alert(1)')).toBeUndefined()
    expect(safeUrl('/docs')).toBe('/docs')
  })

  it('task lists report toggles and headings come with ids', async () => {
    const onToggle = vi.fn()
    render(<MarkdownView onTaskToggle={onToggle}>{'- [ ] Write tests\n- [x] Ship'}</MarkdownView>)
    await userEvent.click(screen.getByRole('checkbox', { name: 'Write tests' }))
    expect(onToggle).toHaveBeenCalledWith(0, true)
    expect(markdownHeadings('# A\n## B\n## B')).toEqual([
      { id: 'a', text: 'A', level: 1 },
      { id: 'b', text: 'B', level: 2 },
      { id: 'b-1', text: 'B', level: 2 },
    ])
    expect(parseMarkdown('```js\nx()\n```')[0]).toEqual({ t: 'code', lang: 'js', text: 'x()' })
  })
})

describe('RichTextEditor', () => {
  it('is a labelled multiline textbox with a toolbar', () => {
    render(<RichTextEditor label="Description" defaultValue="<p>Hello</p>" toolbar="basic" />)
    const box = screen.getByRole('textbox', { name: 'Description' })
    expect(box).toHaveAttribute('aria-multiline', 'true')
    expect(screen.getByRole('toolbar', { name: 'Formatting' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bold' })).toBeInTheDocument()
    expect(box).toHaveTextContent('Hello')
  })

  it('knows when saved HTML is empty', () => {
    expect(isRichTextEmpty('<p></p>')).toBe(true)
    expect(isRichTextEmpty('<p>&nbsp;</p>')).toBe(true)
    expect(isRichTextEmpty('<p>Hi</p>')).toBe(false)
    expect(isRichTextEmpty('<p><img src="a.png"></p>')).toBe(false)
  })
})

describe('TagsInput', () => {
  function Controlled({ onChange }: { onChange: (t: string[]) => void }) {
    const [tags, setTags] = useState<string[]>(['react'])
    return (
      <TagsInput
        label="Skills"
        value={tags}
        lowercase
        maxTags={3}
        onChange={(t) => {
          setTags(t)
          onChange(t)
        }}
      />
    )
  }

  it('adds on Enter and comma, refuses duplicates, removes with Backspace', async () => {
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} />)
    const input = screen.getByRole('textbox', { name: 'Skills' })
    await userEvent.type(input, 'Go{Enter}')
    expect(onChange).toHaveBeenLastCalledWith(['react', 'go'])
    await userEvent.type(input, 'React,')
    expect(screen.getByRole('alert')).toHaveTextContent('already')
    // A refused tag stays in the field so it can be fixed.
    expect(input).toHaveValue('React')
    await userEvent.clear(input)
    await userEvent.type(input, 'rust{Enter}')
    expect(onChange).toHaveBeenLastCalledWith(['react', 'go', 'rust'])
    expect(input).toBeDisabled()
  })

  it('validates each tag', async () => {
    render(<TagsInput aria-label="Emails" validate={(t) => (t.includes('@') ? true : 'Not an email')} />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Emails' }), 'nope{Enter}')
    expect(screen.getByRole('alert')).toHaveTextContent('Not an email')
  })
})

describe('CopyButton and CopyField', () => {
  it('copies and says so', async () => {
    const write = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: write }, configurable: true })
    const onCopy = vi.fn()
    render(<CopyButton value="abc" label="Copy id" onCopy={onCopy} />)
    await userEvent.click(screen.getByRole('button', { name: 'Copy id' }))
    expect(write).toHaveBeenCalledWith('abc')
    expect(onCopy).toHaveBeenCalledWith('abc')
    expect(await screen.findByRole('status')).toHaveTextContent('Copied')
  })

  it('masks a secret until Show is pressed', async () => {
    render(<CopyField label="Key" value="sk_live_123456789" secret />)
    const field = screen.getByRole('textbox', { name: 'Key' }) as HTMLInputElement
    expect(field.value).not.toContain('sk_live')
    expect(field.value.endsWith('6789')).toBe(true)
    await userEvent.click(screen.getByRole('button', { name: 'Show' }))
    expect(field.value).toBe('sk_live_123456789')
  })
})

describe('ContextMenu', () => {
  it('opens on right-click with the clicked element and runs the action', async () => {
    const onAction = vi.fn()
    render(
      <ContextMenu aria-label="Row actions" items={(target) => (target.dataset.row ? [{ id: 'delete', label: 'Delete', danger: true }] : [])} onAction={(id, target) => onAction(id, target.dataset.row)}>
        <div data-row="r1">Row one</div>
      </ContextMenu>,
    )
    await userEvent.pointer({ keys: '[MouseRight]', target: screen.getByText('Row one') })
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
    expect(onAction).toHaveBeenCalledWith('delete', 'r1')
  })
})

describe('TopLoadingBar and InfiniteScroll', () => {
  it('shows a named progress bar only while loading', async () => {
    vi.useFakeTimers()
    const { rerender } = render(<TopLoadingBar loading={false} />)
    expect(screen.getByRole('progressbar', { hidden: true })).toHaveAttribute('aria-hidden', 'true')
    rerender(<TopLoadingBar loading progress={40} />)
    act(() => void vi.advanceTimersByTime(200))
    expect(screen.getByRole('progressbar', { name: 'Loading page' })).toHaveAttribute('aria-valuenow', '40')
    vi.useRealTimers()
  })

  it('usePaged keeps pages in order and InfiniteScroll offers Load more', async () => {
    const load = vi.fn(async (page: number) => ({ items: [page * 10 + 1, page * 10 + 2], hasMore: page < 2 }))
    const { result } = renderHook(() => usePaged(load))
    await waitFor(() => expect(result.current.items).toEqual([11, 12]))
    await act(async () => result.current.loadMore())
    await waitFor(() => expect(result.current.items).toEqual([11, 12, 21, 22]))
    expect(result.current.hasMore).toBe(false)

    const more = vi.fn()
    render(
      <InfiniteScroll mode="button" hasMore onLoadMore={more} itemCount={2}>
        <ul>
          <li>a</li>
        </ul>
      </InfiniteScroll>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Load more' }))
    expect(more).toHaveBeenCalled()
  })
})

describe('Uploads and cropping', () => {
  it('useUploads runs the queue, reports failures and retries', async () => {
    let fail = true
    const upload: UploadFn = async (_f, { onProgress }) => {
      onProgress(50)
      if (fail) throw new Error('Refused')
    }
    const { result } = renderHook(() => useUploads(upload, { concurrency: 1 }))
    act(() => void result.current.add([new File(['x'], 'a.txt'), new File(['y'], 'b.txt')]))
    await waitFor(() => expect(result.current.items.every((i) => i.status === 'error')).toBe(true))
    expect(result.current.items[0].error).toBe('Refused')
    fail = false
    act(() => result.current.retry(result.current.items[0].id))
    await waitFor(() => expect(result.current.items[0].status).toBe('done'))
    act(() => result.current.remove(result.current.items[1].id))
    expect(result.current.items).toHaveLength(1)
  })

  it('clampCrop never lets the picture leave a gap in the frame', () => {
    const img = { width: 800, height: 400 }
    expect(clampCrop({ ...INITIAL_CROP, x: 5, y: 5 }, img, 1)).toMatchObject({ x: 0.5, y: 0 })
    expect(clampCrop({ ...INITIAL_CROP, zoom: 2, y: -5 }, img, 1).y).toBe(-0.5)
  })
})

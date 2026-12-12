import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CalendarHeatmap, heatLevel } from './calendar-heatmap/component'
import { diffLines, DiffViewer } from './diff-viewer/component'
import { FilePreview, previewKind } from './file-preview/component'
import { FunnelChart } from './funnel-chart/component'
import { GanttChart } from './gantt-chart/component'
import { JsonViewer } from './json-viewer/component'
import { formatMediaTime, mediaKindOf } from './media-player/component'
import { QRCode, qrPath } from './qr-code/component'
import { watermarkTile, Watermark } from './watermark/component'

describe('Charts', () => {
  it('FunnelChart lists stages and marks the biggest drop', () => {
    render(
      <FunnelChart
        title="Sign-up"
        stages={[
          { id: 'a', label: 'Visited', value: 1000 },
          { id: 'b', label: 'Started', value: 500 },
          { id: 'c', label: 'Paid', value: 50 },
        ]}
      />,
    )
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByText('(biggest drop)')).toBeInTheDocument()
    expect(screen.getByText(/10% continued/)).toBeInTheDocument()
  })

  it('CalendarHeatmap names each day and moves with the arrows', async () => {
    const onSelect = vi.fn()
    render(<CalendarHeatmap title="Deploys" unit="deploys" from={new Date(2026, 2, 2)} to={new Date(2026, 2, 15)} data={[{ date: '2026-03-03', value: 4 }]} onSelect={onSelect} />)
    const cell = screen.getByRole('gridcell', { name: /4 deploys, .*March.*2026/ })
    expect(cell).toBeInTheDocument()
    const last = screen.getByRole('gridcell', { name: /15/ })
    expect(last).toHaveAttribute('tabindex', '0')
    last.focus()
    await userEvent.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalled()
    expect(heatLevel(0, 10)).toBe(0)
    expect(heatLevel(10, 10)).toBe(4)
  })
})

describe('Data display', () => {
  it('QRCode draws a named image from the encoded text', () => {
    render(<QRCode value="https://acme.dev" />)
    expect(screen.getByRole('img', { name: 'QR code: https://acme.dev' })).toBeInTheDocument()
    expect(qrPath('hello').size).toBeGreaterThanOrEqual(21)
  })

  it('Watermark stays out of the way', () => {
    const { container } = render(<Watermark text="Confidential">Body</Watermark>)
    expect(screen.getByText('Body')).toBeInTheDocument()
    expect(container.querySelector('[aria-hidden]')).toHaveClass('pointer-events-none')
    expect(watermarkTile({ text: 'A<b>' }).url).toContain('A%26lt%3Bb%26gt%3B')
  })

  it('JsonViewer opens nodes and reports bad JSON', async () => {
    render(<JsonViewer data={{ user: { name: 'Mai', tags: ['a', 'b'] } }} rootName="payload" defaultExpandDepth={1} copyable={false} />)
    expect(screen.queryByText('"Mai"')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: /^user, 2 keys/ }))
    expect(screen.getByText('"Mai"')).toBeInTheDocument()
    render(<JsonViewer parse data="{ bad" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Not valid JSON')
  })

  it('diffLines finds kept, removed and added lines', () => {
    const d = diffLines('a\nb\nc', 'a\nB\nc\nd')
    expect(d.map((l) => `${l.op}:${l.text}`)).toEqual(['same:a', 'del:b', 'add:B', 'same:c', 'add:d'])
    render(<DiffViewer oldText={'a\nb'} newText={'a\nc'} view="unified" />)
    expect(screen.getByText('1 lines added, 1 removed')).toBeInTheDocument()
  })

  it('media and preview helpers', () => {
    expect(formatMediaTime(65)).toBe('1:05')
    expect(formatMediaTime(3725)).toBe('1:02:05')
    expect(mediaKindOf('/note.mp3')).toBe('audio')
    expect(previewKind({ name: 'a.pdf' })).toBe('pdf')
    expect(previewKind({ name: 'README.md' })).toBe('markdown')
    expect(previewKind({ name: 'x.bin' })).toBe('none')
  })

  it('FilePreview shows the file and steps with the next button', async () => {
    const onIndex = vi.fn()
    render(
      <FilePreview
        files={[
          { id: '1', name: 'notes.txt', url: '', text: 'hello' },
          { id: '2', name: 'data.bin', url: 'x' },
        ]}
        index={0}
        onIndexChange={onIndex}
      />,
    )
    expect(await screen.findByText('notes.txt')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next file' }))
    expect(onIndex).toHaveBeenCalledWith(1)
  })

  it('GanttChart names bars and moves them with the arrow keys', async () => {
    const onChange = vi.fn()
    render(<GanttChart today={new Date(2026, 2, 1)} tasks={[{ id: 't', name: 'Design', start: '2026-03-02', end: '2026-03-04', progress: 50 }]} onTaskChange={onChange} />)
    const bar = screen.getByRole('button', { name: /Design, .*50% done/ })
    act(() => bar.focus())
    await userEvent.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenCalledWith('t', new Date(2026, 2, 3), new Date(2026, 2, 5))
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}')
    expect(onChange).toHaveBeenLastCalledWith('t', new Date(2026, 2, 2), new Date(2026, 2, 5))
  })
})

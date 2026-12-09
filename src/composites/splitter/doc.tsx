import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { Splitter } from './component'

function Pane({ title, children }: { title: string; children?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <span className="text-sm font-medium">{title}</span>
      <span className="text-sm text-muted">{children}</span>
    </div>
  )
}

function Controlled() {
  const [size, setSize] = useState(30)
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="h-56 overflow-hidden rounded-2xl border border-separator">
        <Splitter size={size} onSizeChange={setSize} collapsible aria-label="Resize sidebar" className="h-full">
          <Pane title="Sidebar">Drag the handle, or focus it and use the arrow keys. Enter collapses.</Pane>
          <Pane title="Content">The second pane takes the rest.</Pane>
        </Splitter>
      </div>
      <p className="text-sm text-muted">Sidebar: {size}%</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'splitter',
  name: 'Splitter',
  group: 'Layout',
  description: 'Two resizable panes side by side or stacked. Drag the handle, or use the keyboard: arrows, Home/End, Enter to collapse and restore; min and max limits.',
  covers: ['AntD Splitter', 'IDE / mail client split panes'],
  builtFrom: ['WAI-ARIA window splitter', 'semantic tokens'],
  props: [
    {
      component: 'Splitter',
      rows: [
        { name: 'children', type: '[ReactNode, ReactNode]', description: 'The two panes.' },
        { name: 'orientation', type: '"horizontal" | "vertical"', default: '"horizontal"', description: 'Side by side, or stacked.' },
        { name: 'size / defaultSize / onSizeChange', type: 'number', default: '50', description: 'First pane in percent.' },
        { name: 'min / max / step', type: 'number', default: '15 / 85 / 5', description: 'Limits and keyboard step in percent.' },
        { name: 'collapsible', type: 'boolean', default: 'false', description: 'Enter or double click collapses to min and restores.' },
        { name: 'aria-label', type: 'string', default: '"Resize panes"', description: 'Name of the handle.' },
      ],
    },
  ],
  a11y: ['The handle is role="separator", focusable, with aria-valuenow/min/max in percent and aria-controls pointing at the first pane.', 'Arrow keys are mirrored in RTL.'],
  demos: [
    { title: 'Sidebar and content', Demo: Controlled },
    {
      title: 'Stacked (editor and console)',
      Demo: () => (
        <div className="h-64 w-full overflow-hidden rounded-2xl border border-separator">
          <Splitter orientation="vertical" defaultSize={65} aria-label="Resize console" className="h-full">
            <Pane title="query.sql">SELECT service, p95 FROM latency WHERE ts &gt; now() - 1h</Pane>
            <Pane title="Console">7 rows in 42 ms</Pane>
          </Splitter>
        </div>
      ),
    },
  ],
}

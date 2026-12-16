import { useState } from 'react'
import { Button, Checkbox, CheckboxGroup } from '@heroui/react'
import { Archive, ArrowDownToLine, TrashBin } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { ActionBar } from './component'

const FILES = ['invoice-1042.pdf', 'invoice-1043.pdf', 'receipt-0917.png', 'contract-acme.docx', 'q4-report.xlsx']

function Selection() {
  const [picked, setPicked] = useState<string[]>(['invoice-1042.pdf', 'receipt-0917.png'])
  return (
    // `absolute` keeps the bar inside this demo box; in an app leave the default `fixed` (bottom of the window).
    <div className="relative min-h-72 w-full overflow-hidden rounded-xl border border-separator p-4 pb-20">
      <CheckboxGroup value={picked} onChange={setPicked} aria-label="Files">
        {FILES.map((f) => (
          <Checkbox key={f} value={f}>
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              {f}
            </Checkbox.Content>
          </Checkbox>
        ))}
      </CheckboxGroup>
      <ActionBar position="absolute" isOpen={picked.length > 0} count={picked.length} onClear={() => setPicked([])}>
        <Button size="sm" variant="ghost">
          <ArrowDownToLine />
          <span data-label>Download</span>
        </Button>
        <Button size="sm" variant="ghost">
          <Archive />
          <span data-label>Archive</span>
        </Button>
        <Button size="sm" variant="danger-soft" onPress={() => setPicked([])}>
          <TrashBin />
          <span data-label>Delete</span>
        </Button>
      </ActionBar>
    </div>
  )
}

function CustomLabel() {
  const [open, setOpen] = useState(true)
  return (
    <div className="relative min-h-36 w-full overflow-hidden rounded-xl border border-separator p-4">
      <Button size="sm" variant="secondary" onPress={() => setOpen((o) => !o)}>
        {open ? 'Hide' : 'Show'} the bar
      </Button>
      <ActionBar position="absolute" isOpen={open} label="All 1,284 matching rows" onClear={() => setOpen(false)} aria-label="Actions for all matching rows">
        <Button size="sm" variant="primary">
          Export CSV
        </Button>
      </ActionBar>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'action-bar',
  name: 'ActionBar',
  group: 'Inputs & feedback',
  description:
    'A floating bar of actions for the current selection: it slides up at the bottom centre while items are selected and away when the selection clears, says how many are selected, and keeps the actions in reach however far the list scrolls. DataTable shows it with bulkBar="floating".',
  covers: ['HeroUI Pro Action Bar', 'Gmail and Linear bulk action bars', 'AntD Table rowSelection + custom footer'],
  builtFrom: ['Toolbar', 'Separator', 'Button', 'semantic tokens'],
  props: [
    {
      component: 'ActionBar',
      rows: [
        { name: 'isOpen', type: 'boolean', description: 'Shown while true; usually selectedIds.length > 0.' },
        { name: 'count', type: 'number', description: 'Shown as "3 selected" and announced when it changes.' },
        { name: 'label', type: 'ReactNode', description: 'Your own text instead of the count ("All 1,284 matching rows").' },
        { name: 'children', type: 'ReactNode', description: 'The actions. Wrap a button text in <span data-label> to keep only its icon on phones.' },
        { name: 'onClear', type: '() => void', description: 'Adds the × button; Escape inside the bar calls it too.' },
        { name: 'position', type: "'fixed' | 'absolute'", default: "'fixed'", description: 'Bottom of the window, or of the nearest positioned parent (a panel, a modal).' },
        { name: 'aria-label', type: 'string', default: "'Actions for the selection'", description: 'Name of the toolbar.' },
      ],
    },
  ],
  a11y: [
    'A toolbar: Tab enters it once, arrow keys move between the actions.',
    'A polite live region announces the count when the bar appears and whenever the selection changes; the bar never steals focus.',
    'Icon-only on phones keeps each button named, because the hidden text stays in the accessible name.',
  ],
  demos: [
    { title: 'Bulk actions for a selection', description: 'Pick files: the bar slides up; × or Escape clears.', Demo: Selection },
    { title: 'Own label', description: 'For "select all matching" or any action set that is not a plain count.', Demo: CustomLabel },
  ],
}

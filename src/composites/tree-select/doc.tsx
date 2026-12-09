import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { SERVICE_TREE } from '../_demo/pickers'
import { TreeSelect } from './component'

function Multiple() {
  const [ids, setIds] = useState<string[]>(['checkout', 'billing', 'search'])
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <TreeSelect label="Services" items={SERVICE_TREE} selectionMode="multiple" value={ids} onChange={setIds} showSearch fullWidth description="A fully checked team shows as one chip." />
      <p className="text-sm text-muted">Value: {ids.join(', ') || 'none'}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'tree-select',
  name: 'TreeSelect',
  group: 'Inputs & feedback',
  description: 'A select whose dropdown is a tree: pick one node, or check leaves with tri-state parents. Checked branches collapse into one chip, search keeps matching branches.',
  covers: ['AntD TreeSelect', 'AntD TreeSelect treeCheckable / SHOW_PARENT / showSearch'],
  builtFrom: ['Tree (kit composite)', 'Popover', 'SearchField', 'Chip', 'Button', 'Select trigger styles (selectVariants)'],
  props: [
    {
      component: 'TreeSelect',
      rows: [
        { name: 'items', type: 'TreeNode[]', description: 'Same nodes as Tree: { id, label, children?, disabled? }' },
        { name: 'selectionMode', type: '"single" | "multiple"', default: '"single"', description: 'One node (closes on pick) or checkable leaves.' },
        { name: 'value / defaultValue / onChange', type: 'string[]', description: 'Selected ids; leaf ids in multiple mode.' },
        { name: 'showSearch', type: 'boolean', default: 'false', description: 'Filter that keeps ancestors of matches.' },
        { name: 'maxTagCount', type: 'number', default: '2', description: 'Chips before "+N".' },
        { name: 'label / aria-label / placeholder / description / isDisabled / fullWidth', type: '…', description: 'As on HeroUI fields.' },
      ],
    },
  ],
  a11y: ['The trigger is a button named by its label and value; the dropdown is a WAI-ARIA tree with aria-checked="mixed" parents.', 'Esc closes and returns focus to the trigger.'],
  demos: [
    { title: 'Checkable with search', Demo: Multiple },
    { title: 'Single node', Demo: () => <TreeSelect label="Owner team" items={SERVICE_TREE} defaultValue={['auth']} className="w-72" /> },
  ],
}

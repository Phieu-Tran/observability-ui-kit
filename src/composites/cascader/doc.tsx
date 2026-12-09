import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { CATEGORIES, LOCATIONS } from '../_demo/pickers'
import { Cascader } from './component'

function Controlled() {
  const [path, setPath] = useState<string[]>(['vn', 'hcm', 'd1'])
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Cascader label="Office location" options={LOCATIONS} value={path} onChange={setPath} showSearch fullWidth description="Country, city, district. Type to search every path." />
      <p className="text-sm text-muted">Value: {path.join(' › ') || 'none'}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'cascader',
  name: 'Cascader',
  group: 'Inputs & feedback',
  description: 'Pick a value from a hierarchy in cascading columns: each choice opens the next column. Search finds any path; disabled branches stay visible but cannot be chosen.',
  covers: ['AntD Cascader', 'AntD Cascader showSearch / changeOnSelect / expandTrigger'],
  builtFrom: ['Popover', 'ListBox', 'SearchField', 'Label', 'Select trigger styles (selectVariants)'],
  props: [
    {
      component: 'Cascader',
      rows: [
        { name: 'options', type: 'CascaderOption[]', description: '{ value, label, children?, disabled? }' },
        { name: 'value / defaultValue / onChange', type: 'string[]', description: 'Path of values from the root; onChange also gets the options.' },
        { name: 'label / aria-label', type: 'ReactNode / string', description: 'Visible label, or a name when there is none.' },
        { name: 'changeOnSelect', type: 'boolean', default: 'false', description: 'A parent can be the value, not only a leaf.' },
        { name: 'expandTrigger', type: '"click" | "hover"', default: '"click"', description: 'Open the next column on click or on hover.' },
        { name: 'showSearch', type: 'boolean', default: 'false', description: 'Search box that lists matching paths.' },
        { name: 'separator', type: 'string', default: '" / "', description: 'Between labels in the trigger.' },
        { name: 'description / isDisabled / fullWidth', type: '…', description: 'As on HeroUI fields.' },
      ],
    },
  ],
  a11y: [
    'The trigger is a button named by its label and current value; it opens a labelled dialog.',
    'Each column is a HeroUI ListBox: ↑/↓ move, Enter chooses, → opens the next column, ← goes back (mirrored in RTL).',
  ],
  demos: [
    { title: 'Location with search', Demo: Controlled },
    { title: 'Any level (changeOnSelect), hover to expand', Demo: () => <Cascader label="Category" options={CATEGORIES} changeOnSelect expandTrigger="hover" className="w-72" /> },
    { title: 'Disabled', Demo: () => <Cascader label="Region" options={LOCATIONS} defaultValue={['jp', 'tokyo']} isDisabled className="w-72" /> },
  ],
}

import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { InlineSelect } from './component'

const RANGES = [
  { id: '15m', label: 'last 15 minutes' },
  { id: '1h', label: 'last hour' },
  { id: '24h', label: 'last 24 hours' },
  { id: '7d', label: 'last 7 days' },
]
const SERVICES = [
  { id: 'checkout', label: 'checkout' },
  { id: 'payments', label: 'payments' },
  { id: 'search', label: 'search' },
  { id: 'auth', label: 'auth' },
]

function Sentence() {
  const [range, setRange] = useState('1h')
  const [services, setServices] = useState(['checkout', 'payments'])
  return (
    <div className="flex flex-col gap-2">
      <p className="text-lg">
        Show errors from{' '}
        <InlineSelect aria-label="Services" maxWidth="18rem" selectionMode="multiple" placeholder="all services" options={SERVICES} value={services} onChange={setServices} /> in the{' '}
        <InlineSelect aria-label="Time range" options={RANGES} value={range} onChange={setRange} />.
      </p>
      <span className="text-xs text-muted">
        range={range} · services={services.join(',') || 'all'}
      </span>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'inline-select',
  name: 'InlineSelect',
  group: 'Inputs & feedback',
  description:
    'A choice inside a sentence: "Show errors from [checkout] in the [last hour]". The value reads as part of the text, in the accent colour with a small chevron, and opens a list when pressed. Good for filters and settings that read better as words than as a form; single or multiple picks.',
  covers: ['HeroUI Pro Inline Select', 'Linear and Notion inline filters', 'AntD Select variant="borderless"', 'GitHub inline filters'],
  builtFrom: ['Dropdown', 'Label', 'Description', 'React Aria Button'],
  props: [
    {
      component: 'InlineSelect',
      rows: [
        { name: 'options', type: '{ id, label, description? }[]', description: 'Label is what the sentence shows; description only appears in the list.' },
        { name: 'aria-label', type: 'string', description: 'Required: the words around it are not its label ("Time range").' },
        { name: 'value / defaultValue / onChange', type: 'string, or string[] with selectionMode="multiple"', description: 'The pick.' },
        { name: 'selectionMode', type: "'single' | 'multiple'", default: "'single'", description: 'Multiple picks are written with commas.' },
        { name: 'placeholder', type: 'string', description: 'Text when nothing is picked ("all services").' },
        { name: 'maxWidth', type: 'string', default: "'12rem'", description: 'Longest value before it is cut with an ellipsis.' },
        { name: 'name', type: 'string', description: 'Form field name; each pick is sent as a hidden input.' },
        { name: 'placement / isDisabled', type: '…', default: "'bottom start'", description: 'Where the list opens; disable the choice.' },
      ],
    },
  ],
  a11y: [
    'A button named by its aria-label and current value ("Time range, last hour") that opens a menu of checkable items: arrow keys, type-ahead, Escape to close. It renders only inline elements, so it is valid inside a paragraph.',
    'Give every InlineSelect an aria-label, because the sentence around it does not label it for assistive tech.',
  ],
  demos: [
    { title: 'Filter sentence', description: 'One single and one multiple pick.', Demo: Sentence },
    {
      title: 'In a setting',
      Demo: () => (
        <p className="text-sm">
          Send me a digest{' '}
          <InlineSelect
            aria-label="Digest frequency"
            defaultValue="weekly"
            options={[
              { id: 'daily', label: 'every day', description: 'At 8:00 in your time zone' },
              { id: 'weekly', label: 'every Monday', description: 'A summary of the week' },
              { id: 'never', label: 'never' },
            ]}
          />{' '}
          by email.
        </p>
      ),
    },
  ],
}

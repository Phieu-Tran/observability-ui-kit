import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { QueryBar, type ParsedQuery, type QueryField } from './component'

const FIELDS: QueryField[] = [
  { key: 'service', values: ['api-gateway', 'checkout', 'auth', 'search', 'billing'], description: 'Service name' },
  { key: 'level', values: ['error', 'warn', 'info', 'debug'], description: 'Log level' },
  { key: 'status', values: ['ok', 'error'], description: 'Span status' },
  { key: 'env', values: ['prod', 'staging'], description: 'Environment' },
]

function Demo() {
  const [last, setLast] = useState<ParsedQuery | null>(null)
  return (
    <div className="flex w-full flex-col gap-3">
      <QueryBar fields={FIELDS} defaultValue="service:checkout -level:debug timeout" onSubmit={(_, p) => setLast(p)} />
      <pre className="overflow-x-auto rounded-xl bg-surface-secondary p-3 text-xs">{last ? JSON.stringify(last, null, 2) : 'Press Enter or Search'}</pre>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'query-bar',
  name: 'QueryBar',
  group: 'Observability',
  description: 'A search bar that understands filters: type a field name to get its values, committed filters become removable tags, "-key:value" excludes, free text stays free text. Backspace in an empty box removes the last filter.',
  covers: ['Datadog / Kibana search bar', 'GitHub filter syntax'],
  builtFrom: ['TagGroup + Tag.RemoveButton', 'Button', 'combobox pattern'],
  props: [
    {
      component: 'QueryBar',
      rows: [
        { name: 'fields', type: '{ key, values?, description? }[]', description: 'Filterable fields and their known values.' },
        { name: 'value / defaultValue / onChange', type: 'string', description: 'The query string.' },
        { name: 'onSubmit', type: '(query, { filters, text }) => void', description: 'Enter or the Search button.' },
        { name: 'placeholder / aria-label', type: 'string', description: 'Prompt and name.' },
      ],
    },
    { component: 'parseQuery', rows: [{ name: 'parseQuery(q, fields)', type: '{ filters, text }', description: 'Use it server-side or in tests.' }] },
  ],
  a11y: ['The input is a combobox with aria-activedescendant; ↑/↓ choose, Tab or Enter accepts, Esc closes.', 'Filters are a TagGroup: arrow keys move between tags, Delete or the remove button drops one.'],
  demos: [
    { title: 'Logs query', Demo },
    { title: 'Empty', Demo: () => <QueryBar fields={FIELDS} className="w-full" /> },
  ],
}

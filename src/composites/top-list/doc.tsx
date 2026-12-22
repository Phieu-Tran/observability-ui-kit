import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { TopList } from './component'

const PATHS = [
  { id: '/checkout', label: '/checkout', value: 4210 },
  { id: '/cart', label: '/cart', value: 2874 },
  { id: '/search', label: '/search', value: 1932 },
  { id: '/charge', label: '/charge', value: 804 },
  { id: '/wp-login.php', label: '/wp-login.php', value: 311 },
  { id: '/health', label: '/health', value: 96 },
]

function Selectable() {
  const [path, setPath] = useState<string | null>('/charge')
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <TopList aria-label="Top paths" items={PATHS} mono selectedId={path} onSelect={(id) => setPath(id === path ? null : id)} />
      <p className="text-sm text-muted">{path ? `Filtered by ${path}` : 'Press a path to filter.'}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'top-list',
  name: 'TopList',
  group: 'Data display',
  description: 'The most frequent values of one field with count, share and a bar behind the text. Press a value to filter the page by it. For top paths, IPs, referrers, error messages, countries and best-selling products.',
  covers: ['VictoriaLogs facets', 'Grafana Logs Drilldown fields', 'Plausible / Vercel Analytics top pages'],
  builtFrom: ['Button'],
  props: [
    {
      component: 'TopList',
      rows: [
        { name: 'items', type: '{ id, label, value, icon?, hint? }[]', description: 'Any order; the list sorts by value.' },
        { name: 'total', type: 'number', description: 'What 100% is. Default the sum of items; pass the real total when the list was cut by the server.' },
        { name: 'limit', type: 'number', default: '5', description: 'Rows shown. The selected value stays visible below the top ones.' },
        { name: 'onSelect / selectedId', type: '(id) => void / string', description: 'Rows become toggle buttons.' },
        { name: 'mono', type: 'boolean', description: 'Monospace labels for paths and IPs.' },
        { name: 'formatValue / emptyText', type: '(v) => string / ReactNode', description: 'Bytes instead of counts; words when nothing matches.' },
      ],
    },
    { component: 'countBy', rows: [{ name: 'countBy(rows, key)', type: 'TopListItem[]', description: 'Counts values of a field in the browser; on a server use a GROUP BY.' }] },
  ],
  a11y: ['An ordered list named by aria-label; selectable rows are toggle buttons with aria-pressed.', 'The bar is decorative: count and share are text.'],
  demos: [
    { title: 'Filter by value', Demo: Selectable },
    { title: 'Read only', Demo: () => <TopList aria-label="Top countries" className="max-w-md" limit={3} items={[{ id: 'vn', label: 'Vietnam', value: 620 }, { id: 'sg', label: 'Singapore', value: 214 }, { id: 'de', label: 'Germany', value: 90 }]} /> },
  ],
}

import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { BarChart } from './component'

const Q = ['Q1', 'Q2', 'Q3', 'Q4']

function Pressable() {
  const [sel, setSel] = useState<string | null>(null)
  const cats = ['api-gateway', 'checkout', 'billing', 'search', 'auth']
  return (
    <div className="flex w-full flex-col gap-2">
      <BarChart
        title="Errors by service"
        orientation="horizontal"
        categories={cats}
        series={[{ id: 'err', name: 'Errors', data: [412, 286, 198, 74, 31] }]}
        showValues
        selected={sel}
        onSelect={(c) => setSel((s) => (s === c ? null : c))}
      />
      <p className="text-sm text-muted" aria-live="polite">{sel ? `Showing errors of ${sel}` : 'All services'}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'bar-chart',
  name: 'BarChart',
  group: 'Charts',
  description: 'Columns or horizontal bars on Recharts, grouped or stacked, with rounded data ends, a 2px surface gap between stacked segments, a soft hover cursor, HeroUI tooltip card and table view.',
  covers: ['Tabler chart (bar, column, stacked)', 'AntD Progress list (ranking)'],
  builtFrom: ['Recharts (as in HeroUI Pro)', 'ChartLegend', 'Table (data view)', 'chart palette tokens'],
  props: [
    {
      component: 'BarChart',
      rows: [
        { name: 'categories', type: 'string[]', description: 'One group per category.' },
        { name: 'series', type: '{ id, name, data, slot?, color? }[]', description: 'One value per category. `color` (e.g. var(--danger)) when a series is a state, not an identity.' },
        { name: 'orientation', type: '"vertical" | "horizontal"', default: '"vertical"', description: 'Columns or bars.' },
        { name: 'stacked', type: 'boolean', default: 'false', description: 'Stack only when series sum to a whole.' },
        { name: 'showValues', type: 'boolean', default: 'false', description: 'Value at the bar end (single series).' },
        { name: 'height', type: 'number', description: 'Auto from category count when horizontal.' },
        { name: 'formatValue', type: '(v) => string', description: 'Axis and tooltip format.' },
        { name: 'onSelect', type: '(category, index, seriesId) => void', description: 'Bars become pressable: drill down or filter the page. Keyboard: one button per category, shown when it has focus.' },
        { name: 'selected', type: 'string | null', description: 'The category kept bright; the others fade.' },
      ],
    },
  ],
  a11y: ['Data-table toggle; legend for 2+ series; values in tooltips as text.', 'With onSelect, Tab reaches a row of category buttons (pressed state when one is selected), so the mouse is never required.'],
  demos: [
    { title: 'Press a bar', description: 'Pressing a bar filters by its category; press it again to clear.', Demo: Pressable },
    {
      title: 'Grouped columns',
      Demo: () => (
        <BarChart
          title="Signups by channel"
          categories={Q}
          series={[
            { id: 'organic', name: 'Organic', data: [420, 510, 580, 640] },
            { id: 'paid', name: 'Paid', data: [300, 280, 360, 410] },
            { id: 'referral', name: 'Referral', data: [120, 160, 150, 210] },
          ]}
        />
      ),
    },
    {
      title: 'Stacked (parts of a whole)',
      Demo: () => (
        <BarChart
          title="Tickets by status"
          stacked
          categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
          series={[
            { id: 'closed', name: 'Closed', data: [32, 41, 38, 45, 50] },
            { id: 'open', name: 'Open', data: [12, 9, 15, 8, 6] },
            { id: 'new', name: 'New', data: [6, 11, 7, 9, 4] },
          ]}
        />
      ),
    },
    {
      title: 'Horizontal ranking with values',
      Demo: () => (
        <BarChart
          title="Top services by requests"
          orientation="horizontal"
          showValues
          categories={['api-gateway', 'checkout', 'auth', 'search', 'billing']}
          series={[{ id: 'req', name: 'Requests', data: [18400, 9200, 7600, 6100, 3300] }]}
        />
      ),
    },
  ],
}

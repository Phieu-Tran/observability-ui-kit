import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { Honeycomb, type HealthStatus, type HoneycombItem } from './component'

const STATUSES: HealthStatus[] = ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'warning', 'ok', 'ok', 'critical', 'ok', 'ok', 'maintenance', 'ok', 'ok', 'unknown', 'ok', 'ok', 'ok', 'warning']
const HOSTS: HoneycombItem[] = Array.from({ length: 40 }, (_, i) => {
  const status = STATUSES[i % STATUSES.length]
  const cpu = status === 'critical' ? 97 : status === 'warning' ? 86 : 20 + ((i * 37) % 50)
  return { id: `h${i}`, label: `web-${String(i + 1).padStart(2, '0')}`, status, detail: `CPU ${cpu}%` }
})

function Selectable() {
  const [sel, setSel] = useState<string>()
  const picked = HOSTS.find((h) => h.id === sel)
  return (
    <div className="flex w-full flex-col gap-3">
      <Honeycomb aria-label="Web servers" items={HOSTS} selectedId={sel} onSelect={setSel} />
      <p className="text-sm text-muted" aria-live="polite">
        {picked ? `Selected ${picked.label} (${picked.detail})` : 'Click a cell or press Enter on it.'}
      </p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'honeycomb',
  name: 'Honeycomb',
  group: 'Observability',
  description: 'Many hosts, pods or devices at a glance: one hexagon each, worst first, with a glyph on every problem cell and a count per status. Arrow keys move between cells; a tooltip names the host.',
  covers: ['Zabbix Honeycomb widget', 'Checkmk site overview', 'Datadog host map'],
  builtFrom: ['Tooltip', 'semantic status tokens'],
  props: [
    {
      component: 'Honeycomb',
      rows: [
        { name: 'items', type: '{ id, label, status, detail? }[]', description: 'status: critical | warning | ok | maintenance | unknown. detail goes in the tooltip and the accessible name.' },
        { name: 'onSelect / selectedId', type: '(id) => void / string', description: 'Open the item (usually in an EntityDrawer) and mark it.' },
        { name: 'okTone', type: '"accent" | "neutral" | "success"', default: '"accent"', description: 'Colour of OK cells. Problems always use danger / warning.' },
        { name: 'tint', type: '"solid" | "soft"', default: '"solid"', description: 'Problem cells filled, or tinted for calmer wall screens.' },
        { name: 'size', type: '"sm" | "md" | "lg"', default: '"md"', description: 'sm hides the glyphs; use it only with the legend.' },
        { name: 'sort', type: '"status" | "none"', default: '"status"', description: 'Worst first, or keep your order (e.g. rack position).' },
      ],
    },
  ],
  a11y: [
    'One tab stop for the whole grid; arrow keys, Home and End move between cells (roving tabindex).',
    'Each cell is a button named "host: status, detail"; problem cells also carry a glyph (! ? –), so status is not colour alone.',
    'The legend under the grid repeats the count per status as text.',
  ],
  demos: [
    { title: 'Fleet, worst first', description: 'Click a cell to select it.', Demo: Selectable },
    { title: 'Grey OK cells, soft problems, small', Demo: () => <Honeycomb aria-label="Pods" items={HOSTS} okTone="neutral" tint="soft" size="sm" /> },
  ],
}

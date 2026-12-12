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

const CLUSTERS = ['vsphere-01', 'vsphere-02', 'proxmox-01', 'k8s-prod', 'k8s-staging', 'dev-lab']
/** ~900 hosts in six clusters: past rollupAbove each cluster is one cell. */
const MANY: HoneycombItem[] = Array.from({ length: 900 }, (_, i) => {
  const status = i % 97 === 3 ? 'critical' : i % 41 === 5 ? 'warning' : i % 151 === 7 ? 'unknown' : 'ok'
  const c = CLUSTERS[(i * 7) % CLUSTERS.length]
  return { id: `m${i}`, label: `${c}-${String(i).padStart(3, '0')}`, status, group: c }
})
const GROUPED: HoneycombItem[] = HOSTS.map((h, i) => ({ ...h, group: CLUSTERS[i % 3] }))

function RolledUp() {
  const [group, setGroup] = useState<string | null>(null)
  const items = group ? MANY.filter((m) => m.group === group) : MANY
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-sm text-muted" aria-live="polite">
        {group ? (
          <>
            {items.length} hosts in {group} ·{' '}
            <button type="button" className="text-accent underline" onClick={() => setGroup(null)}>
              back to every cluster
            </button>
          </>
        ) : (
          `${MANY.length} hosts`
        )}
      </p>
      <Honeycomb aria-label="Fleet" items={items} size="sm" grouped={!group} onSelectGroup={setGroup} />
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
        { name: 'items[].group', type: 'string', description: 'The cluster, site or rack: items with a group are drawn one block per group, worst group first, each with a heading. Small groups share a row.' },
        { name: 'grouped', type: 'boolean', default: 'true', description: 'false draws one flat grid even when items carry a group (e.g. once the page is scoped to one cluster).' },
        { name: 'rollupAbove', type: 'number', default: '300', description: 'Past this many items each group becomes one cell with its worst status and "problems / hosts", so thousands of hosts stay fast and readable. 0 never rolls up.' },
        { name: 'onSelectGroup', type: '(group) => void', description: 'A group heading or a rolled-up group was picked: filter the page to it.' },
        { name: 'groupIcon', type: '(group) => ReactNode', description: 'An icon before each group name, e.g. a ServiceLogo when the groups are Prometheus jobs. One host can be an item in several groups (give each item its own id).' },
      ],
    },
  ],
  a11y: [
    'One tab stop for the whole grid; arrow keys, Home and End move between cells (roving tabindex).',
    'Each cell is a button named "host: status, detail"; problem cells also carry a glyph (! ? –), so status is not colour alone.',
    'The legend under the grid repeats the count per status as text.',
    'Grouped: each group is a labelled section with its own grid (one tab stop each); a rolled-up group is a button named "group: worst status, N of M with problems".',
  ],
  demos: [
    { title: 'Fleet, worst first', description: 'Click a cell to select it.', Demo: Selectable },
    { title: 'Grey OK cells, soft problems, small', Demo: () => <Honeycomb aria-label="Pods" items={HOSTS} okTone="neutral" tint="soft" size="sm" /> },
    { title: 'Grouped by cluster', description: 'Items with a group: one block per cluster, worst first.', Demo: () => <Honeycomb aria-label="Hosts by cluster" items={GROUPED} /> },
    { title: '900 hosts, rolled up', description: 'Past rollupAbove each cluster is one cell; pick one to see its hosts.', Demo: RolledUp },
  ],
}

import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { SEVERITY_ORDER, SeverityBadge, SeverityFilter, type Severity } from './component'

function Filter() {
  const [v, setV] = useState<Severity[]>(['critical', 'high'])
  return (
    <div className="flex flex-col gap-2">
      <SeverityFilter value={v} onChange={setV} counts={{ critical: 2, high: 5, medium: 11, low: 4, info: 20 }} />
      <p className="text-sm text-muted" aria-live="polite">Showing: {v.length ? v.join(', ') : 'all'}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'severity',
  name: 'SeverityBadge / SeverityFilter',
  group: 'Observability',
  description: 'One 5-level severity scale for alerts, incidents, problems and issues: Critical, High, Medium, Low, Info, each with its own icon and word, plus a filter with counts per level.',
  covers: ['Dynatrace severity levels', 'Zabbix problems by severity', 'PagerDuty / Opsgenie priorities'],
  builtFrom: ['ToggleButtonGroup', 'semantic status tokens'],
  props: [
    { component: 'SeverityBadge', rows: [{ name: 'severity', type: '"critical" | "high" | "medium" | "low" | "info"', description: 'The level.' }, { name: 'showLevel', type: 'boolean', description: '"S1 Critical" for teams that talk in levels.' }, { name: 'size', type: '"sm" | "md"', default: '"sm"', description: 'Badge size.' }] },
    { component: 'SeverityFilter', rows: [{ name: 'counts', type: 'Partial<Record<Severity, number>>', description: 'Items per level.' }, { name: 'value / onChange', type: 'Severity[]', description: 'Selected levels; empty means all.' }] },
  ],
  a11y: ['Every level has a different icon and its name in text, so Critical and High stay apart without colour.', 'The filter is a toggle group: each level is a pressed / not pressed button with its count.'],
  demos: [
    { title: 'All levels', Demo: () => <div className="flex flex-wrap gap-2">{SEVERITY_ORDER.map((s) => <SeverityBadge key={s} severity={s} />)}</div> },
    { title: 'With level numbers, medium size', Demo: () => <div className="flex flex-wrap gap-2">{SEVERITY_ORDER.map((s) => <SeverityBadge key={s} severity={s} size="md" showLevel />)}</div> },
    { title: 'Filter with counts', Demo: Filter },
  ],
}

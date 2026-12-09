import type { CompositeDoc } from '../../../composites/types'
import { IncidentTimeline, type IncidentEvent } from './component'

const at = (h: number, m: number) => new Date(2026, 11, 9, h, m)
const MAI = { name: 'Mai Tran', initials: 'MT' }
const DUC = { name: 'Duc Nguyen', initials: 'DN' }
const EVENTS: IncidentEvent[] = [
  { id: '1', kind: 'detected', time: at(14, 23), title: 'billing 5xx above 50%', actor: { name: 'Acme monitors', initials: 'AM' } },
  { id: '2', kind: 'alert', time: at(14, 23), title: 'Paged primary on-call' },
  { id: '3', kind: 'acknowledged', time: at(14, 26), title: 'Acknowledged', actor: MAI },
  { id: '4', kind: 'comment', time: at(14, 28), title: 'Note', actor: DUC, body: 'Started right after billing v5.0.3 rolled out.' },
  { id: '5', kind: 'rollback', time: at(14, 31), title: 'Rolled back billing to v4.9', actor: MAI },
  { id: '6', kind: 'mitigated', time: at(14, 34), title: 'Error rate back under 1%' },
  { id: '7', kind: 'resolved', time: at(15, 2), title: 'Resolved', actor: MAI },
]

export const doc: CompositeDoc = {
  slug: 'incident-timeline',
  name: 'IncidentTimeline',
  group: 'Observability',
  description: 'An incident from detection to resolution: typed events with icons, who did what, the gap since the previous step, and time to acknowledge, mitigate and resolve on top.',
  covers: ['PagerDuty incident timeline', 'incident.io timeline', 'postmortem timelines'],
  builtFrom: ['Avatar', '@gravity-ui/icons', 'semantic tokens'],
  props: [
    {
      component: 'IncidentTimeline',
      rows: [
        { name: 'events', type: '{ id, kind, time, title, actor?, body? }[]', description: 'Kinds: detected, alert, acknowledged, comment, deploy, rollback, mitigated, resolved.' },
        { name: 'showSummary', type: 'boolean', default: 'true', description: 'MTTA / time to mitigate / MTTR.' },
        { name: 'aria-label', type: 'string', default: '"Incident timeline"', description: 'Name of the list.' },
      ],
    },
  ],
  a11y: ['An ordered list; each event starts with its kind as text ("Rollback:") and has a <time>.', 'Summary numbers are a description list.'],
  demos: [
    { title: 'Billing outage', Demo: () => <IncidentTimeline events={EVENTS} /> },
    { title: 'Ongoing (no summary)', Demo: () => <IncidentTimeline events={EVENTS.slice(0, 4)} showSummary={false} /> },
  ],
}

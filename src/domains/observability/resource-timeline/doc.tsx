import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { ResourceTimeline, type TimelineLane } from './component'

const LANES: TimelineLane[] = [
  { id: 'a', label: 'billing-api-1', meta: 'billing · sgp-k8s-03', segments: [{ from: -60, to: -30, state: 'Running', tone: 'accent' }, { from: -30, to: -29, state: 'Restarting', tone: 'warning' }, { from: -29, to: -12, state: 'Running', tone: 'accent' }, { from: -12, to: 0, state: 'CrashLoopBackOff', tone: 'danger' }] },
  { id: 'b', label: 'billing-api-2', meta: 'billing · sgp-k8s-05', segments: [{ from: -60, to: 0, state: 'Running', tone: 'accent' }] },
  { id: 'c', label: 'checkout-api-7', meta: 'checkout · unscheduled', segments: [{ from: -60, to: -6, state: 'Not created', tone: 'neutral' }, { from: -6, to: 0, state: 'Pending', tone: 'warning' }] },
]
const fmt = (t: number) => (t >= 0 ? 'now' : `${-t} min ago`)

function Synced() {
  const [hover, setHover] = useState<string | null>(null)
  return (
    <div className="flex w-full flex-col gap-3">
      <ResourceTimeline aria-label="Pods" lanes={LANES} range={[-60, 0]} formatTime={fmt} highlightId={hover ?? undefined} onHover={setHover} onSelect={setHover} />
      <ul className="flex gap-2 text-sm" aria-label="Pod table stand-in">
        {LANES.map((l) => (
          <li key={l.id} onMouseEnter={() => setHover(l.id)} onMouseLeave={() => setHover(null)} className={`rounded-lg px-2 py-1 font-mono ${hover === l.id ? 'bg-accent-soft' : 'bg-surface-secondary'}`}>
            {l.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'resource-timeline',
  name: 'ResourceTimeline',
  group: 'Observability',
  description: 'What each resource was doing over time, one swimlane per pod, job or host: phase bars, deploys and config changes as lines across all lanes, hover synced with a table beside it.',
  covers: ['Komodor timeline', 'Radar replay timeline', 'Gantt of resource states'],
  builtFrom: ['Tooltip', 'semantic status tokens'],
  props: [
    {
      component: 'ResourceTimeline',
      rows: [
        { name: 'lanes', type: '{ id, label, meta?, segments: { from, to, state, tone }[] }[]', description: 'tone: accent (normal), warning, danger, neutral (not there / done; drawn hatched).' },
        { name: 'range / formatTime', type: '[from, to] / (t) => string', description: 'Any numeric scale: minutes ago, epoch ms. formatTime writes ticks, tooltips and the spoken text.' },
        { name: 'markers', type: '{ at, label, kind? }[]', description: 'Deploys, config changes, incidents across every lane, listed under the lanes too.' },
        { name: 'highlightId / onHover', type: 'string / (id | null) => void', description: 'Sync with a table: hover a row there, the lane lights up, and back.' },
        { name: 'onSelect', type: '(id) => void', description: 'Lane labels become buttons (open the resource).' },
      ],
    },
  ],
  a11y: ['Each lane reads as a sentence: "pod: Running 60 min ago to 30 min ago, Restarting …"; the bars are decorative.', 'With onSelect the lane label is a button; focusing it highlights the lane like hover.'],
  demos: [
    { title: 'Pods, with a deploy', Demo: () => <ResourceTimeline aria-label="Pods" lanes={LANES} range={[-60, 0]} formatTime={fmt} markers={[{ at: -31, label: 'v5.0.3 deployed', kind: 'deploy' }, { at: -12, label: 'DB down', kind: 'incident' }]} /> },
    { title: 'Hover synced with a table', Demo: Synced },
  ],
}

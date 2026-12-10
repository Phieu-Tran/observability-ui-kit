import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import type { LogEntry } from '../log-viewer/component'
import { LogPatterns, templateOf } from './component'

const MSGS: [LogEntry['level'], string][] = [
  ['INFO', 'Request completed 200 OK in 42ms'],
  ['INFO', 'Request completed 200 OK in 87ms'],
  ['ERROR', 'Upstream timeout after 30000ms calling 10.0.4.12:5432'],
  ['ERROR', 'Upstream timeout after 30000ms calling 10.0.4.17:5432'],
  ['WARN', 'Retrying request (attempt 2/3)'],
  ['WARN', 'Retrying request (attempt 3/3)'],
  ['INFO', 'User session created for 8c1f2a9b3d'],
]
const LINES: LogEntry[] = Array.from({ length: 60 }, (_, i) => {
  const [level, message] = MSGS[(i * 7) % MSGS.length]
  return { id: `l${i}`, time: new Date(Date.UTC(2026, 11, 9, 7, i)), level, service: ['checkout', 'billing', 'auth'][i % 3], message }
})

function Selectable() {
  const [sel, setSel] = useState<string>()
  return (
    <div className="flex w-full flex-col gap-2">
      <LogPatterns lines={LINES} onSelect={(p) => setSel(p.template)} />
      <p className="text-sm text-muted" aria-live="polite">{sel ? `Would filter to: ${sel}` : `"${MSGS[2][1]}" → "${templateOf(MSGS[2][1])}"`}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'log-patterns',
  name: 'LogPatterns',
  group: 'Observability',
  description: 'Log lines folded into patterns: numbers, ids, IPs and durations become <*>, then each pattern shows its count, share, worst level, services and a trend. The fastest way to see what a flood of lines is saying.',
  covers: ['Grafana Logs Drilldown Patterns', 'Coroot log patterns', 'Datadog log patterns', 'Elastic categorization'],
  builtFrom: ['Sparkline', 'Button'],
  props: [
    {
      component: 'LogPatterns',
      rows: [
        { name: 'lines', type: 'LogEntry[]', description: 'The same lines LogViewer takes.' },
        { name: 'onSelect', type: '(pattern) => void', description: 'Adds a "Show lines" button per pattern.' },
        { name: 'buckets / max', type: 'number / number', default: '12 / 20', description: 'Trend resolution and how many patterns to list.' },
        { name: 'templateOf / findPatterns', type: 'functions', description: 'Exported for search and tests.' },
      ],
    },
  ],
  a11y: ['A list; each pattern shows its level as a word (not only colour), and the trend has a spoken summary.'],
  demos: [
    { title: 'Patterns with "Show lines"', Demo: Selectable },
    { title: 'Read-only, top 3', Demo: () => <LogPatterns lines={LINES} max={3} /> },
  ],
}

import { useEffect, useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { LogViewer, type LogEntry } from './component'

const MSG = ['GET /api/cart 200 in 42 ms', 'Charge declined: insufficient funds', 'Retrying card-processor (attempt 2)', 'Cache miss for user:1842', 'upstream connect error: 502', 'Order ord_9123 created']
const LEVELS = ['INFO', 'WARN', 'INFO', 'DEBUG', 'ERROR', 'INFO'] as const
const make = (i: number): LogEntry => ({
  id: String(i),
  time: new Date(2026, 11, 9, 14, 20, i * 3),
  level: LEVELS[i % 6],
  service: ['checkout', 'billing', 'billing', 'search', 'billing', 'checkout'][i % 6],
  message: MSG[i % 6],
  traceId: i % 6 === 4 ? '9f3a31af' : undefined,
  attributes: { host: `node-${(i % 4) + 1}`, region: 'ap-southeast-1' },
})

/** 20 000 lines, a new one every 200 ms: only the ~40 in view are in the page. */
function Big() {
  const [lines, setLines] = useState(() => Array.from({ length: 20_000 }, (_, i) => make(i)))
  useEffect(() => {
    const t = window.setInterval(() => setLines((l) => [...l, make(l.length)]), 200)
    return () => window.clearInterval(t)
  }, [])
  return <LogViewer lines={lines} follow maxHeight={360} aria-label="Large log" toolbar={<span className="text-xs text-muted tabular-nums">{lines.length.toLocaleString()} lines</span>} />
}

function Live() {
  const [lines, setLines] = useState(() => Array.from({ length: 12 }, (_, i) => make(i)))
  useEffect(() => {
    const t = window.setInterval(() => setLines((l) => [...l.slice(-60), make(l.length)]), 1500)
    return () => window.clearInterval(t)
  }, [])
  return <LogViewer lines={lines} follow maxHeight={280} highlight="billing" />
}

export const doc: CompositeDoc = {
  slug: 'log-viewer',
  name: 'LogViewer',
  group: 'Observability',
  description: 'A terminal-style log stream: monospace lines with level, service and highlighted matches; expand a line for its attributes and trace; wrap toggle; follow mode with "Jump to latest" when you scroll away. Long logs are virtualized: only the lines in view are drawn.',
  covers: ['Grafana Loki logs panel', 'Datadog live tail', 'Kibana Discover', 'virtualized log lists (only the lines in view are drawn)'],
  builtFrom: ['Switch', 'Button', 'StatusDot', 'role="log"'],
  props: [
    {
      component: 'LogViewer',
      rows: [
        { name: 'lines', type: '{ id, time, level, service, message, traceId?, attributes? }[]', description: 'Oldest first.' },
        { name: 'highlight', type: 'string', description: 'Marks matches in messages.' },
        { name: 'follow', type: 'boolean', description: 'Stick to the newest line; polite live region.' },
        { name: 'onOpenTrace', type: '(traceId) => void', description: 'Button in expanded lines with a trace.' },
        { name: 'virtualize', type: 'number | false', default: '300', description: 'Above this many lines only the lines in view (and a margin) are drawn; expanded and wrapped lines are measured. `false` draws all.' },
        { name: 'maxHeight / toolbar / aria-label', type: 'number / ReactNode / string', default: '480', description: 'Layout and name.' },
      ],
    },
  ],
  a11y: ['role="log" region, focusable for keyboard scrolling; each line is a button with aria-expanded.', 'Levels are words (ERROR, WARN), never colour alone; errors also get a red edge.', 'With many lines only those in view are in the page (screen readers read what is on screen); scrolling brings the others in.'],
  demos: [
    { title: 'Live tail', Demo: Live },
    { title: 'Search results', Demo: () => <LogViewer lines={Array.from({ length: 8 }, (_, i) => make(i))} highlight="502" /> },
    { title: '20 000 lines, virtualized', description: 'Scroll, expand a line, turn wrapping on: only what is in view is drawn.', Demo: Big },
  ],
}

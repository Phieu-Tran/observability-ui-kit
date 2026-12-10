import { useState } from 'react'
import { Button, Link } from '@heroui/react'
import { ArrowDownToLine } from '@gravity-ui/icons'
import { BarChart } from '../../composites/bar-chart/component'
import { LineChart } from '../../composites/line-chart/component'
import type { BlockDoc } from '../types'
import { ChartCard } from './component'

const DAYS = Array.from({ length: 14 }, (_, i) => `${i + 1}/12`)
const series = (base: number, rise: number, seed: number) => Array.from({ length: 14 }, (_, i) => Math.round(base * (1 + (rise * i) / 14 + 0.08 * Math.sin(i * 1.1 + seed))))
const DATA = {
  visitors: { label: 'Visitors', now: series(5200, 0.22, 1), before: series(4700, 0.08, 2) },
  signups: { label: 'Sign-ups', now: series(130, 0.3, 3), before: series(104, 0.1, 4) },
}
type Key = keyof typeof DATA

function Traffic() {
  const [metric, setMetric] = useState<Key>('visitors')
  const d = DATA[metric]
  return (
    <ChartCard
      title="Traffic"
      description="The dashed line is the previous 14 days"
      metrics={{ options: (Object.keys(DATA) as Key[]).map((k) => ({ id: k, label: DATA[k].label })), value: metric, onChange: (k) => setMetric(k as Key) }}
    >
      <LineChart
        title={d.label}
        area
        height={240}
        labels={DAYS}
        series={[
          { id: 'now', name: 'Last 14 days', data: d.now, slot: 0 },
          { id: 'before', name: 'Previous 14 days', data: d.before, slot: 6, dashed: true },
        ]}
      />
    </ChartCard>
  )
}

export const doc: BlockDoc = {
  slug: 'chart-card',
  name: 'ChartCard',
  group: 'Data',
  description: 'The frame around one chart on a dashboard: title and description, a metric switch or other controls in the header, the chart, and an optional takeaway line under it.',
  covers: ['Tabler chart cards', 'HeroUI Pro chart cards', 'Tailwind Plus card headings'],
  builtFrom: ['Card', 'ToggleButtonGroup'],
  props: [
    {
      component: 'ChartCard',
      rows: [
        { name: 'title / description', type: 'ReactNode', description: 'What the chart answers, and the period or comparison.' },
        { name: 'metrics', type: '{ options: { id; label }[]; value; onChange; aria-label? }', description: 'Segmented switch; the parent picks the series to draw.' },
        { name: 'actions', type: 'ReactNode', description: 'Other header controls: a range, export, "View all".' },
        { name: 'footer', type: 'ReactNode', description: 'One-line takeaway or data source.' },
        { name: 'children', type: 'ReactNode', description: 'The chart. Any Card prop (className, data-*) passes through.' },
      ],
    },
  ],
  a11y: ['The metric switch is a single-selection toggle group named "Metric" (override with `aria-label`); the chart keeps its own name and table view.'],
  demos: [
    { title: 'Metric switch', description: 'Same chart, the user picks the series.', Demo: Traffic },
    {
      title: 'Actions and a takeaway',
      Demo: () => (
        <ChartCard
          title="Sign-up funnel"
          description="Visitors who reached each step, last 30 days"
          actions={
            <>
              <Button size="sm" variant="secondary">
                <ArrowDownToLine />
                CSV
              </Button>
              <Link href="#funnel" className="text-sm">
                Details
              </Link>
            </>
          }
          footer="Visit to project: 2.1% · the biggest drop is after the pricing page (−85%)."
        >
          <BarChart
            title="Funnel"
            orientation="horizontal"
            showValues
            categories={['Visited', 'Viewed pricing', 'Started sign-up', 'Verified email', 'Created a project']}
            series={[{ id: 'funnel', name: 'Visitors', data: [156000, 41800, 6400, 4120, 3290], slot: 0 }]}
          />
        </ChartCard>
      ),
    },
  ],
}

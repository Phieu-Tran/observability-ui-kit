import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { ForecastChart } from './component'

const day = (d: number) => new Date(2026, 11, 9 + d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
const used = Array.from({ length: 14 }, (_, i) => 24 + i * 1.6 + Math.sin(i * 1.3) * 1.2 - (i >= 6 ? 3 : 0))
const memory = Array.from({ length: 14 }, (_, i) => 58 + Math.sin(i * 0.9) * 3)

function Horizon() {
  const [h, setH] = useState(90)
  return (
    <div className="flex w-full flex-col gap-2">
      <ForecastChart
        title="/var/lib/postgresql"
        description="14 days measured, then the trend"
        labels={used.map((_, i) => day(i - 13))}
        values={used}
        futureLabels={Array.from({ length: h }, (_, i) => day(i + 1))}
        capacity={100}
        capacityLabel="full"
        formatValue={(v) => `${Math.round(v)}%`}
        verdict={(at, i) => (at && i !== undefined ? `Full in about ${i + 1} days, around ${at}` : `Not full within ${h} days`)}
      />
      <button type="button" className="self-start text-sm text-accent underline" onClick={() => setH((x) => (x === 90 ? 30 : 90))}>
        Show {h === 90 ? 30 : 90} days ahead
      </button>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'forecast-chart',
  name: 'ForecastChart',
  group: 'Observability',
  description:
    'A measured series and where its trend is heading: solid history, a dashed trend with a range that widens with distance, a "now" divider, the capacity line and the day the trend reaches it. For disks, memory, quotas, certificates.',
  covers: ['Checkmk forecast graphs', 'Prometheus predict_linear', 'Datadog forecast()'],
  builtFrom: ['Recharts', 'ChartFrame (table toggle)'],
  props: [
    {
      component: 'ForecastChart',
      rows: [
        { name: 'labels / values', type: 'string[] / number[]', description: 'The measured points.' },
        { name: 'futureLabels', type: 'string[]', description: 'How far ahead the forecast goes, one label per point.' },
        { name: 'capacity / capacityLabel', type: 'number / string', default: '— / "capacity"', description: 'The limit: a red line, and the point where the trend meets it.' },
        { name: 'verdict', type: '(label?, index?) => ReactNode', description: 'The sentence above the chart; red when the limit is reached.' },
        { name: 'formatValue', type: '(v) => string', description: 'Axis, tooltip and table.' },
        { name: 'actions', type: 'ReactNode', description: 'Header controls (what to forecast, horizon).' },
      ],
    },
    {
      component: 'forecast(values, horizon, capacity?)',
      rows: [{ name: 'returns', type: '{ center, lower, upper, slope, reachesAt? }', description: 'The same least squares fit, for lists ("full in 40 days") without a chart.' }],
    },
  ],
  a11y: ['The verdict is text above the chart and is also the chart’s spoken summary.', 'The table toggle lists measured, forecast, low and high per point.'],
  demos: [
    { title: 'Disk filling up', Demo: Horizon },
    {
      title: 'Flat memory',
      Demo: () => (
        <ForecastChart
          title="Memory"
          labels={memory.map((_, i) => day(i - 13))}
          values={memory}
          futureLabels={Array.from({ length: 30 }, (_, i) => day(i + 1))}
          capacity={100}
          capacityLabel="100%"
          formatValue={(v) => `${Math.round(v)}%`}
          height={180}
        />
      ),
    },
  ],
}

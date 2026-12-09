import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { MINUTES, wave } from '../_demo'
import { TimeSeriesChart } from './component'

function Zoom() {
  const [range, setRange] = useState<string | null>(null)
  return (
    <div className="flex w-full flex-col gap-2">
      <TimeSeriesChart
        title="CPU"
        description="Drag across the chart to zoom"
        unit="%"
        labels={MINUTES}
        thresholds={[
          { value: 70, label: 'warning 70%', level: 'warning' },
          { value: 90, label: 'critical 90%', level: 'critical' },
        ]}
        series={[
          { id: 'api', name: 'api-gateway', data: wave(1, 30, 48, 14) },
          { id: 'checkout', name: 'checkout', data: wave(2, 30, 66, 16) },
          { id: 'auth', name: 'auth', data: wave(3, 30, 28, 8) },
        ]}
        onZoom={(a, b) => setRange(`${a} – ${b}`)}
      />
      <p className="text-sm text-muted">Zoomed to: {range ?? 'whole range'}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'time-series-chart',
  name: 'TimeSeriesChart',
  group: 'Observability',
  description: 'A metric panel: lines, areas or stacked areas with units, warning and critical thresholds, toggleable series, and drag across the plot to zoom into a time window (with reset).',
  covers: ['Grafana time series panel', 'Datadog timeseries widget'],
  builtFrom: ['Recharts (as in HeroUI Pro)', 'ChartLegend', 'ChartFrame', 'Button'],
  props: [
    {
      component: 'TimeSeriesChart',
      rows: [
        { name: 'series / labels', type: '{ id, name, data, slot? }[] / string[]', description: 'Values and time labels.' },
        { name: 'unit / formatValue', type: 'string / (v) => string', description: 'Axis and tooltip format.' },
        { name: 'mode', type: '"line" | "area" | "stacked"', default: '"line"', description: 'Marks.' },
        { name: 'thresholds', type: '{ value, label, level? }[]', description: 'Dashed limits, amber or red by level.' },
        { name: 'onZoom', type: '(from, to) => void', description: 'After a drag selection; the chart zooms itself too.' },
        { name: 'height', type: 'number', default: '240', description: 'Plot height.' },
      ],
    },
  ],
  a11y: ['role="img" names the series and the visible window ("zoomed"); the table view follows the zoom.', 'Zoom is a pointer shortcut; the page time range picker is the keyboard path.'],
  demos: [
    { title: 'Thresholds and zoom', Demo: Zoom },
    {
      title: 'Stacked requests',
      Demo: () => (
        <TimeSeriesChart
          title="Requests by status"
          unit="req/s"
          mode="stacked"
          labels={MINUTES}
          series={[
            { id: 'ok', name: '2xx', data: wave(4, 30, 620, 60), slot: 2 },
            { id: 'redirect', name: '3xx', data: wave(5, 30, 60, 10), slot: 0 },
            { id: 'client', name: '4xx', data: wave(6, 30, 24, 6), slot: 3 },
            { id: 'server', name: '5xx', data: wave(7, 30, 8, 5), slot: 7 },
          ]}
        />
      ),
    },
  ],
}

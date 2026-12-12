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
        { name: 'thresholds', type: '{ value, label, level?, op?, area? }[]', description: 'Dashed limits, amber or red by level. op ">" (default), ">=", "<", "<=" says which side breaks the rule; area shades that side (the violation band).' },
        { name: 'breaches', type: 'boolean', description: 'Shade the time windows where a visible series breaks a warning / critical threshold, and list them under the chart in words.' },
        { name: 'onZoom', type: '(from, to) => void', description: 'After a drag selection; the chart zooms itself too.' },
        { name: 'onSelect / selection', type: '(from, to) => void / [from, to] | null', description: 'Drag selects a window instead of zooming (metric correlations); the window stays shaded. Indexes of points.' },
        { name: 'markers', type: '{ at, label, kind? }[]', description: 'Deploys, config changes, incidents: a neutral dashed line (red for incidents), also listed under the chart.' },
        { name: 'anomalies', type: 'number[] (0–1)', description: 'Anomaly score per point: a ribbon above the plot, windows named in text.' },
        { name: 'controls', type: 'ReactNode', description: 'Chart header controls, e.g. group by and aggregate Selects (Netdata).' },
        { name: 'exemplars / onExemplar', type: '{ id, at, value, label? }[] / (id) => void', description: 'Points that open a trace; dots on the plot and buttons under it.' },
        { name: 'height', type: 'number', default: '240', description: 'Plot height.' },
      ],
    },
  ],
  a11y: ['With breaches, the broken windows are also written under the chart ("Rule broken: 10:12–10:18 free disk < critical 10%"), so colour is not the only signal.', 'role="img" names the series and the visible window ("zoomed"); the table view follows the zoom.', 'Zoom is a pointer shortcut; the page time range picker is the keyboard path.'],
  demos: [
    { title: 'Thresholds and zoom', Demo: Zoom },
    {
      title: 'Violation bands and "<" rules',
      description: 'Free disk must stay above its limits: the rules use "<", the bands shade the side that breaks them, and the windows that broke a rule are shaded and listed.',
      Demo: () => (
        <TimeSeriesChart
          title="Free disk"
          unit="%"
          labels={MINUTES}
          thresholds={[
            { value: 20, label: 'warning 20%', level: 'warning', op: '<', area: true },
            { value: 10, label: 'critical 10%', level: 'critical', op: '<', area: true },
          ]}
          breaches
          series={[{ id: 'disk', name: 'free disk', data: wave(8, 30, 22, 3).map((v, i) => (i >= 12 && i <= 17 ? v - 14 : i >= 22 ? v - 6 : v)), slot: 1 }]}
        />
      ),
    },
    {
      title: 'Deploy markers and exemplars',
      description: 'What changed, and slow requests to open as traces.',
      Demo: function Markers() {
        const [opened, setOpened] = useState<string>()
        const p95 = wave(4, 30, 240, 60).map((v, i) => (i >= 18 ? v * 2.4 : v))
        return (
          <div className="flex w-full flex-col gap-2">
            <TimeSeriesChart
              title="checkout p95"
              unit="ms"
              labels={MINUTES}
              series={[{ id: 'p95', name: 'p95', data: p95 }]}
              thresholds={[{ value: 400, label: 'SLO 400 ms', level: 'warning' }]}
              markers={[
                { at: MINUTES[17], label: 'v2.14.0', kind: 'deploy' },
                { at: MINUTES[22], label: 'INC-212', kind: 'incident' },
              ]}
              exemplars={[{ id: '9f3a31af', at: MINUTES[24], value: p95[24], label: 'trace 9f3a31af' }]}
              onExemplar={setOpened}
            />
            <p className="text-sm text-muted" aria-live="polite">{opened ? `Would open trace ${opened}` : 'Press the exemplar under the chart.'}</p>
          </div>
        )
      },
    },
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

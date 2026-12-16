import { useEffect, useState } from 'react'
import { series } from '../_demo/data'
import type { CompositeDoc } from '../types'
import { KpiGroup } from './component'

function Live() {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 2500)
    return () => clearInterval(id)
  }, [])
  const rps = 1840 + ((tick * 137) % 220)
  return (
    <KpiGroup
      className="w-full"
      items={[
        { id: 'rps', label: 'Requests / s', value: rps, trend: 4.1, caption: 'vs last hour', data: series(2, 20, 1800, 200), slot: 0 },
        { id: 'p95', label: 'p95 latency', value: 182 + (tick % 3) * 7, suffix: 'ms', trend: 8.4, invertTrend: true, caption: 'vs last hour', data: series(5, 20, 180, 25), slot: 1 },
        { id: 'err', label: 'Error rate', value: 0.0042, format: { style: 'percent', minimumFractionDigits: 2 }, tone: 'danger', caption: 'SLO 0.1%' },
        { id: 'up', label: 'Hosts up', value: 47, of: 48, tone: 'warning', caption: 'sgp-pg-02 down' },
      ]}
    />
  )
}

export const doc: CompositeDoc = {
  slug: 'kpi-group',
  name: 'KpiGroup',
  group: 'Data display',
  description:
    'Several KPIs on one surface, split by hairlines: label, a value that animates when it changes, an "of" total, trend, caption and an optional sparkline each. Lighter than a row of cards (StatsRow) for the summary at the top of a page, beside a map, or inside a Widget.',
  covers: ['HeroUI Pro KPI Group', 'Stripe and Vercel summary strips', 'Tabler card with several stats', 'AntD Statistic in a Row'],
  builtFrom: ['NumberValue', 'Trending', 'Sparkline', 'semantic tokens'],
  props: [
    {
      component: 'KpiGroup',
      rows: [
        { name: 'items', type: 'Kpi[]', description: '{ id, label, value, format?, prefix?, suffix?, of?, trend?, invertTrend?, caption?, tone?, data?, slot? }' },
        { name: 'items[].value', type: 'number | null | string', description: 'A number is formatted and animates; null says "No data"; a string shows as is.' },
        { name: 'items[].of', type: 'number', description: 'The whole it is part of: 47 / 48.' },
        { name: 'items[].tone', type: "'default' | 'success' | 'warning' | 'danger'", description: 'Status you decided (alert rules, SLO): colours the value, adds a dot and a spoken word.' },
        { name: 'items[].data / slot', type: 'number[] / number', description: 'Recent values as a small area line, in a palette slot.' },
        { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Side by side (2 per row on phones), or stacked for a sidebar.' },
        { name: 'variant', type: "'default' | 'secondary'", default: "'default'", description: 'Raised surface, or a quiet fill inside a card or Widget.' },
        { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Value size and padding.' },
        { name: 'columns', type: 'number', description: 'Fixed columns at every width, for a narrow card or popover (HoverCard on Hosts).' },
        { name: 'animate', type: "'roll' | 'count' | false", default: "'roll'", description: 'How changes are shown.' },
      ],
    },
  ],
  a11y: [
    'A description list: each label is a term and its value, trend and caption are the definition, so screen readers pair them.',
    'A tone adds its word ("Problem", "Warning") after the label, so status is not colour alone; trends say up or down in words.',
  ],
  demos: [
    { title: 'Live service KPIs', description: 'Values roll when they change.', Demo: Live },
    {
      title: 'Vertical, small, quiet',
      Demo: () => (
        <KpiGroup
          orientation="vertical"
          variant="secondary"
          size="sm"
          className="w-64"
          items={[
            { id: 'checks', label: 'Checks', value: 18 },
            { id: 'down', label: 'Down', value: 3, tone: 'danger' },
            { id: 'cert', label: 'Certificates < 30 days', value: 2, tone: 'warning' },
            { id: 'lat', label: 'Median latency', value: null, suffix: 'ms' },
          ]}
        />
      ),
    },
  ],
}

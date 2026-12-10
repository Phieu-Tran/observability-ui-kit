import { Card } from '@heroui/react'
import { series } from '../_demo/data'
import { Statistic } from '../statistic/component'
import type { CompositeDoc } from '../types'
import { Sparkline } from './component'

const a = series(3, 24, 40, 8)
const b = series(7, 24, 20, 6)

export const doc: CompositeDoc = {
  slug: 'sparkline',
  name: 'Sparkline',
  group: 'Charts',
  description: 'A word-sized trend without axes on Recharts: line, area or bars, scaled to the data range, colored by a fixed palette slot.',
  covers: ['Tabler sparkline', 'Tabler card with chart'],
  builtFrom: ['Recharts', 'chart palette tokens'],
  props: [
    {
      component: 'Sparkline',
      rows: [
        { name: 'data', type: 'number[]', description: 'Values in order.' },
        { name: 'type', type: '"line" | "area" | "bar"', default: '"line"', description: 'Mark type.' },
        { name: 'color', type: 'number | string', default: '0', description: 'Palette slot 0–7 or a CSS color.' },
        { name: 'width / height', type: 'number | "100%" / number', default: '120 / 32', description: 'Size in px; width "100%" fills the parent.' },
        { name: 'showLast', type: 'boolean', default: 'false', description: 'Dot on the last value.' },
        { name: 'highlight', type: '[from, to]', description: 'Shade a window of points (a selection, an incident).' },
        { name: 'aria-label', type: 'string', description: 'Summary; defaults to “Trend from first to last”.' },
      ],
    },
  ],
  a11y: ['role="img" with a text summary; pair it with the number it illustrates.'],
  demos: [
    {
      title: 'Types',
      Demo: () => (
        <div className="flex flex-wrap items-end gap-8">
          <Sparkline data={a} />
          <Sparkline data={a} type="area" color={2} showLast />
          <Sparkline data={b.slice(0, 14)} type="bar" color={6} />
        </div>
      ),
    },
    {
      title: 'In a KPI card',
      Demo: () => (
        <Card className="w-72">
          <Card.Content className="flex flex-row items-end justify-between gap-4">
            <Statistic label="Requests / min" value={48200} format={{ notation: 'compact' }} trend={12.4} size="sm" />
            <Sparkline data={a} type="area" aria-label="Requests per minute, last 24 hours, rising" />
          </Card.Content>
        </Card>
      ),
    },
  ],
}

import { useState } from 'react'
import { Button, Card } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { Statistic } from './component'

function CountUpDemo() {
  const [key, setKey] = useState(0)
  return (
    <div className="flex flex-col items-start gap-3">
      <Statistic key={key} label="Active users" value={48213} countUp trend={12.4} caption="vs last week" />
      <Button size="sm" variant="secondary" onPress={() => setKey((k) => k + 1)}>
        Replay
      </Button>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'statistic',
  name: 'Statistic',
  group: 'Data display',
  description: 'A labelled figure with locale-aware formatting, prefix/suffix, count-up animation, trend and loading state.',
  covers: ['AntD Statistic', 'AntD Statistic.Countdown (formatting)', 'Tabler countup', 'Tabler card stats'],
  builtFrom: ['Skeleton', 'Trending', 'Intl.NumberFormat'],
  props: [
    {
      component: 'Statistic',
      rows: [
        { name: 'label', type: 'ReactNode', description: 'What the number measures.' },
        { name: 'value', type: 'number | string', description: 'Numbers are formatted with Intl.NumberFormat.' },
        { name: 'prefix / suffix', type: 'ReactNode', description: 'Unit or symbol around the value.' },
        { name: 'precision', type: 'number', description: 'Decimals.' },
        { name: 'format / locale', type: 'Intl.NumberFormatOptions / string', description: 'Currency, compact, percent…' },
        { name: 'trend / invertTrend', type: 'number / boolean', description: 'Percent change with good/bad color.' },
        { name: 'caption', type: 'ReactNode', description: 'Text after the trend.' },
        { name: 'countUp', type: 'boolean', default: 'false', description: 'Animate from 0; skipped when reduced motion is on.' },
        { name: 'loading', type: 'boolean', default: 'false', description: 'Skeleton instead of the value.' },
        { name: 'size', type: '"sm" | "md" | "lg"', default: '"md"', description: 'Value size.' },
      ],
    },
  ],
  a11y: ['Label and value are plain text in reading order; the trend is announced in words.', 'Count-up respects prefers-reduced-motion.'],
  demos: [
    {
      title: 'Formats',
      Demo: () => (
        <div className="grid w-full gap-6 sm:grid-cols-3">
          <Statistic label="Revenue" value={128430.5} format={{ style: 'currency', currency: 'USD' }} trend={8.1} caption="this month" />
          <Statistic label="Requests" value={4_820_000} format={{ notation: 'compact' }} suffix="/day" />
          <Statistic label="Uptime" value={99.982} precision={3} suffix="%" />
        </div>
      ),
    },
    { title: 'Count-up', Demo: CountUpDemo },
    {
      title: 'In cards, inverted trend, loading',
      Demo: () => (
        <div className="grid w-full gap-4 sm:grid-cols-3">
          <Card>
            <Card.Content>
              <Statistic label="Error rate" value={0.42} suffix="%" trend={-8} invertTrend caption="lower is better" size="sm" />
            </Card.Content>
          </Card>
          <Card>
            <Card.Content>
              <Statistic label="p95 latency" value={231} suffix="ms" trend={4.3} invertTrend size="sm" />
            </Card.Content>
          </Card>
          <Card>
            <Card.Content>
              <Statistic label="Loading" value={0} loading size="sm" />
            </Card.Content>
          </Card>
        </div>
      ),
    },
    {
      title: 'Sizes',
      Demo: () => (
        <div className="flex flex-wrap items-end gap-8">
          <Statistic label="Small" value={1280} size="sm" />
          <Statistic label="Medium" value={1280} />
          <Statistic label="Large" value={1280} size="lg" />
        </div>
      ),
    },
  ],
}

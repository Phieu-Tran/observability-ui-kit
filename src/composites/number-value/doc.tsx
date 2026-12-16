import { useEffect, useState } from 'react'
import { Button } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { NumberValue } from './component'

function Live() {
  const [n, setN] = useState(18_420)
  useEffect(() => {
    const id = setInterval(() => setN((v) => v + Math.round(Math.random() * 40 - 12)), 2000)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-muted">Requests per minute</span>
      <NumberValue value={n} className="text-3xl font-semibold" />
    </div>
  )
}

function Formats() {
  const [k, setK] = useState(0)
  const values = [
    [1234.5, 0.042, 1_250_000, 0.181],
    [1499.99, 0.067, 980_000, 0.093],
  ][k % 2]
  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted">Revenue</dt>
          <dd className="text-xl font-semibold">
            <NumberValue value={values[0]} format={{ style: 'currency', currency: 'USD' }} />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Error rate</dt>
          <dd className="text-xl font-semibold">
            <NumberValue value={values[1]} format={{ style: 'percent', minimumFractionDigits: 1 }} />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Events</dt>
          <dd className="text-xl font-semibold">
            <NumberValue value={values[2]} format={{ notation: 'compact', maximumFractionDigits: 1 }} animate="count" />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">p95 latency</dt>
          <dd className="text-xl font-semibold">
            <NumberValue value={values[3] * 1000} format={{ maximumFractionDigits: 0 }} suffix="ms" />
          </dd>
        </div>
      </dl>
      <Button size="sm" variant="secondary" className="self-start" onPress={() => setK((x) => x + 1)}>
        Change values
      </Button>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'number-value',
  name: 'NumberValue',
  group: 'Data display',
  description:
    'A formatted number that animates when it changes: digits roll like an odometer or the number counts to the new value. Intl formatting (currency, percent, units, compact), a prefix and suffix, and a "No data" state. Statistic, KpiGroup, NumberStepper and ReactionButton show their numbers with it.',
  covers: ['HeroUI Pro Number Value', 'AntD Statistic (value formatting, countdown-style motion)', 'NumberFlow'],
  builtFrom: ['Intl.NumberFormat', 'CSS transforms', 'semantic tokens'],
  props: [
    {
      component: 'NumberValue',
      rows: [
        { name: 'value', type: 'number | null', description: 'The number; null shows a dash and says "No data" (never 0).' },
        { name: 'format', type: 'Intl.NumberFormatOptions', description: 'Currency, percent, unit, compact notation, signDisplay, fraction digits.' },
        { name: 'locale', type: 'string', description: 'Overrides the page locale (KitI18nProvider).' },
        { name: 'prefix / suffix', type: 'ReactNode', description: 'Smaller muted text or icon around the number: "$", "ms", "/s".' },
        { name: 'animate', type: "'roll' | 'count' | false", default: "'roll'", description: 'How a new value appears. Off when the user asks for reduced motion.' },
        { name: 'from', type: 'number', description: 'Animate in on first render: count from this value, or roll every digit up from 0.' },
        { name: 'duration', type: 'number', default: '600', description: 'Animation length in ms.' },
        { name: 'nullText', type: 'string', default: "'–'", description: 'Shown when the value is null.' },
      ],
    },
  ],
  a11y: [
    'The moving digits are hidden from screen readers; a visually hidden copy holds the final formatted value, so a reader never hears the frames in between and copy/paste and find-in-page work on the real number.',
    'Animation stops for prefers-reduced-motion; tabular figures keep the width steady while digits move.',
  ],
  demos: [
    { title: 'Live value', description: 'Only changes animate; the first value just shows.', Demo: Live },
    { title: 'Currency, percent, compact, units', description: '"count" suits big compact numbers; "roll" suits values people read digit by digit.', Demo: Formats },
    {
      title: 'Count up on first view and no data',
      Demo: () => (
        <div className="flex items-baseline gap-8">
          <NumberValue value={9876} from={0} animate="count" duration={1200} className="text-3xl font-semibold" />
          <NumberValue value={null} className="text-3xl font-semibold" />
        </div>
      ),
    },
  ],
}

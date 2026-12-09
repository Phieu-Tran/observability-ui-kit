import { useState } from 'react'
import { CalendarDate } from '@internationalized/date'
import type { CompositeDoc } from '../../../composites/types'
import type { DateRange } from '../../../composites/date-range-filter/component'
import { TimeRangePicker, type QuickRange, type Refresh } from './component'

function Full() {
  const [range, setRange] = useState<QuickRange>('1h')
  const [refresh, setRefresh] = useState<Refresh>('30s')
  const [custom, setCustom] = useState<DateRange | null>(null)
  return (
    <div className="flex flex-col gap-2">
      <TimeRangePicker value={range} onChange={setRange} refresh={refresh} onRefreshChange={setRefresh} custom={custom} onCustomChange={setCustom} today={new CalendarDate(2026, 12, 9)} />
      <p className="text-sm text-muted">
        {custom ? `${custom.start} → ${custom.end}` : range} · refresh {refresh}
      </p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'time-range-picker',
  name: 'TimeRangePicker',
  group: 'Observability',
  description: 'The time picker of every observability page: quick ranges 15m–14d (segmented on wide screens, a select on narrow ones), an optional custom date range, and auto refresh.',
  covers: ['Grafana time picker + refresh', 'Datadog time selector'],
  builtFrom: ['ToggleButtonGroup', 'Select', 'Dropdown', 'DateRangeFilter'],
  props: [
    {
      component: 'TimeRangePicker',
      rows: [
        { name: 'value / onChange', type: 'string', default: '15m … 14d', description: 'Quick range.' },
        { name: 'ranges / titles', type: 'string[] / Record<string, string>', description: 'Your own ranges and their spoken titles.' },
        { name: 'refresh / onRefreshChange', type: '"off" | "10s" | "30s" | "1m" | "5m"', description: 'Shows the refresh menu.' },
        { name: 'custom / onCustomChange', type: 'DateRange | null', description: 'Shows the custom range; a quick range clears it.' },
        { name: 'today / maxDays', type: 'CalendarDate / number', default: 'real date / 90', description: 'Calendar limits.' },
      ],
    },
  ],
  a11y: ['Each quick range is a toggle named by its title ("Last 6 hours"); on narrow screens the same choice is a labelled Select.'],
  demos: [
    { title: 'Ranges, custom and refresh', Demo: Full },
    {
      title: 'Your own ranges',
      Demo: () => {
        const [r, setR] = useState<'1d' | '7d' | '30d' | '90d'>('30d')
        return <TimeRangePicker value={r} onChange={setR} ranges={['1d', '7d', '30d', '90d']} titles={{ '1d': 'Today', '7d': 'Last week', '30d': 'Last month', '90d': 'Last quarter' }} />
      },
    },
  ],
}

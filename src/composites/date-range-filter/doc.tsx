import { useState } from 'react'
import { CalendarDate } from '@internationalized/date'
import type { CompositeDoc } from '../types'
import { DateRangeFilter, type DateRange } from './component'

const TODAY = new CalendarDate(2026, 12, 9)

function Demo({ locale, months, maxDays, initial }: { locale?: string; months?: 1 | 2; maxDays?: number; initial?: DateRange | null }) {
  const [v, setV] = useState<DateRange | null>(initial === undefined ? { start: TODAY.subtract({ days: 6 }), end: TODAY } : initial)
  return (
    <div className="flex flex-col items-start gap-2">
      <DateRangeFilter value={v} onChange={setV} today={TODAY} locale={locale} months={months} maxDays={maxDays} />
      <p className="text-xs text-muted tabular-nums">Value: {v ? `${v.start.toString()} → ${v.end.toString()}` : 'none'}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'date-range-filter',
  name: 'DateRangeFilter',
  group: 'Inputs & feedback',
  description: 'A button that opens date presets and a two-month range calendar, shows the chosen From / To, and commits with Apply. Supports locales, a max length and min/max dates.',
  covers: ['AntD RangePicker (presets, two panels)', 'Tabler date range picker', 'reporting "from / to" filters'],
  builtFrom: ['RangeCalendar', 'Popover', 'ListBox', 'Button', 'I18nProvider'],
  props: [
    {
      component: 'DateRangeFilter',
      rows: [
        { name: 'value / onChange', type: '{ start, end } | null', description: 'Committed range (CalendarDate). Changes only on Apply.' },
        { name: 'today', type: 'CalendarDate', description: 'Reference date for presets and the max date.' },
        { name: 'presets', type: '{ id, label, range(today) }[]', default: '8 presets', description: 'Today, Yesterday, Last 7/14/30 days, This week, This month, Last month.' },
        { name: 'locale', type: 'string', default: 'page locale', description: 'Month and day names, e.g. "vi-VN" (default: KitI18nProvider, else the browser). The locale also sets the first day of the week (Sunday for en-US, Monday for most others).' },
        { name: 'months', type: '1 | 2', default: '2', description: 'Months shown side by side (second hidden below 768px).' },
        { name: 'maxDays', type: 'number', description: 'Longest allowed range; Apply is disabled beyond it.' },
        { name: 'minValue / maxValue', type: 'CalendarDate', default: 'maxValue = today', description: 'Selectable bounds.' },
      ],
    },
  ],
  a11y: ['Popover dialog with a labelled range calendar (arrow keys, Enter to pick start and end).', 'Presets are a listbox; the From / To summary is announced politely as it changes.'],
  demos: [
    { title: 'Last 7 days (default)', Demo: () => <Demo /> },
    { title: 'Vietnamese locale', description: 'tháng 12 năm 2026, Monday first', Demo: () => <Demo locale="vi-VN" initial={{ start: new CalendarDate(2026, 12, 4), end: new CalendarDate(2026, 12, 9) }} /> },
    { title: 'Max 14 days, one month', Demo: () => <Demo months={1} maxDays={14} initial={null} /> },
  ],
}

import { useState } from 'react'
import { Time } from '@internationalized/date'
import type { CompositeDoc } from '../types'
import { TimePicker } from './component'

function Range() {
  const [from, setFrom] = useState<Time | null>(new Time(22, 0))
  const [to, setTo] = useState<Time | null>(new Time(7, 0))
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex flex-wrap gap-4">
        <TimePicker label="Quiet from" value={from} onChange={setFrom} minuteStep={15} className="w-40" />
        <TimePicker label="Until" value={to} onChange={setTo} minuteStep={15} className="w-40" />
      </div>
      <p className="text-sm text-muted">
        Pages are held from {from?.toString().slice(0, 5) ?? '—'} to {to?.toString().slice(0, 5) ?? '—'}.
      </p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'time-picker',
  name: 'TimePicker',
  group: 'Inputs & feedback',
  description: 'Type a time segment by segment (HeroUI TimeField) or pick it from hour and minute columns. Presets, Now, minute steps, min/max limits and a 12-hour clock.',
  covers: ['AntD TimePicker', 'AntD TimePicker minuteStep / disabledTime / use12Hours'],
  builtFrom: ['TimeField', 'Popover', 'ListBox', 'Button', '@internationalized/date Time'],
  props: [
    {
      component: 'TimePicker',
      rows: [
        { name: 'value / defaultValue / onChange', type: 'Time | null', description: 'A Time from @internationalized/date.' },
        { name: 'minuteStep', type: '1 | 5 | 10 | 15 | 30', default: '5', description: 'Spacing of the minute column; typing accepts any minute.' },
        { name: 'hourCycle', type: '12 | 24', default: '24', description: 'Adds an AM/PM column with 12.' },
        { name: 'minValue / maxValue', type: 'Time', description: 'Out-of-range hours and minutes are disabled and the field validates.' },
        { name: 'presets', type: '{ label, value }[]', description: 'Buttons above the columns.' },
        { name: 'label / aria-label / description / errorMessage / isRequired / isDisabled / isInvalid', type: '…', description: 'As on HeroUI TimeField.' },
      ],
    },
  ],
  a11y: ['Every segment is a spinbutton (TimeField); the clock button is named "Choose …".', 'Columns are ListBoxes named Hour, Minute and AM or PM.'],
  demos: [
    { title: 'Quiet hours', Demo: Range },
    {
      title: 'Business hours with presets',
      Demo: () => (
        <TimePicker
          label="Meeting starts"
          defaultValue={new Time(9, 30)}
          minValue={new Time(8, 0)}
          maxValue={new Time(18, 0)}
          minuteStep={15}
          presets={[
            { label: 'Morning', value: new Time(9, 0) },
            { label: 'Lunch', value: new Time(12, 0) },
            { label: 'Afternoon', value: new Time(14, 0) },
          ]}
          description="Between 08:00 and 18:00"
          className="w-44"
        />
      ),
    },
    { title: '12-hour clock', Demo: () => <TimePicker label="Reminder" defaultValue={new Time(15, 45)} hourCycle={12} className="w-44" /> },
  ],
}

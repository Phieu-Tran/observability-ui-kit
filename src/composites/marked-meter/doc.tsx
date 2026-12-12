import type { CompositeDoc } from '../types'
import { MarkedMeter } from './component'

export const doc: CompositeDoc = {
  slug: 'marked-meter',
  name: 'MarkedMeter',
  group: 'Data display',
  description:
    'A HeroUI Meter with ticks across the track for limits, targets or a quota, labelled under it. The fill colour stays the one you pass: passing a mark never changes it, so the status is decided by your rules, not by the meter.',
  covers: ['Grafana bar gauge with thresholds', 'quota and plan usage bars', 'AntD Progress with steps / success segment'],
  builtFrom: ['Meter', 'Label'],
  props: [
    {
      component: 'MarkedMeter',
      rows: [
        { name: 'value / minValue / maxValue', type: 'number', default: '0–100', description: 'How full, on which range.' },
        { name: 'label / aria-label', type: 'ReactNode / string', description: 'Visible name, or a spoken one when there is no label.' },
        { name: 'marks', type: '{ value, label?, tone? }[]', description: 'Ticks on the track. tone: default | warning | danger | success colours the tick only.' },
        { name: 'showMarkLabels', type: 'boolean', default: 'true', description: 'Print labels and values under the ticks; off keeps the ticks and still reads them out.' },
        { name: 'color', type: '"default" | "accent" | "success" | "warning" | "danger"', default: '"accent"', description: 'Fill colour, chosen by you; the meter never changes it when a mark is passed.' },
        { name: 'size', type: '"sm" | "md" | "lg"', default: '"md"', description: 'Track thickness.' },
        { name: 'formatOptions / valueLabel', type: 'Intl.NumberFormatOptions / ReactNode', description: 'Format for the value and the marks (default: percent of the range), or your own value text.' },
      ],
    },
  ],
  a11y: ['It is a HeroUI (React Aria) meter: role="meter" with the value as text.', 'The marks are described in words ("Marks: Warning at 80%, Limit at 95%") through aria-describedby; the ticks themselves are decorative.'],
  demos: [
    {
      title: 'Limits on a usage bar',
      Demo: () => (
        <div className="flex w-full max-w-md flex-col gap-6">
          <MarkedMeter
            label="Disk used"
            value={83}
            color="warning"
            marks={[
              { value: 80, label: 'Warning', tone: 'warning' },
              { value: 95, label: 'Critical', tone: 'danger' },
            ]}
          />
          <MarkedMeter
            label="API calls this month"
            value={612_000}
            maxValue={1_000_000}
            formatOptions={{ notation: 'compact' }}
            valueLabel="612K of 1M"
            marks={[
              { value: 480_000, label: 'Last month' },
              { value: 900_000, label: 'Alert', tone: 'warning' },
            ]}
          />
        </div>
      ),
    },
    {
      title: 'Ticks only, small',
      description: 'A target and a floor without text under the bar; screen readers still hear them.',
      Demo: () => <MarkedMeter className="w-full max-w-xs" aria-label="Apdex" value={0.91} maxValue={1} size="sm" color="success" formatOptions={{ maximumFractionDigits: 2 }} showMarkLabels={false} marks={[{ value: 0.85, label: 'Floor', tone: 'danger' }, { value: 0.94, label: 'Target', tone: 'success' }]} />,
    },
  ],
}

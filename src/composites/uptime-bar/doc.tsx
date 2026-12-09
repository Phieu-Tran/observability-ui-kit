import type { CompositeDoc } from '../types'
import { UptimeBar } from './component'

const day = (seed: number, n: number, outages: number[]) => Array.from({ length: n }, (_, i) => (outages.includes(i) ? 0.62 : (seed * (i + 3)) % 17 === 0 ? 0.985 : 1))

export const doc: CompositeDoc = {
  slug: 'uptime-bar',
  name: 'UptimeBar',
  group: 'Charts',
  description: 'A row of availability bars, one per day, coloured by status with a tooltip each and one spoken summary. The building block of status pages.',
  covers: ['Atlassian Statuspage uptime bars', 'Tabler status page'],
  builtFrom: ['Tooltip', 'semantic tokens'],
  props: [
    {
      component: 'UptimeBar',
      rows: [
        { name: 'data', type: 'number[]', description: 'Availability per period, oldest first, 0 to 1.' },
        { name: 'name', type: 'string', description: 'Used in the summary ("checkout: 99.71% uptime…").' },
        { name: 'good / warn', type: 'number', default: '0.999 / 0.95', description: 'Thresholds for green and amber.' },
        { name: 'labelFor', type: '(index, value) => string', description: 'Tooltip text per bar.' },
        { name: 'height / showLegend / startLabel / endLabel', type: '…', default: '32 / true', description: 'Layout and caption.' },
      ],
    },
  ],
  a11y: ['One role="img" for the whole row with the average and the number of outage days; bars are decorative.'],
  demos: [
    { title: '90 days', Demo: () => <UptimeBar name="api-gateway" data={day(7, 90, [])} className="w-full" /> },
    { title: 'With an outage, 30 days', Demo: () => <UptimeBar name="billing" data={day(3, 30, [28, 29])} height={24} className="w-full" /> },
  ],
}

import type { CompositeDoc } from '../types'
import { DonutChart } from './component'

export const doc: CompositeDoc = {
  slug: 'donut-chart',
  name: 'DonutChart',
  group: 'Charts',
  description: 'Parts of a whole as a rounded ring (Recharts Pie) with a center total that follows hover, gaps between segments, legend with values and shares, and a table view.',
  covers: ['Tabler chart (donut, pie)'],
  builtFrom: ['Recharts (as in HeroUI Pro)', 'ChartLegend', 'Table (data view)', 'chart palette tokens'],
  props: [
    {
      component: 'DonutChart',
      rows: [
        { name: 'segments', type: '{ id, label, value, slot? }[]', description: 'Parts; keep to ≤ 6, fold the rest into “Other”.' },
        { name: 'size / thickness', type: 'number', default: '180 / 22', description: 'Diameter and ring width.' },
        { name: 'centerLabel / centerCaption', type: 'ReactNode', default: 'total / "Total"', description: 'Center text.' },
        { name: 'formatValue', type: '(v) => string', description: 'Value format.' },
      ],
    },
  ],
  a11y: ['The ring is role="img" named with every segment and its share; the legend repeats values as text.'],
  demos: [
    {
      title: 'Traffic sources',
      Demo: () => (
        <DonutChart
          title="Traffic sources"
          segments={[
            { id: 'search', label: 'Search', value: 4820 },
            { id: 'direct', label: 'Direct', value: 3110 },
            { id: 'social', label: 'Social', value: 1640 },
            { id: 'email', label: 'Email', value: 890 },
            { id: 'other', label: 'Other', value: 420 },
          ]}
        />
      ),
    },
    {
      title: 'Storage, custom center',
      Demo: () => (
        <DonutChart
          title="Disk usage"
          size={150}
          thickness={16}
          centerLabel="412 GB"
          centerCaption="of 500 GB"
          formatValue={(v) => `${v} GB`}
          segments={[
            { id: 'db', label: 'Databases', value: 210 },
            { id: 'logs', label: 'Logs', value: 120 },
            { id: 'img', label: 'Images', value: 82 },
          ]}
        />
      ),
    },
  ],
}

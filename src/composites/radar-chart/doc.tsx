import type { CompositeDoc } from '../types'
import { RadarChart } from './component'

export const doc: CompositeDoc = {
  slug: 'radar-chart',
  name: 'RadarChart',
  group: 'Charts',
  description: 'Several measures of one or more things on spokes around a centre: skills, plan features, service health dimensions. Comparison series are dashed; the legend toggles series; a table view lists every value.',
  covers: ['Recharts RadarChart', 'AntD Charts Radar', 'Mantine RadarChart', 'Chart.js radar'],
  builtFrom: ['recharts', 'ChartLegend', 'TooltipCard'],
  props: [
    {
      component: 'RadarChart',
      rows: [
        { name: 'axes', type: 'string[]', description: 'The spokes (3–10 read well).' },
        { name: 'series', type: '{ id, name, data: number[], slot?, dashed? }[]', description: 'One value per axis; dashed for a comparison.' },
        { name: 'max', type: 'number', description: 'Top of the scale; default the largest value.' },
        { name: 'gridShape', type: '"polygon" | "circle"', default: '"polygon"', description: 'Grid style.' },
        { name: 'formatValue / height', type: '(v) => string / number', default: '320', description: 'Value format and height.' },
      ],
    },
  ],
  a11y: ['One image named with the axes and series; the table view has every value.', 'Legend items are toggle buttons; the last visible series cannot be hidden.'],
  demos: [
    {
      title: 'Service health against last quarter',
      Demo: () => (
        <RadarChart
          title="Checkout service"
          axes={['Availability', 'Latency', 'Error budget', 'Test coverage', 'On-call load', 'Cost']}
          max={100}
          series={[
            { id: 'now', name: 'This quarter', data: [96, 78, 64, 82, 58, 70] },
            { id: 'prev', name: 'Last quarter', data: [92, 70, 80, 74, 66, 62], dashed: true },
          ]}
        />
      ),
    },
    {
      title: 'Candidates, circle grid',
      Demo: () => (
        <RadarChart
          title="Interview scores"
          gridShape="circle"
          max={5}
          axes={['Design', 'Coding', 'Testing', 'Communication', 'Ownership']}
          series={[
            { id: 'a', name: 'Mai', data: [4, 5, 3, 4, 5] },
            { id: 'b', name: 'Duc', data: [3, 4, 5, 3, 4] },
            { id: 'c', name: 'Linh', data: [5, 3, 4, 5, 3] },
          ]}
        />
      ),
    },
  ],
}

import { toast } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { CalendarHeatmap, type HeatmapDay } from './component'

/** A year of made-up daily counts: busier on weekdays, with a quiet August. */
function year(seed: number, to = new Date(2026, 11, 11)): HeatmapDay[] {
  const out: HeatmapDay[] = []
  for (let i = 0; i < 365; i++) {
    const d = new Date(to.getFullYear(), to.getMonth(), to.getDate() - i)
    const weekend = d.getDay() === 0 || d.getDay() === 6
    const r = ((i * 9301 + seed * 49297) % 233280) / 233280
    const v = Math.max(0, Math.round((weekend ? 1.5 : 6) * r * (d.getMonth() === 7 ? 0.3 : 1) - (weekend ? 0.5 : 1)))
    out.push({ date: d, value: v })
  }
  return out
}

export const doc: CompositeDoc = {
  slug: 'calendar-heatmap',
  name: 'CalendarHeatmap',
  group: 'Charts',
  description: 'A year of days as a grid of weeks, shaded by value: contributions, deploys, incidents, workouts. Month and weekday labels, a Less → More legend, the week starts as the locale says, and the arrow keys walk the days.',
  covers: ['GitHub contribution graph', 'Nivo Calendar', 'Mantine Heatmap', 'cal-heatmap'],
  builtFrom: ['chart frame (table view)', 'semantic tokens'],
  props: [
    {
      component: 'CalendarHeatmap',
      rows: [
        { name: 'data', type: '{ date: string | Date, value }[]', description: 'Values per day; several entries on one day add up.' },
        { name: 'from / to', type: 'Date', description: 'Range; default the 52 weeks up to the last day with data.' },
        { name: 'unit', type: 'string', description: 'What a value counts, for cell names and the summary.' },
        { name: 'slot / max', type: 'number', default: '2 / largest value', description: 'Colour of the scale and its top.' },
        { name: 'onSelect', type: '(date, value) => void', description: 'Pressing a day (or Enter / Space).' },
        { name: 'cellSize', type: 'number', default: '12', description: 'Square size in px.' },
      ],
    },
  ],
  a11y: ['A grid with one tab stop: arrows move by day and week, Home and End jump to the ends; each day is named with its value and full date.', 'Totals per month in the table view; the shade is never the only way to read a value.'],
  demos: [
    { title: 'Deploys this year', Demo: () => <CalendarHeatmap title="Deploys" unit="deploys" data={year(1)} onSelect={(d, v) => toast(`${v} deploys on ${d.toDateString()}`)} /> },
    { title: 'One quarter, bigger cells', Demo: () => <CalendarHeatmap title="Incidents" unit="incidents" slot={4} cellSize={16} from={new Date(2026, 8, 1)} to={new Date(2026, 10, 30)} data={year(7)} /> },
  ],
}

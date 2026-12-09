import type { CompositeDoc } from '../types'
import { RadialGauge } from './component'

export const doc: CompositeDoc = {
  slug: 'radial-gauge',
  name: 'RadialGauge',
  group: 'Charts',
  description: 'A rounded radial progress gauge (dial or full circle) for SLOs, quotas and scores, colored by meaning: success, warning or danger.',
  covers: ['AntD Progress (dashboard / circle)', 'HeroUI Pro radial chart', 'Tabler circle progress'],
  builtFrom: ['Recharts RadialBar', 'semantic tokens'],
  props: [
    {
      component: 'RadialGauge',
      rows: [
        { name: 'value / max', type: 'number', default: 'max = 100', description: 'Current value and scale.' },
        { name: 'label / valueLabel', type: 'ReactNode', description: 'Caption under the gauge; text in the middle (default: percent).' },
        { name: 'tone', type: '"auto" | "accent" | "success" | "warning" | "danger"', default: '"auto"', description: 'Auto: ≥90% success, ≥70% warning, else danger.' },
        { name: 'invert', type: 'boolean', default: 'false', description: 'Lower is better (disk used, error budget burned).' },
        { name: 'shape', type: '"dial" | "circle"', default: '"dial"', description: '240° dial or full ring.' },
        { name: 'size / thickness', type: 'number', default: '140 / 12', description: 'Diameter and ring width.' },
      ],
    },
  ],
  a11y: ['role="img" with the label and percentage; color is backed by the number in the middle.'],
  demos: [
    {
      title: 'SLO dials',
      Demo: () => (
        <div className="flex flex-wrap gap-8">
          <RadialGauge value={99.2} label="Availability SLO" valueLabel="99.2%" />
          <RadialGauge value={78} label="Error budget left" />
          <RadialGauge value={88} invert label="Disk used" />
        </div>
      ),
    },
    {
      title: 'Full circle',
      Demo: () => (
        <div className="flex flex-wrap gap-8">
          <RadialGauge shape="circle" value={48} max={60} label="Seats" valueLabel="48 / 60" tone="accent" />
          <RadialGauge shape="circle" value={0.94} max={1} label="Apdex" valueLabel="0.94" size={120} thickness={10} />
        </div>
      ),
    },
  ],
}

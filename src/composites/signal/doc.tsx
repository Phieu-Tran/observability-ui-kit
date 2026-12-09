import type { CompositeDoc } from '../types'
import { Signal } from './component'

export const doc: CompositeDoc = {
  slug: 'signal',
  name: 'Signal',
  group: 'Data display',
  description: 'Signal-strength bars for connection or data quality: rising bars lit by level, coloured by meaning, with a spoken summary.',
  covers: ['Tabler signal', 'network / sync quality indicators'],
  builtFrom: ['semantic tokens'],
  props: [
    {
      component: 'Signal',
      rows: [
        { name: 'value / max', type: 'number', default: 'max = 4', description: 'Lit bars.' },
        { name: 'tone', type: '"auto" | "accent" | "success" | "warning" | "danger"', default: '"auto"', description: 'Auto: green ≥ 75%, amber ≥ 40%, red below.' },
        { name: 'size', type: '"sm" | "md" | "lg"', default: '"md"', description: '12, 16 or 22 px tall.' },
        { name: 'label / showLabel', type: 'string / boolean', default: '"Signal"', description: 'Spoken prefix; show the word (weak, good…).' },
      ],
    },
  ],
  a11y: ['role="img" named like "Network: good (3 of 4 bars)"; the colour is never the only cue.'],
  demos: [
    {
      title: 'Levels',
      Demo: () => (
        <div className="flex flex-wrap items-center gap-6">
          {[0, 1, 2, 3, 4].map((v) => (
            <Signal key={v} value={v} label="Network" showLabel />
          ))}
        </div>
      ),
    },
    {
      title: 'Sizes and a custom scale',
      Demo: () => (
        <div className="flex items-end gap-6">
          <Signal value={3} size="sm" />
          <Signal value={3} size="md" />
          <Signal value={3} size="lg" />
          <Signal value={4} max={6} tone="accent" label="Replication" showLabel />
        </div>
      ),
    },
  ],
}

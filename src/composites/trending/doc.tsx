import type { CompositeDoc } from '../types'
import { Trending } from './component'

export const doc: CompositeDoc = {
  slug: 'trending',
  name: 'Trending',
  group: 'Data display',
  description: 'Signed percentage change with an arrow. Color follows meaning, not direction: with `invert`, a rise is shown in danger.',
  covers: ['Tabler trending', 'AntD Statistic prefix/suffix arrows'],
  builtFrom: ['@gravity-ui/icons', 'semantic color tokens'],
  props: [
    {
      component: 'Trending',
      rows: [
        { name: 'value', type: 'number', description: 'Percent change.' },
        { name: 'invert', type: 'boolean', default: 'false', description: 'Treat a rise as bad.' },
        { name: 'size', type: '"sm" | "md" | "lg"', default: '"md"', description: 'Text and icon size.' },
        { name: 'precision', type: 'number', default: '1', description: 'Decimals.' },
      ],
    },
  ],
  a11y: ['Announced as words ("up 12.4 percent"); color is never the only signal because the arrow and sign stay.'],
  demos: [
    {
      title: 'Directions',
      Demo: () => (
        <div className="flex gap-6">
          <Trending value={12.4} />
          <Trending value={-3.2} />
          <Trending value={0} />
        </div>
      ),
    },
    {
      title: 'Inverted (lower is better)',
      Demo: () => (
        <div className="flex gap-6">
          <Trending value={8} invert />
          <Trending value={-15} invert />
        </div>
      ),
    },
    {
      title: 'Sizes',
      Demo: () => (
        <div className="flex items-center gap-6">
          <Trending value={4.2} size="sm" />
          <Trending value={4.2} size="md" />
          <Trending value={4.2} size="lg" />
        </div>
      ),
    },
  ],
}

import { useState } from 'react'
import { seriesColor } from '../_chart/core'
import type { CompositeDoc } from '../types'
import { ChartLegend } from './component'

const ITEMS = ['Organic', 'Paid', 'Referral', 'Email', 'Social', 'Partners', 'Events', 'Other'].map((n, i) => ({ id: n, name: n, color: seriesColor(i) }))

function Toggle() {
  const [hidden, setHidden] = useState<Set<string>>(new Set(['Email']))
  return (
    <ChartLegend
      items={ITEMS.slice(0, 5)}
      hidden={hidden}
      onToggle={(id) =>
        setHidden((h) => {
          const n = new Set(h)
          if (n.has(id)) n.delete(id)
          else n.add(id)
          return n
        })
      }
    />
  )
}

export const doc: CompositeDoc = {
  slug: 'chart-legend',
  name: 'ChartLegend',
  group: 'Charts',
  description: 'Series key with dot, line or square swatches, optional values, and toggle buttons. Also shows the kit’s 8-slot categorical palette.',
  covers: ['Tabler legend', 'chart legends'],
  builtFrom: ['chart palette tokens', 'native buttons with focus ring'],
  props: [
    {
      component: 'ChartLegend',
      rows: [
        { name: 'items', type: '{ id, name, color, value? }[]', description: 'Legend entries.' },
        { name: 'hidden / onToggle', type: 'Set<string> / (id) => void', description: 'Makes entries toggle buttons.' },
        { name: 'orientation', type: '"horizontal" | "vertical"', default: '"horizontal"', description: 'Layout.' },
        { name: 'shape', type: '"dot" | "line" | "square"', default: '"dot"', description: 'Swatch matching the mark type.' },
      ],
    },
  ],
  a11y: ['Toggle entries are buttons with aria-pressed; hidden entries are struck through, not only greyed.'],
  demos: [
    { title: 'Palette (8 slots, fixed order)', description: 'Validated for color-vision deficiency on HeroUI’s light and dark surfaces.', Demo: () => <ChartLegend items={ITEMS} shape="square" /> },
    { title: 'Toggleable', Demo: Toggle },
    { title: 'Vertical with values', Demo: () => <ChartLegend orientation="vertical" className="w-56" items={ITEMS.slice(0, 3).map((it, i) => ({ ...it, value: ['52%', '31%', '17%'][i] }))} /> },
  ],
}

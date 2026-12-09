import { Bell, ChartLine, Persons, ShieldCheck } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { Shape } from './component'

export const doc: CompositeDoc = {
  slug: 'shape',
  name: 'Shape',
  group: 'Data display',
  description: 'A tinted container for an icon, initials or a number: circle, rounded, square or hexagon, in a chart palette slot or a semantic tone, soft or solid, four sizes.',
  covers: ['Tabler avatar shapes', 'Tabler icon tiles', 'AntD Avatar shape'],
  builtFrom: ['tailwind-variants', 'chart palette and semantic tokens'],
  props: [
    {
      component: 'Shape',
      rows: [
        { name: 'children', type: 'ReactNode', description: 'An icon, initials or a short number.' },
        { name: 'shape', type: '"circle" | "rounded" | "square" | "hexagon"', default: '"rounded"', description: 'Outline.' },
        { name: 'size', type: '"sm" | "md" | "lg" | "xl"', default: '"md"', description: '32 to 64 px.' },
        { name: 'color', type: 'number | "accent" | "success" | "warning" | "danger" | "default"', default: '"accent"', description: 'Palette slot 0–7 or a tone.' },
        { name: 'variant', type: '"soft" | "solid"', default: '"soft"', description: 'Tinted or filled.' },
        { name: 'aria-label', type: 'string', description: 'Gives it role="img"; otherwise it is decorative.' },
      ],
    },
  ],
  a11y: ['Decorative by default (aria-hidden); pass aria-label when the shape carries meaning on its own.'],
  demos: [
    {
      title: 'Shapes and slots',
      Demo: () => (
        <div className="flex flex-wrap items-center gap-3">
          {(['circle', 'rounded', 'square', 'hexagon'] as const).map((s, i) => (
            <Shape key={s} shape={s} color={i} size="lg">
              <ChartLine />
            </Shape>
          ))}
          <Shape shape="circle" color="success" size="lg" variant="solid">
            <ShieldCheck />
          </Shape>
          <Shape shape="rounded" color="danger" size="lg">
            <Bell />
          </Shape>
        </div>
      ),
    },
    {
      title: 'Sizes with text',
      Demo: () => (
        <div className="flex flex-wrap items-end gap-3">
          {(['sm', 'md', 'lg', 'xl'] as const).map((s, i) => (
            <Shape key={s} size={s} color={i + 4} shape="circle">
              {s === 'xl' ? <Persons /> : 'MT'}
            </Shape>
          ))}
        </div>
      ),
    },
  ],
}

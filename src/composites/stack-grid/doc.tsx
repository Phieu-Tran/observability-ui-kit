import type { ReactNode } from 'react'
import { Button, Card, Chip } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { Grid, Stack } from './component'

const Tile = ({ children }: { children: ReactNode }) => (
  <Card variant="secondary">
    <Card.Content className="py-6 text-center text-sm">{children}</Card.Content>
  </Card>
)

export const doc: CompositeDoc = {
  slug: 'stack-grid',
  name: 'Stack / Grid',
  group: 'Layout',
  description: 'Layout primitives with the 4px spacing scale: Stack for one-dimensional flow, Grid for responsive columns.',
  covers: ['AntD Flex', 'AntD Space', 'AntD Grid (Row/Col)', 'Tabler grid', 'Tabler bento grid'],
  builtFrom: ['Tailwind CSS layout', 'tailwind-variants'],
  props: [
    {
      component: 'Stack',
      rows: [
        { name: 'direction', type: '"row" | "column"', default: '"column"', description: 'Main axis.' },
        { name: 'gap', type: '"none" | "xs" | "sm" | "md" | "lg" | "xl"', default: '"md"', description: 'Space between children (4–32px).' },
        { name: 'align', type: '"start" | "center" | "end" | "stretch" | "baseline"', default: '"stretch"', description: 'Cross-axis alignment.' },
        { name: 'justify', type: '"start" | "center" | "end" | "between" | "around"', default: '"start"', description: 'Main-axis distribution.' },
        { name: 'wrap', type: 'boolean', description: 'Wrap children onto new lines.' },
      ],
    },
    {
      component: 'Grid',
      rows: [
        { name: 'cols', type: '1 | 2 | 3 | 4 | 6 | 12 | { base, sm, md, lg, xl }', default: '1', description: 'Columns, optionally per breakpoint.' },
        { name: 'gap', type: '"none" | "sm" | "md" | "lg"', default: '"md"', description: 'Gutter.' },
      ],
    },
  ],
  a11y: ['Purely presentational: renders a div, keeps the DOM order so reading order matches visual order.'],
  demos: [
    {
      title: 'Stack directions and gaps',
      Demo: () => (
        <Stack gap="lg">
          <Stack direction="row" gap="sm" wrap>
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
          </Stack>
          <Stack direction="row" justify="between" align="center">
            <span className="font-medium">Space between</span>
            <Chip>3 items</Chip>
          </Stack>
        </Stack>
      ),
    },
    {
      title: 'Responsive grid',
      description: '1 column on mobile, 2 from sm, 4 from lg.',
      Demo: () => (
        <Grid cols={{ base: 1, sm: 2, lg: 4 }} className="w-full">
          {['One', 'Two', 'Three', 'Four'].map((t) => (
            <Tile key={t}>{t}</Tile>
          ))}
        </Grid>
      ),
    },
    {
      title: 'Bento layout',
      Demo: () => (
        <Grid cols={{ base: 1, md: 3 }} className="w-full">
          <div className="md:col-span-2 md:row-span-2">
            <Tile>Large feature</Tile>
          </div>
          <Tile>Small</Tile>
          <Tile>Small</Tile>
          <div className="md:col-span-3">
            <Tile>Full width</Tile>
          </div>
        </Grid>
      ),
    },
  ],
}

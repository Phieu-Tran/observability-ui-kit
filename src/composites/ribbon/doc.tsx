import { Button, Card } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { Ribbon } from './component'

const Plan = ({ name, price }: { name: string; price: string }) => (
  <Card className="w-56">
    <Card.Header>
      <Card.Title>{name}</Card.Title>
      <Card.Description>{price} / month</Card.Description>
    </Card.Header>
    <Card.Footer>
      <Button size="sm" fullWidth variant="secondary">
        Choose
      </Button>
    </Card.Footer>
  </Card>
)

export const doc: CompositeDoc = {
  slug: 'ribbon',
  name: 'Ribbon',
  group: 'Data display',
  description: 'A ribbon that wraps over the edge of a card, with a fold underneath: "Most popular", "New", "Beta". Start or end, four tones, RTL-aware.',
  covers: ['AntD Badge.Ribbon', 'Tabler ribbons'],
  builtFrom: ['semantic tokens', 'any card (Card)'],
  props: [
    {
      component: 'Ribbon',
      rows: [
        { name: 'children', type: 'ReactNode', description: 'The card it hangs on.' },
        { name: 'text', type: 'ReactNode', description: 'The ribbon label.' },
        { name: 'placement', type: '"start" | "end"', default: '"end"', description: 'Which edge.' },
        { name: 'tone', type: '"accent" | "success" | "warning" | "danger"', default: '"accent"', description: 'Colour.' },
      ],
    },
  ],
  a11y: ['The ribbon text is real text read with the card; the fold is decorative.'],
  demos: [
    {
      title: 'Plans',
      Demo: () => (
        <div className="flex flex-wrap gap-6 py-2">
          <Plan name="Team" price="$29" />
          <Ribbon text="Most popular">
            <Plan name="Business" price="$99" />
          </Ribbon>
          <Ribbon text="New" tone="success" placement="start">
            <Plan name="Enterprise" price="Custom" />
          </Ribbon>
        </div>
      ),
    },
    {
      title: 'Tones',
      Demo: () => (
        <div className="flex flex-wrap gap-6 py-2">
          {(['accent', 'success', 'warning', 'danger'] as const).map((t) => (
            <Ribbon key={t} text={t} tone={t}>
              <Card className="h-24 w-40">
                <Card.Content className="text-sm text-muted">Card</Card.Content>
              </Card>
            </Ribbon>
          ))}
        </div>
      ),
    },
  ],
}

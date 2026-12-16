import { useState, type ReactNode } from 'react'
import { Button, Chip, Switch } from '@heroui/react'
import { Display, LogoSlack, Smartphone, Server, Database, Envelope } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { ItemCard, ItemCardGroup } from './component'

function Sessions() {
  const [sessions, setSessions] = useState([
    { id: 'mac', icon: <Display />, title: 'Chrome on macOS', description: 'Ho Chi Minh City · this device' },
    { id: 'phone', icon: <Smartphone />, title: 'Safari on iPhone', description: 'Ho Chi Minh City · 2 hours ago' },
    { id: 'win', icon: <Display />, title: 'Edge on Windows', description: 'Singapore · 3 days ago' },
  ])
  return (
    <ItemCardGroup aria-label="Signed-in devices" className="max-w-lg">
      {sessions.map((s) => (
        <ItemCard
          key={s.id}
          icon={s.icon}
          title={s.title}
          description={s.description}
          action={
            s.id === 'mac' ? (
              <Chip size="sm" variant="soft">
                Current
              </Chip>
            ) : (
              <Button size="sm" variant="tertiary" onPress={() => setSessions((l) => l.filter((x) => x.id !== s.id))}>
                Sign out
              </Button>
            )
          }
        />
      ))}
    </ItemCardGroup>
  )
}

function Integration({ icon, title, description, on }: { icon: ReactNode; title: string; description: string; on?: boolean }) {
  const [enabled, setEnabled] = useState(Boolean(on))
  return (
    <ItemCard
      variant="outline"
      icon={icon}
      title={title}
      description={description}
      href="#integrations"
      action={
        <Switch aria-label={`Enable ${title}`} isSelected={enabled} onChange={setEnabled} size="sm">
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
        </Switch>
      }
    />
  )
}

export const doc: CompositeDoc = {
  slug: 'item-card',
  name: 'ItemCard',
  group: 'Data display',
  description:
    'One thing in a list of things as its own small card: an icon or logo, a title and one line of detail, and a control at the end. Devices and sessions, connected accounts, integrations, payment methods. The card can be a link or a button while its own control stays separate.',
  covers: ['HeroUI Pro Item Card', 'Tabler list cards', 'AntD List.Item with actions', 'GitHub sessions and integrations lists'],
  builtFrom: ['Link', 'semantic tokens', 'tailwind-variants'],
  props: [
    {
      component: 'ItemCard',
      rows: [
        { name: 'icon', type: 'ReactNode', description: 'Icon, logo or avatar in a rounded tile.' },
        { name: 'title / description', type: 'ReactNode', description: 'One line each, cut with an ellipsis so rows stay even.' },
        { name: 'action', type: 'ReactNode', description: 'Control at the end: Switch, Button, Chip, Select.' },
        { name: 'variant', type: "'default' | 'secondary' | 'tertiary' | 'outline' | 'transparent'", default: "'default'", description: 'Surface.' },
        { name: 'href / onPress', type: 'string / () => void', description: 'Makes the whole card a link or a button (the title is the real control).' },
      ],
    },
    {
      component: 'ItemCardGroup',
      rows: [
        { name: 'layout', type: "'stack' | 'grid'", default: "'stack'", description: 'One column, or 2–3 per row on wide screens.' },
        { name: 'columns', type: '2 | 3', default: '2', description: 'Cards per row in the grid.' },
        { name: 'aria-label', type: 'string', description: 'Name of the list.' },
      ],
    },
  ],
  a11y: [
    'A pressable card is one link or button (its title, stretched over the card), so it is a single tab stop with a clear name; the action at the end stays a separate control above it.',
    'ItemCardGroup is a list, so screen readers say how many items there are.',
  ],
  demos: [
    { title: 'Devices and sessions', description: 'A stack with a different action per row.', Demo: Sessions },
    {
      title: 'Integrations grid',
      description: 'Outline cards that open their settings, each with its own switch.',
      Demo: () => (
        <ItemCardGroup layout="grid" columns={2} aria-label="Integrations" className="max-w-2xl">
          <Integration icon={<LogoSlack />} title="Slack" description="Send alerts to #ops" on />
          <Integration icon={<Envelope />} title="Email" description="Daily digest at 8:00" on />
          <Integration icon={<Server />} title="Webhook" description="POST to your endpoint" />
          <Integration icon={<Database />} title="Data export" description="Nightly to S3" />
        </ItemCardGroup>
      ),
    },
  ],
}

import { Avatar, Button, Chip, Link } from '@heroui/react'
import { Server } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { DescriptionList } from '../description-list/component'
import { StatusDot } from '../status-dot/component'
import { HoverCard, HoverCardBody } from './component'

const hostCard = (
  <HoverCardBody
    media={
      <span className="flex size-9 items-center justify-center rounded-xl bg-default text-muted">
        <Server />
      </span>
    }
    title="sgp-pg-01"
    subtitle="10.20.1.11 · Ubuntu 22.04"
    status={<StatusDot status="running" label="Up" size="sm" pulse={false} />}
    footer={
      <Link href="#hosts/sgp-pg-01" className="text-sm">
        Open host
      </Link>
    }
  >
    <DescriptionList
      size="sm"
      layout="vertical"
      columns={2}
      items={[
        { label: 'CPU', value: '41%' },
        { label: 'Memory', value: '72%' },
        { label: 'Site', value: 'Singapore' },
        { label: 'Services', value: 'PostgreSQL, node' },
      ]}
    />
  </HoverCardBody>
)

export const doc: CompositeDoc = {
  slug: 'hover-card',
  name: 'HoverCard',
  group: 'Data display',
  description:
    'A card of details that opens when the pointer rests on a name or keyboard focus does: a host with its status and load, a person with their role and team, without leaving the list. It waits a moment before opening, stays open while the pointer moves onto it, opens on long press on touch screens, and may hold links and buttons.',
  covers: ['HeroUI Pro Hover Card', 'GitHub and Slack profile previews', 'AntD Popover trigger="hover"', 'Radix HoverCard'],
  builtFrom: ['React Aria PreviewTrigger, Popover, Dialog', 'HeroUI popover styles', 'semantic tokens'],
  props: [
    {
      component: 'HoverCard',
      rows: [
        { name: 'children', type: 'ReactNode', description: 'The trigger: a HeroUI Link or Button (it keeps its own job); plain text gets a focusable span with a dotted underline.' },
        { name: 'content', type: 'ReactNode', description: 'The card; usually a HoverCardBody.' },
        { name: 'aria-label', type: 'string', description: 'Name of the card for screen readers.' },
        { name: 'placement / offset', type: "'top' | 'bottom' | 'start' | 'end' | … / number", default: "'top' / 8", description: 'Where it opens.' },
        { name: 'delay / closeDelay', type: 'number', default: '600 / 200', description: 'Wait before opening and before closing (ms).' },
        { name: 'width', type: 'string', default: "'20rem'", description: 'Card width; never wider than the window.' },
        { name: 'isOpen / defaultOpen / onOpenChange / isDisabled / showArrow', type: '…', description: 'Control it like a popover.' },
      ],
    },
    {
      component: 'HoverCardBody',
      rows: [
        { name: 'media / title / subtitle / status', type: 'ReactNode', description: 'The header row.' },
        { name: 'children', type: 'ReactNode', description: 'Details: a DescriptionList, meters, a note.' },
        { name: 'footer', type: 'ReactNode', description: 'Links or buttons at the bottom.' },
      ],
    },
  ],
  a11y: [
    'Opens on keyboard focus as well as hover; Tab moves into the card, Escape closes it and returns focus to the trigger.',
    'The trigger keeps its own role and job (a link still opens its page); the card is extra detail, so never put the only way to do something in it.',
    'Give aria-label so the card has a name when it opens.',
  ],
  demos: [
    {
      title: 'Host name in a sentence',
      description: 'Rest the pointer on the name, or Tab to it.',
      Demo: () => (
        <p className="text-sm">
          Replication lag is rising on{' '}
          <HoverCard aria-label="sgp-pg-01 details" content={hostCard}>
            <Link href="#hosts/sgp-pg-01">sgp-pg-01</Link>
          </HoverCard>{' '}
          since 09:40.
        </p>
      ),
    },
    {
      title: 'Person, opening below',
      Demo: () => (
        <HoverCard
          aria-label="Mai Tran"
          placement="bottom"
          width="18rem"
          content={
            <HoverCardBody
              media={
                <Avatar size="md">
                  <Avatar.Fallback>MT</Avatar.Fallback>
                </Avatar>
              }
              title="Mai Tran"
              subtitle="SRE · Platform team"
              status={
                <Chip size="sm" variant="soft">
                  On call
                </Chip>
              }
              footer={
                <Button size="sm" variant="secondary">
                  Send message
                </Button>
              }
            >
              <p className="text-sm text-muted">Ho Chi Minh City · 14:32 local time</p>
            </HoverCardBody>
          }
        >
          Mai Tran
        </HoverCard>
      ),
    },
  ],
}

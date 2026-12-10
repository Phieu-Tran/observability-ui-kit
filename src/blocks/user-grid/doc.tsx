import { Button, toast } from '@heroui/react'
import { Comment } from '@gravity-ui/icons'
import { PEOPLE } from '../_demo/people'
import type { BlockDoc } from '../types'
import { UserGrid, type UserCardData } from './component'

const PRESENCE = ['online', 'away', 'offline', 'busy'] as const
const USERS: UserCardData[] = PEOPLE.slice(0, 8).map((p, i) => ({ id: p.id, name: p.name, initials: p.initials, title: `${p.role} · ${p.team}`, tags: [p.team], presence: PRESENCE[i % 4], href: `#${p.id}` }))

export const doc: BlockDoc = {
  slug: 'user-grid',
  name: 'UserCard / UserGrid',
  group: 'Content',
  description: 'People as cards: avatar, name linked to the profile, title, tags and presence, with actions at the bottom. UserGrid lays them out responsively; compact cards fit sidebars and dense team lists.',
  covers: ['Tailwind Plus grid lists', 'Tabler user cards', 'AntD Card.Meta with Avatar'],
  builtFrom: ['Card', 'Avatar', 'Chip', 'Link', 'StatusDot'],
  props: [
    {
      component: 'UserGrid',
      rows: [
        { name: 'users', type: 'UserCardData[]', description: '`{ id, name, initials, avatarSrc?, title?, tags?, presence?, href? }`.' },
        { name: 'actions', type: '(user) => ReactNode', description: 'Buttons for each card.' },
        { name: 'compact / columns', type: 'boolean / 2 | 3 | 4', default: 'false / 4', description: 'Row layout for dense lists; cards per row.' },
        { name: 'aria-label / emptyText', type: 'string / ReactNode', description: 'The grid is a named list.' },
      ],
    },
    {
      component: 'UserCard',
      rows: [{ name: 'user / actions / compact', type: 'UserCardData / ReactNode / boolean', description: 'One card, for use outside a grid.' }],
    },
  ],
  a11y: ['The grid is a named list; with `href` the name is the card’s only link, so there are no duplicate tab stops.', 'Presence is a word with a dot; avatars are decorative.'],
  demos: [
    {
      title: 'Team directory',
      Demo: () => (
        <UserGrid
          aria-label="Platform team"
          users={USERS}
          actions={(u) => (
            <Button size="sm" variant="secondary" onPress={() => void toast(`Message ${u.name}`)}>
              <Comment />
              Message
            </Button>
          )}
        />
      ),
    },
    { title: 'Compact, three per row', Demo: () => <UserGrid aria-label="On call" compact columns={3} users={USERS.slice(0, 6)} /> },
  ],
}

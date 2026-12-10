import { Button, toast } from '@heroui/react'
import { Comment, MapPin, PersonPlus } from '@gravity-ui/icons'
import { StatusDot } from '../../composites/status-dot/component'
import type { BlockDoc } from '../types'
import { ProfileHeader } from './component'

export const doc: BlockDoc = {
  slug: 'profile-header',
  name: 'ProfileHeader',
  group: 'Content',
  description: 'The top of a profile or team page: a cover band, a large avatar overlapping it, the name as the page heading with a meta line (title, place, presence), and actions. An optional row inside the card holds stats or tabs.',
  covers: ['Tabler profile', 'Tailwind Plus profile headers', 'AntD Descriptions header'],
  builtFrom: ['Card', 'Avatar'],
  props: [
    {
      component: 'ProfileHeader',
      rows: [
        { name: 'name / initials / avatarSrc', type: 'string', description: 'The name is the page `h1`; initials show without a photo.' },
        { name: 'meta', type: 'ReactNode[]', description: 'Short facts in one line; icons are sized for you.' },
        { name: 'actions', type: 'ReactNode', description: 'Message / Follow for others, Edit profile for yourself.' },
        { name: 'cover', type: 'string', description: 'Any CSS background; a soft accent gradient by default.' },
        { name: 'children', type: 'ReactNode', description: 'A row inside the card, under a rule.' },
      ],
    },
  ],
  a11y: ['The cover is decorative; the name is the `h1`, so use one ProfileHeader per page.', 'Presence is a word with a dot (StatusDot), not only a color.'],
  demos: [
    {
      title: 'Someone else’s profile',
      Demo: () => (
        <ProfileHeader
          name="Duc Nguyen"
          initials="DN"
          meta={['Payments engineer', <><MapPin />Ho Chi Minh City</>, <StatusDot key="s" status="online" size="sm" />]}
          actions={
            <>
              <Button variant="secondary" onPress={() => void toast('Message')}>
                <Comment />
                Message
              </Button>
              <Button onPress={() => void toast.success('Following')}>
                <PersonPlus />
                Follow
              </Button>
            </>
          }
        />
      ),
    },
    {
      title: 'Your own, with a stats row',
      Demo: () => (
        <ProfileHeader name="Mai Tran" initials="MT" meta={['SRE lead', 'Owner']} cover="linear-gradient(90deg, var(--chart-3), var(--chart-2))" actions={<Button variant="secondary">Edit profile</Button>}>
          <dl className="flex flex-wrap gap-8 text-sm">
            {[
              ['Incidents resolved', '37'],
              ['Deploys this month', '54'],
              ['Mean time to ack', '4.2 min'],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted">{k}</dt>
                <dd className="text-lg font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </ProfileHeader>
      ),
    },
  ],
}

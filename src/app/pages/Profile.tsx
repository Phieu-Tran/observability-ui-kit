import { useNavigate, useParams } from 'react-router-dom'
import { Button, Card, Chip, Tabs, toast } from '@heroui/react'
import { CircleExclamation, Comment, Envelope, Gear, MapPin, PersonPlus, Rocket } from '@gravity-ui/icons'
import { ActivityFeed } from '../../blocks/activity-feed/component'
import { ProfileHeader } from '../../blocks/profile-header/component'
import { UserGrid } from '../../blocks/user-grid/component'
import { StatsRow } from '../../blocks/stats-row/component'
import { DescriptionList } from '../../composites/description-list/component'
import { List } from '../../composites/list/component'
import { StatusDot } from '../../composites/status-dot/component'
import { me, teams, users } from '../data/people'
import { fmtDate, NOW, relative } from '../data/seed'
import { activity, tasks } from '../data/workspace'
import { AppLayout } from '../layout/AppLayout'
import { NotFoundPage } from './ErrorPages'

const KIND_ICON = { deploy: <Rocket />, comment: <Comment />, incident: <CircleExclamation />, user: <PersonPlus />, config: <Gear /> }

/** Profile of the signed-in user (/profile) or any member (/users/:id). */
export function Profile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const user = id ? users.find((u) => u.id === id) : me
  if (!user) return <NotFoundPage />
  const isMe = user.id === me.id
  const team = teams.find((t) => t.name === user.team)
  const mine = tasks.filter((t) => t.assignee === user.name)
  return (
    <AppLayout crumbs={isMe ? [{ label: 'Profile' }] : [{ label: 'Users', to: '/users' }, { label: user.name }]}>
      <ProfileHeader
        name={user.name}
        initials={user.initials}
        meta={[
          user.title,
          <>
            <MapPin />
            {user.location}
          </>,
          <StatusDot key="presence" status={user.online ? 'online' : 'offline'} size="sm" />,
        ]}
        actions={
            isMe ? (
              <Button variant="secondary" onPress={() => navigate('/settings')}>
                Edit profile
              </Button>
            ) : (
              <>
                <Button variant="secondary" onPress={() => toast(`Message to ${user.name.split(' ')[0]} started`)}>
                  <Comment />
                  Message
                </Button>
                <Button onPress={() => toast.success(`Following ${user.name}`)}>
                  <PersonPlus />
                  Follow
                </Button>
              </>
            )
        }
      />

      <StatsRow
        className="mt-4"
        columns={3}
        items={[
          { id: 'resolved', label: 'Incidents resolved', value: 37, trend: 12 },
          { id: 'deploys', label: 'Deploys this month', value: 54, trend: 5.2 },
          { id: 'ack', label: 'Mean time to ack', value: 4.2, suffix: 'min', trend: -18, invertTrend: true },
        ]}
      />

      <Card className="mt-4">
        <Card.Content>
          <Tabs defaultSelectedKey="about">
            <Tabs.ListContainer>
              <Tabs.List aria-label="Profile sections">
                <Tabs.Tab id="about">
                  About
                  <Tabs.Indicator />
                </Tabs.Tab>
                <Tabs.Tab id="activity">
                  Activity
                  <Tabs.Indicator />
                </Tabs.Tab>
                <Tabs.Tab id="team">
                  Team
                  <Tabs.Indicator />
                </Tabs.Tab>
                <Tabs.Tab id="tasks">
                  Tasks <Chip size="sm" variant="soft" className="ms-1">{mine.length}</Chip>
                  <Tabs.Indicator />
                </Tabs.Tab>
              </Tabs.List>
            </Tabs.ListContainer>
            <Tabs.Panel id="about" className="pt-6">
              <DescriptionList
                columns={2}
                items={[
                  { label: 'Email', value: <span className="flex items-center gap-1.5"><Envelope className="size-4 text-muted" />{user.email}</span> },
                  { label: 'Role', value: <Chip size="sm" variant="soft" color="accent">{user.role}</Chip> },
                  { label: 'Team', value: user.team },
                  { label: 'Status', value: user.status },
                  { label: 'Last active', value: relative(user.lastActive) },
                  { label: 'Member since', value: fmtDate(new Date('2024-03-03')) },
                ]}
              />
            </Tabs.Panel>
            <Tabs.Panel id="activity" className="pt-6">
              <ActivityFeed
                items={activity.map((a) => ({
                  id: a.id,
                  actor: { name: a.who, initials: a.initials },
                  action: a.action,
                  target: a.target,
                  time: relative(a.time),
                  icon: KIND_ICON[a.kind],
                  day: a.time.getTime() > NOW.getTime() - 864e5 ? 'Today' : 'Earlier',
                }))}
              />
            </Tabs.Panel>
            <Tabs.Panel id="team" className="pt-6">
              <p className="mb-3 text-sm text-muted">
                {user.team} · {team?.members.length ?? 0} people
              </p>
              <UserGrid
                aria-label={`${user.team} team`}
                compact
                columns={3}
                users={(team?.members ?? []).slice(0, 9).map((m) => ({ id: m.id, name: m.name, initials: m.initials, title: m.title, presence: m.online ? 'online' : 'offline', href: `/users/${m.id}` }))}
              />
            </Tabs.Panel>
            <Tabs.Panel id="tasks" className="pt-6">
              <List aria-label="Assigned tasks" bordered emptyContent="No tasks assigned" items={mine.map((t) => ({ id: t.id, title: t.title, description: t.id, extra: <Chip size="sm" variant="soft">{t.status}</Chip> }))} />
            </Tabs.Panel>
          </Tabs>
        </Card.Content>
      </Card>
    </AppLayout>
  )
}

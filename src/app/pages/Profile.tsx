import { useNavigate, useParams } from 'react-router-dom'
import { Avatar, Button, Card, Chip, Tabs, toast } from '@heroui/react'
import { CircleExclamation, Comment, Envelope, Gear, MapPin, PersonPlus, Rocket } from '@gravity-ui/icons'
import { ActivityFeed } from '../../blocks/activity-feed/component'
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
      <Card className="overflow-hidden p-0">
        <div className="h-32 bg-gradient-to-r from-accent/70 via-accent/40 to-success/40" aria-hidden />
        <Card.Content className="-mt-10 flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            <Avatar className="size-20 text-xl ring-4 ring-surface">
              <Avatar.Fallback>{user.initials}</Avatar.Fallback>
            </Avatar>
            <div className="flex flex-col gap-1 pb-1">
              <h1 className="text-2xl font-semibold">{user.name}</h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
                <span>{user.title}</span>
                <span className="flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {user.location}
                </span>
                <StatusDot status={user.online ? 'online' : 'offline'} size="sm" />
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {isMe ? (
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
            )}
          </div>
        </Card.Content>
      </Card>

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
              <List
                aria-label={`${user.team} team`}
                bordered
                header={`${user.team} · ${team?.members.length ?? 0} people`}
                items={(team?.members ?? []).slice(0, 8).map((m) => ({
                  id: m.id,
                  title: m.name,
                  description: m.title,
                  avatar: (
                    <Avatar size="sm">
                      <Avatar.Fallback>{m.initials}</Avatar.Fallback>
                    </Avatar>
                  ),
                  extra: <StatusDot status={m.online ? 'online' : 'offline'} size="sm" />,
                }))}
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

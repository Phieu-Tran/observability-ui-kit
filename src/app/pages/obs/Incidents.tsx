import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Avatar, Button, Card, Chip, Link, Table, toast } from '@heroui/react'
import { CircleCheck, Hand } from '@gravity-ui/icons'
import { DescriptionList } from '../../../composites/description-list/component'
import { renderMentions, type MentionOption } from '../../../composites/mentions/component'
import { CommentBox } from '../../../blocks/comment-box/component'
import { Result } from '../../../composites/result/component'
import { StatusDot } from '../../../composites/status-dot/component'
import { duration, IncidentTimeline, type IncidentEvent } from '../../../domains/observability/incident-timeline/component'
import { TimeSeriesChart } from '../../../domains/observability/time-series-chart/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { incidents as seed, type Incident } from '../../data/incidents'
import { users } from '../../data/people'
import { NOW, relative } from '../../data/seed'
import { axis, serviceMetric } from '../../data/telemetry'
import { AppLayout } from '../../layout/AppLayout'

const SEV: Record<Incident['severity'], 'danger' | 'warning' | 'default'> = { 'SEV-1': 'danger', 'SEV-2': 'warning', 'SEV-3': 'default' }
const STATE: Record<Incident['status'], { dot: 'error' | 'warning' | 'success'; label: string }> = {
  investigating: { dot: 'error', label: 'Investigating' },
  mitigated: { dot: 'warning', label: 'Mitigated' },
  resolved: { dot: 'success', label: 'Resolved' },
}
const PEOPLE: MentionOption[] = users.slice(0, 16).map((u) => ({ id: u.id, label: u.name, description: u.title }))
const ME = { name: 'Mai Tran', initials: 'MT' }

/** All incidents: status, severity, services, duration. */
export function IncidentList() {
  const navigate = useNavigate()
  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Incidents' }]}>
      <PageHeader pretitle="Observability" title="Incidents" description={`${seed.filter((i) => i.status !== 'resolved').length} open · ${seed.length} in the last 7 days`} />
      <Card>
        <Card.Content>
          <Table variant="secondary">
            <Table.ScrollContainer>
              <Table.Content aria-label="Incidents" className="min-w-[720px]" onRowAction={(k) => navigate(`/observability/incidents/${k}`)}>
                <Table.Header>
                  <Table.Column isRowHeader>Incident</Table.Column>
                  <Table.Column>Status</Table.Column>
                  <Table.Column>Severity</Table.Column>
                  <Table.Column>Services</Table.Column>
                  <Table.Column>Started</Table.Column>
                  <Table.Column>Commander</Table.Column>
                </Table.Header>
                <Table.Body>
                  {seed.map((i) => (
                    <Table.Row key={i.id} id={i.id}>
                      <Table.Cell>
                        <span className="flex flex-col">
                          <span className="font-medium">{i.title}</span>
                          <span className="font-mono text-xs text-muted">{i.id}</span>
                        </span>
                      </Table.Cell>
                      <Table.Cell>
                        <StatusDot status={STATE[i.status].dot} label={STATE[i.status].label} variant="badge" size="sm" />
                      </Table.Cell>
                      <Table.Cell>
                        <Chip size="sm" variant="soft" color={SEV[i.severity]}>
                          {i.severity}
                        </Chip>
                      </Table.Cell>
                      <Table.Cell className="text-sm">{i.services.join(', ')}</Table.Cell>
                      <Table.Cell className="text-sm text-muted">{relative(i.started)}</Table.Cell>
                      <Table.Cell className="text-sm">{i.commander.name}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </Card.Content>
      </Card>
    </AppLayout>
  )
}

/** One incident: timeline with updates, actions to acknowledge and resolve, details, and the affected metric. */
export function IncidentDetail() {
  const { id } = useParams()
  const base = seed.find((i) => i.id === id)
  const [events, setEvents] = useState<IncidentEvent[]>(base?.events ?? [])
  const [status, setStatus] = useState(base?.status ?? 'investigating')
  const [note, setNote] = useState('')
  const navigate = useNavigate()
  if (!base) {
    return (
      <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Incidents', to: '/observability/incidents' }, { label: 'Not found' }]}>
        <Result status="404" title="Incident not found" description={`There is no incident ${id}.`} actions={<Link href="/observability/incidents">All incidents</Link>} />
      </AppLayout>
    )
  }
  const add = (e: Omit<IncidentEvent, 'id' | 'time'>) => setEvents((l) => [...l, { ...e, id: `n${l.length}`, time: new Date(NOW.getTime() + l.length * 60_000) }])
  const acked = events.some((e) => e.kind === 'acknowledged')
  // What changed around the incident, and two slow requests to open as traces.
  const hour = axis('1h')
  const errs = serviceMetric(base.services[0], 'errors', '1h')
  const peak = errs.indexOf(Math.max(...errs))
  const chartEvents = {
    markers: [
      { at: hour[Math.max(0, hour.length - 10)], label: `${base.services[0]} deploy`, kind: 'deploy' as const },
      { at: hour[Math.max(0, hour.length - 8)], label: base.id, kind: 'incident' as const },
    ],
    exemplars: [
      { id: '9f3a31af', at: hour[peak], value: errs[peak], label: 'trace 9f3a31af' },
      { id: '9f3a12c0', at: hour[Math.max(0, peak - 3)], value: errs[Math.max(0, peak - 3)], label: 'trace 9f3a12c0' },
    ],
  }
  const started = events.find((e) => e.kind === 'detected')?.time ?? base.started
  const last = events[events.length - 1]?.time ?? started

  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Incidents', to: '/observability/incidents' }, { label: base.id }]}>
      <PageHeader
        pretitle={base.id}
        title={base.title}
        description={base.summary}
        actions={
          <>
            {!acked && (
              <Button size="sm" variant="secondary" onPress={() => add({ kind: 'acknowledged', title: 'Acknowledged', actor: ME })}>
                <Hand />
                Acknowledge
              </Button>
            )}
            {status === 'investigating' && (
              <Button
                size="sm"
                variant="secondary"
                onPress={() => {
                  setStatus('mitigated')
                  add({ kind: 'mitigated', title: 'Marked mitigated', actor: ME })
                }}
              >
                Mitigated
              </Button>
            )}
            {status !== 'resolved' && (
              <Button
                size="sm"
                onPress={() => {
                  setStatus('resolved')
                  add({ kind: 'resolved', title: 'Resolved', actor: ME })
                  toast.success(`${base.id} resolved`)
                }}
              >
                <CircleCheck />
                Resolve
              </Button>
            )}
          </>
        }
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-4">
          <Card>
            <Card.Header>
              <Card.Title>Timeline</Card.Title>
              <Card.Description>Every page, action and note, with time to acknowledge, mitigate and resolve.</Card.Description>
            </Card.Header>
            <Card.Content className="flex flex-col gap-5">
              <IncidentTimeline events={events.map((e) => (e.kind === 'comment' && typeof e.body === 'string' ? { ...e, body: renderMentions(e.body, PEOPLE) } : e))} />
              {status !== 'resolved' && (
                <CommentBox
                  className="border-t border-separator pt-4"
                  aria-label="Add an update"
                  mentionOptions={PEOPLE}
                  value={note}
                  onChange={setNote}
                  placement="top"
                  placeholder="Post an update…"
                  hint="@mention people to loop them in · Ctrl+Enter posts"
                  submitLabel="Post"
                  onSubmit={(text) => {
                    add({ kind: 'comment', title: 'Note', actor: ME, body: text })
                    setNote('')
                  }}
                />
              )}
            </Card.Content>
          </Card>
          <Card>
            <Card.Content>
              <TimeSeriesChart
                title={`${base.services[0]} error rate`}
                description="Last hour · drag to zoom"
                unit="%"
                mode="area"
                labels={axis('1h')}
                thresholds={[{ value: 1, label: 'SLO 1%', level: 'warning' }]}
                series={base.services.map((s, i) => ({ id: s, name: s, data: serviceMetric(s, 'errors', '1h'), slot: i === 0 ? 7 : 1 }))}
                markers={chartEvents.markers}
                exemplars={chartEvents.exemplars}
                onExemplar={(id) => navigate(`/observability/traces/${id}`)}
              />
            </Card.Content>
          </Card>
        </div>
        <div className="flex flex-col gap-4">
          <Card>
            <Card.Content>
              <DescriptionList
                title="Details"
                columns={1}
                items={[
                  { label: 'Status', value: <StatusDot status={STATE[status].dot} label={STATE[status].label} variant="badge" size="sm" /> },
                  {
                    label: 'Severity',
                    value: (
                      <Chip size="sm" variant="soft" color={SEV[base.severity]}>
                        {base.severity}
                      </Chip>
                    ),
                  },
                  {
                    label: 'Commander',
                    value: (
                      <span className="flex items-center gap-2">
                        <Avatar size="sm" className="size-6" aria-hidden>
                          <Avatar.Fallback className="text-[10px]">{base.commander.initials}</Avatar.Fallback>
                        </Avatar>
                        {base.commander.name}
                      </span>
                    ),
                  },
                  { label: 'Services', value: base.services.join(', ') },
                  { label: 'Started', value: started.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) },
                  { label: status === 'resolved' ? 'Duration' : 'Open for', value: duration(last.getTime() - started.getTime()) },
                ]}
              />
            </Card.Content>
          </Card>
          <Card>
            <Card.Header>
              <Card.Title>Links</Card.Title>
            </Card.Header>
            <Card.Content className="flex flex-col gap-2 text-sm">
              <Link href={`/observability/logs?q=${base.services[0]}`}>Logs for {base.services[0]}</Link>
              <Link href="/observability/traces">Recent traces</Link>
              <Link href="/observability/alerts">Alerts</Link>
              <Link href="/status">Public status page</Link>
            </Card.Content>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}

import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Avatar, Button, ButtonGroup, Card, Chip, Link, toast } from '@heroui/react'
import { Bug, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, CircleCheck, EyeSlash } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../../blocks/data-table/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { CategoryBar } from '../../../composites/category-bar/component'
import { CodeBlock } from '../../../composites/code-block/component'
import { DescriptionList } from '../../../composites/description-list/component'
import { Result } from '../../../composites/result/component'
import { Sparkline } from '../../../composites/sparkline/component'
import { Timeline } from '../../../composites/timeline/component'
import { SEVERITY_ORDER, SeverityBadge, SeverityFilter, type Severity } from '../../../domains/observability/severity/component'
import { TimeSeriesChart } from '../../../domains/observability/time-series-chart/component'
import { issues, type Issue } from '../../data/infra'
import { NOW, relative } from '../../data/seed'
import { AppLayout } from '../../layout/AppLayout'

const fmt = new Intl.NumberFormat('en-US', { notation: 'compact' })
const HOURS = Array.from({ length: 24 }, (_, i) => `${String((NOW.getHours() - 23 + i + 24) % 24).padStart(2, '0')}:00`)

/** Issues: errors grouped by cause, worst first, filtered by severity. */
export function IssueList() {
  const navigate = useNavigate()
  const [sev, setSev] = useState<Severity[]>([])
  const rows = issues.filter((i) => !sev.length || sev.includes(i.severity))
  const columns: DataTableColumn<Issue>[] = [
    {
      id: 'title',
      header: 'Issue',
      isRowHeader: true,
      sortValue: (i) => i.title,
      cell: (i) => (
        <span className="flex min-w-0 flex-col gap-0.5">
          <Link href={`/observability/issues/${i.id}`} className="truncate font-medium text-foreground">
            {i.title}
          </Link>
          <span className="truncate font-mono text-xs text-muted">
            {i.id} · {i.culprit}
          </span>
        </span>
      ),
    },
    { id: 'sev', header: 'Severity', sortValue: (i) => SEVERITY_ORDER.indexOf(i.severity), cell: (i) => <SeverityBadge severity={i.severity} /> },
    { id: 'trend', header: '24 h', cell: (i) => <Sparkline data={i.trend} type="bar" width={96} height={24} color={i.severity === 'critical' || i.severity === 'high' ? 'var(--danger)' : 'var(--muted)'} aria-label={`${i.id} events per hour`} /> },
    { id: 'events', header: 'Events', align: 'end', sortValue: (i) => i.events, cell: (i) => <span className="tabular-nums">{fmt.format(i.events)}</span> },
    { id: 'users', header: 'Users', align: 'end', sortValue: (i) => i.users, cell: (i) => <span className="tabular-nums">{fmt.format(i.users)}</span> },
    { id: 'last', header: 'Last seen', align: 'end', sortValue: (i) => i.lastSeen.getTime(), cell: (i) => <span className="text-muted">{relative(i.lastSeen)}</span> },
  ]
  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Issues' }]}>
      <PageHeader pretitle="Observability" title="Issues" description={`${issues.filter((i) => i.status === 'unresolved').length} unresolved · errors grouped by cause`}>
        <SeverityFilter value={sev} onChange={setSev} counts={Object.fromEntries(SEVERITY_ORDER.map((s) => [s, issues.filter((i) => i.severity === s).length]))} />
      </PageHeader>
      <DataTable aria-label="Issues" columns={columns} rows={rows} getRowId={(i) => i.id} getRowLabel={(i) => i.title} defaultSort={{ column: 'sev', direction: 'ascending' }} minWidth={860} onRowAction={(i) => navigate(`/observability/issues/${i.id}`)} />
    </AppLayout>
  )
}

/** One issue (Sentry issue details): header with counts and actions, events chart with the release, tag distribution, event navigation, stack trace, breadcrumbs. */
export function IssueDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const issue = issues.find((i) => i.id === id)
  const [status, setStatus] = useState(issue?.status ?? 'unresolved')
  const [event, setEvent] = useState(0)
  if (!issue) {
    return (
      <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Issues', to: '/observability/issues' }, { label: 'Not found' }]}>
        <Result status="404" title="Issue not found" description={`There is no issue ${id}.`} actions={<Link href="/observability/issues">All issues</Link>} />
      </AppLayout>
    )
  }
  const sample = Math.min(issue.events, 50)
  const releaseAt = HOURS[Math.max(0, issue.trend.findIndex((v, i) => i > 0 && v > issue.trend[i - 1] * 3))] ?? HOURS[20]
  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Issues', to: '/observability/issues' }, { label: issue.id }]}>
      <PageHeader
        pretitle={
          <span className="flex items-center gap-2 normal-case tracking-normal">
            <Bug className="size-3.5" /> {issue.id} · {issue.service}
          </span>
        }
        title={issue.title}
        description={<span className="font-mono">{issue.culprit}</span>}
        actions={
          <>
            <Button size="sm" variant={status === 'resolved' ? 'secondary' : 'primary'} onPress={() => setStatus(status === 'resolved' ? 'unresolved' : 'resolved')}>
              <CircleCheck />
              {status === 'resolved' ? 'Reopen' : 'Resolve'}
            </Button>
            <Button size="sm" variant="secondary" onPress={() => setStatus('ignored')}>
              <EyeSlash />
              Ignore
            </Button>
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <SeverityBadge severity={issue.severity} size="md" showLevel />
          <Chip size="sm" variant="soft" color={status === 'resolved' ? 'success' : status === 'ignored' ? 'default' : 'danger'}>
            {status}
          </Chip>
          <span>
            <span className="font-mono text-lg font-semibold tabular-nums">{fmt.format(issue.events)}</span> <span className="text-muted">events</span>
          </span>
          <span>
            <span className="font-mono text-lg font-semibold tabular-nums">{fmt.format(issue.users)}</span> <span className="text-muted">users</span>
          </span>
        </div>
      </PageHeader>

      <div className="grid items-start gap-4 xl:grid-cols-[1fr_20rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <Card>
            <Card.Content>
              <TimeSeriesChart
                title="Events"
                description="Last 24 hours, per hour"
                mode="area"
                height={180}
                labels={HOURS}
                series={[{ id: 'events', name: 'events', data: issue.trend, slot: 0 }]}
                markers={[{ at: releaseAt, label: issue.release, kind: 'deploy' }]}
              />
            </Card.Content>
          </Card>

          <Card>
            <Card.Header className="flex flex-row flex-wrap items-center justify-between gap-2">
              <div className="flex flex-col">
                <Card.Title>Event {sample - event} of {sample}</Card.Title>
                <Card.Description>{event === 0 ? 'Latest' : `${event} newer`} · {issue.release}</Card.Description>
              </div>
              <ButtonGroup size="sm" variant="secondary" aria-label="Event navigation">
                <Button isIconOnly aria-label="Oldest event" isDisabled={event === sample - 1} onPress={() => setEvent(sample - 1)}>
                  <ChevronsLeft />
                </Button>
                <Button isIconOnly aria-label="Older event" isDisabled={event === sample - 1} onPress={() => setEvent(event + 1)}>
                  <ChevronLeft />
                </Button>
                <Button isIconOnly aria-label="Newer event" isDisabled={event === 0} onPress={() => setEvent(event - 1)}>
                  <ChevronRight />
                </Button>
                <Button isIconOnly aria-label="Latest event" isDisabled={event === 0} onPress={() => setEvent(0)}>
                  <ChevronsRight />
                </Button>
              </ButtonGroup>
            </Card.Header>
            <Card.Content className="flex flex-col gap-6">
              <section aria-labelledby="st" className="flex flex-col gap-2">
                <h2 id="st" className="text-sm font-medium">
                  Stack trace
                </h2>
                <CodeBlock code={issue.stack} language="text" highlight={[2, 3]} />
              </section>
              <section aria-labelledby="bc" className="flex flex-col gap-2">
                <h2 id="bc" className="text-sm font-medium">
                  Breadcrumbs
                </h2>
                <Timeline
                  aria-label="Breadcrumbs"
                  items={issue.breadcrumbs.map((b) => ({
                    id: b.id,
                    title: <span className="font-mono text-[13px]">{b.message}</span>,
                    description: b.category,
                    time: b.at.toLocaleTimeString('en-GB'),
                    color: b.level === 'error' ? 'danger' : b.level === 'warning' ? 'warning' : 'default',
                  }))}
                />
              </section>
            </Card.Content>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <Card.Content>
              <DescriptionList
                columns={1}
                size="sm"
                items={[
                  { label: 'First seen', value: relative(issue.firstSeen) },
                  { label: 'Last seen', value: relative(issue.lastSeen) },
                  { label: 'Release', value: <span className="font-mono">{issue.release}</span> },
                  {
                    label: 'Assignee',
                    value: issue.assignee ? (
                      <span className="flex items-center gap-2">
                        <Avatar size="sm" className="size-6" aria-hidden>
                          <Avatar.Fallback className="text-[10px]">{issue.assignee.split(' ').map((w) => w[0]).join('')}</Avatar.Fallback>
                        </Avatar>
                        {issue.assignee}
                      </span>
                    ) : (
                      <Button size="sm" variant="ghost" onPress={() => toast('Assigned to you')}>
                        Assign to me
                      </Button>
                    ),
                  },
                ]}
              />
            </Card.Content>
          </Card>
          <Card>
            <Card.Header>
              <Card.Title>Tags</Card.Title>
              <Card.Description>Share of events per value</Card.Description>
            </Card.Header>
            <Card.Content className="flex flex-col gap-5">
              {issue.tags.map((t) => (
                <section key={t.key} aria-label={t.key} className="flex flex-col gap-2">
                  <span className="font-mono text-xs text-muted">{t.key}</span>
                  <CategoryBar aria-label={`Events by ${t.key}`} size="sm" legend="vertical" segments={t.values.map((v, i) => ({ id: v.value, label: v.value, value: v.count, slot: i }))} />
                </section>
              ))}
            </Card.Content>
          </Card>
          <Button variant="tertiary" onPress={() => navigate(`/observability/logs?q=${encodeURIComponent(issue.title.split(':')[0])}`)}>
            Open related logs
          </Button>
        </div>
      </div>
    </AppLayout>
  )
}

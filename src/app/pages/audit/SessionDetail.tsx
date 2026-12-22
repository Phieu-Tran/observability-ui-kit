import { useParams, useSearchParams } from 'react-router-dom'
import { Button, Card, Chip, Link, toast } from '@heroui/react'
import { ArrowDownToLine, ArrowRightFromSquare, CircleInfo } from '@gravity-ui/icons'
import { downloadText } from '../../../blocks/data-table/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { DescriptionList } from '../../../composites/description-list/component'
import { Result } from '../../../composites/result/component'
import { SessionReplay } from '../../../composites/session-replay/component'
import { StatusDot } from '../../../composites/status-dot/component'
import { currentSessionId, recordingViewed, SESSION_KIND, SESSION_POLICY, useAccess } from '../../data/access'
import { AppLayout } from '../../layout/AppLayout'
import { SessionState } from './bits'
import { duration, RESULT_DOT, stamp } from './util'
import { EndSessionButton } from './SessionTable'

/** One session: who, where and why, the recording when there is one, and everything the audit log has for it. */
export function SessionDetail() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const { sessions, audit } = useAccess()
  const s = sessions.find((x) => x.id === id)
  const back = { label: 'Audit & access', to: '/audit' }

  if (!s) {
    return (
      <AppLayout crumbs={[{ label: 'Admin' }, back, { label: 'Not found' }]}>
        <Result status="404" title="Session not found" description={`No session ${id}. It may be older than the 400 days we keep.`} actions={<Link href="/audit?tab=sessions&state=all&range=14d">All sessions</Link>} />
      </AppLayout>
    )
  }

  const web = s.kind === 'web'
  const kind = SESSION_KIND[s.kind].label
  const events = audit.filter((e) => e.sessionId === s.id).sort((a, b) => a.at.getTime() - b.at.getTime())
  const listHref = `/audit?tab=sessions${web ? '' : '&kind=infra'}`

  return (
    <AppLayout crumbs={[{ label: 'Admin' }, back, { label: 'Sessions', to: listHref }, { label: s.id }]}>
      <PageHeader
        pretitle={`${kind} session`}
        title={web ? s.user.name : `${s.user.name} on ${s.target!.name}`}
        description={`${stamp(s.startedAt)} · ${duration(s.startedAt, s.endedAt)}${s.endedAt ? '' : ' so far'}`}
        actions={
          !s.endedAt &&
          (s.id === currentSessionId ? (
            <span className="text-sm text-muted">This is the session you are using.</span>
          ) : (
            <EndSessionButton ids={[s.id]} sessions={sessions}>
              <ArrowRightFromSquare />
              End session
            </EndSessionButton>
          ))
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <SessionState s={s} />
          {!web && (
            <Chip size="sm" variant={s.source === 'recorded' ? 'soft' : 'secondary'} color={s.source === 'recorded' ? 'accent' : 'default'}>
              {s.source === 'recorded' ? 'Recorded' : 'From logs'}
            </Chip>
          )}
        </div>
      </PageHeader>

      <div className="flex flex-col gap-4">
        {s.recording ? (
          <SessionReplay
            key={s.id}
            title={`${kind} session of ${s.user.name} on ${s.target!.name}`}
            events={s.recording}
            commandsLabel={s.kind === 'database' ? 'Queries' : 'Commands'}
            defaultTime={Number(params.get('t')) || 0}
            onFirstPlay={() => recordingViewed(s)}
            actions={
              <Button
                size="sm"
                variant="ghost"
                isIconOnly
                aria-label="Download the transcript"
                onPress={() => {
                  downloadText(s.recording!.map((e) => (e.type === 'input' ? `${e.prompt ?? '>'} ${e.text}` : e.text)).join('\n'), `${s.id}.txt`, 'text/plain')
                  toast.success('Transcript downloaded')
                }}
              >
                <ArrowDownToLine />
              </Button>
            }
          />
        ) : (
          !web && (
            <Card>
              <Card.Content className="flex flex-row items-start gap-3">
                <CircleInfo className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
                <p className="text-sm">
                  {s.source === 'recorded'
                    ? 'This session is being recorded. You can replay it as soon as the first command arrives.'
                    : 'This session was put together from SSH and login records, so there is no screen to replay. Send access through a recording proxy to get one.'}
                </p>
              </Card.Content>
            </Card>
          )
        )}

        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Card>
            <Card.Header>
              <Card.Title>Details</Card.Title>
            </Card.Header>
            <Card.Content>
              <DescriptionList
                columns={2}
                size="sm"
                layout="vertical"
                items={[
                  { label: 'User', value: <Link href={`/users/${s.user.id}`}>{s.user.name}</Link> },
                  { label: 'Reference', value: <span className="font-mono text-xs">{s.id}</span> },
                  { label: 'From', value: `${s.place.city}, ${s.place.country}` },
                  { label: 'IP address', value: <span className="font-mono text-xs">{s.ip}</span> },
                  { label: web ? 'Device' : 'Client', value: s.device },
                  { label: 'Last active', value: stamp(s.lastActiveAt) },
                  ...(web && !s.endedAt
                    ? [
                        { label: 'Ends without activity', value: `${stamp(s.idleExpiresAt!)} (${SESSION_POLICY.idle})` },
                        { label: 'Ends at the latest', value: `${stamp(s.expiresAt!)} (${SESSION_POLICY.maximum})` },
                      ]
                    : []),
                  ...(s.endedAt ? [{ label: 'Ended', value: `${stamp(s.endedAt)}, ${s.endReason}` }] : []),
                  ...(s.target
                    ? [
                        { label: 'Target', value: s.target.hostId ? <Link href={`/observability/hosts/${s.target.hostId}?tab=access`}>{s.target.name}</Link> : s.target.name },
                        { label: 'Account', value: <span className="font-mono text-xs">{s.target.account}</span> },
                        { label: 'Reason', value: s.reason ?? 'None given' },
                        { label: 'Approved by', value: s.approvedBy ?? 'No approval needed' },
                      ]
                    : []),
                ]}
              />
            </Card.Content>
          </Card>
          <Card>
            <Card.Header>
              <Card.Title>In the audit log</Card.Title>
            </Card.Header>
            <Card.Content className="flex flex-col gap-3">
              {events.length === 0 ? (
                <p className="text-sm text-muted">Nothing was changed in this session.</p>
              ) : (
                <ol className="flex flex-col divide-y divide-separator">
                  {events.slice(-8).map((e) => (
                    <li key={e.id} className="flex items-start gap-3 py-2 text-sm">
                      <span className="shrink-0 font-mono text-xs leading-5 text-muted">{stamp(e.at)}</span>
                      <span className="min-w-0 flex-1">
                        {e.summary} <span className="font-medium">{e.object}</span>
                      </span>
                      {e.result !== 'success' && <StatusDot status={RESULT_DOT[e.result]} label={e.result} size="sm" pulse={false} />}
                    </li>
                  ))}
                </ol>
              )}
              <Link href={`/audit?q=session:${s.id}&range=14d`} className="self-start text-sm">
                {events.length > 8 ? `All ${events.length} events` : 'Open in the audit log'}
              </Link>
            </Card.Content>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}

import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Chip, toast } from '@heroui/react'
import { ArrowRightFromSquare, Cubes3, Database, Display, Play, Smartphone, Terminal } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../../blocks/data-table/component'
import { Popconfirm } from '../../../composites/popconfirm/component'
import { commandsIn, currentSessionId, endSessions, SESSION_KIND, type AccessSession } from '../../data/access'
import { relative } from '../../data/seed'
import { SessionState, Who } from './bits'
import { duration, stamp } from './util'

export function KindIcon({ s, className = 'size-4' }: { s: AccessSession; className?: string }) {
  const I = s.kind === 'ssh' ? Terminal : s.kind === 'kubernetes' ? Cubes3 : s.kind === 'database' ? Database : /iPhone|Android/.test(s.device) ? Smartphone : Display
  return <I className={`${className} shrink-0 text-muted`} aria-hidden />
}

/** Asks first and says what happens to whom; the session's row and the audit log update together. */
export function EndSessionButton({ ids, sessions, children, onDone, variant = 'danger-soft' }: { ids: string[]; sessions: AccessSession[]; children: ReactNode; onDone?: () => void; variant?: 'danger-soft' | 'tertiary' }) {
  const hit = sessions.filter((s) => ids.includes(s.id) && !s.endedAt && s.id !== currentSessionId)
  const people = [...new Set(hit.map((s) => s.user.name))]
  return (
    <Popconfirm
      tone="danger"
      title={hit.length === 1 ? 'End this session?' : `End ${hit.length} sessions?`}
      description={
        hit.length
          ? `${people.slice(0, 2).join(' and ')}${people.length > 2 ? ` and ${people.length - 2} more` : ''} will be disconnected now. ${hit.some((s) => s.kind !== 'web') ? 'A running command may stop halfway.' : 'Unsaved work in the browser is lost.'}`
          : 'None of these sessions can be ended.'
      }
      confirmLabel="End now"
      onConfirm={() => {
        const n = endSessions(ids)
        if (n) toast.success(`${n} session${n > 1 ? 's' : ''} ended and written to the audit log`)
        onDone?.()
      }}
    >
      <Button size="sm" variant={variant} isDisabled={!hit.length}>
        {children}
      </Button>
    </Popconfirm>
  )
}

/** Sessions as a table: the web columns or the infrastructure ones. Used on Audit & access, on a host and on a user. */
export function SessionTable({
  sessions,
  mode,
  'aria-label': ariaLabel,
  toolbar,
  selectable,
  pageSize = 12,
  page,
  onPageChange,
  hideUser,
}: {
  sessions: AccessSession[]
  mode: 'web' | 'infra'
  'aria-label': string
  toolbar?: ReactNode
  selectable?: boolean
  pageSize?: number
  page?: number
  onPageChange?: (p: number) => void
  hideUser?: boolean
}) {
  const navigate = useNavigate()
  const time: DataTableColumn<AccessSession>[] = [
    { id: 'started', header: 'Started', sortValue: (s) => s.startedAt.getTime(), csvValue: (s) => s.startedAt.toISOString(), cell: (s) => <time dateTime={s.startedAt.toISOString()} className="font-mono text-xs whitespace-nowrap tabular-nums">{stamp(s.startedAt)}</time> },
    { id: 'length', header: 'Length', align: 'end', sortValue: (s) => (s.endedAt?.getTime() ?? Infinity) - s.startedAt.getTime(), csvValue: (s) => duration(s.startedAt, s.endedAt), cell: (s) => <span className="text-sm whitespace-nowrap tabular-nums">{duration(s.startedAt, s.endedAt)}</span> },
  ]
  const user: DataTableColumn<AccessSession> = {
    id: 'user',
    header: 'User',
    isRowHeader: true,
    sortValue: (s) => s.user.name,
    cell: (s) => (
      <span className="flex items-center gap-2">
        <Who name={s.user.name} detail={s.user.email} initials={s.user.initials} />
        {s.id === currentSessionId && (
          <Chip size="sm" variant="soft" color="accent" className="shrink-0">
            You
          </Chip>
        )}
      </span>
    ),
  }
  const state: DataTableColumn<AccessSession> = { id: 'state', header: 'Status', sortValue: (s) => (s.endedAt ? (s.endReason ?? '') : ''), csvValue: (s) => (s.endedAt ? (s.endReason ?? 'ended') : 'active'), cell: (s) => <SessionState s={s} /> }
  const act: DataTableColumn<AccessSession> = {
    id: 'act',
    header: 'Actions',
    hideHeader: true,
    align: 'end',
    cell: (s) =>
      !s.endedAt ? (
        s.id === currentSessionId ? null : (
          <EndSessionButton ids={[s.id]} sessions={sessions} variant="tertiary">
            End<span className="sr-only"> the session of {s.user.name}</span>
          </EndSessionButton>
        )
      ) : s.recording ? (
        <Button size="sm" variant="tertiary" onPress={() => navigate(`/audit/sessions/${s.id}`)}>
          <Play />
          Replay<span className="sr-only"> the session of {s.user.name}</span>
        </Button>
      ) : null,
  }

  const web: DataTableColumn<AccessSession>[] = [
    user,
    { id: 'device', header: 'Device', sortValue: (s) => s.device, cell: (s) => <span className="flex items-center gap-2 text-sm"><KindIcon s={s} />{s.device}</span> },
    { id: 'from', header: 'From', sortValue: (s) => s.place.city, csvValue: (s) => `${s.ip} ${s.place.city}`, cell: (s) => <span className="flex flex-col"><span className="text-sm">{s.place.city}</span><span className="font-mono text-xs text-muted">{s.ip}</span></span> },
    state,
    { id: 'last', header: 'Last active', sortValue: (s) => s.lastActiveAt.getTime(), csvValue: (s) => s.lastActiveAt.toISOString(), cell: (s) => <span className="text-sm whitespace-nowrap text-muted">{relative(s.lastActiveAt)}</span> },
    ...time,
    act,
  ]
  const infra: DataTableColumn<AccessSession>[] = [
    user,
    { id: 'target', header: 'Target', sortValue: (s) => s.target?.name ?? '', cell: (s) => <span className="flex items-center gap-2"><KindIcon s={s} /><span className="flex min-w-0 flex-col"><span className="font-mono text-[13px]">{s.target?.name}</span><span className="text-xs text-muted">{SESSION_KIND[s.kind].label} as {s.target?.account}</span></span></span> },
    state,
    { id: 'commands', header: 'Commands', align: 'end', sortValue: (s) => (s.recording ? commandsIn(s).length : -1), csvValue: (s) => (s.recording ? commandsIn(s).length : ''), cell: (s) => (s.recording ? <span className="tabular-nums">{commandsIn(s).length}</span> : <span className="text-muted">–</span>) },
    { id: 'source', header: 'Source', sortValue: (s) => s.source ?? '', cell: (s) => <Chip size="sm" variant={s.source === 'recorded' ? 'soft' : 'secondary'} color={s.source === 'recorded' ? 'accent' : 'default'}>{s.source === 'recorded' ? 'Recorded' : 'From logs'}</Chip> },
    ...time,
    act,
  ]
  const cols = (mode === 'web' ? web : infra).filter((c) => !hideUser || c.id !== 'user')

  return (
    <DataTable
      aria-label={ariaLabel}
      columns={cols}
      rows={sessions}
      getRowId={(s) => s.id}
      getRowLabel={(s) => `${s.user.name}, ${s.target?.name ?? s.device}`}
      defaultSort={{ column: 'started', direction: 'descending' }}
      selectable={selectable}
      bulkBar="floating"
      bulkActions={(ids, clear) => (
        <EndSessionButton ids={ids} sessions={sessions} onDone={clear}>
          <ArrowRightFromSquare />
          End sessions
        </EndSessionButton>
      )}
      pageSize={pageSize}
      page={page}
      onPageChange={onPageChange}
      minWidth={hideUser ? 760 : 1040}
      exportCsv={selectable ? { filename: `${mode}-sessions.csv` } : undefined}
      onRowAction={(s) => navigate(`/audit/sessions/${s.id}`)}
      toolbar={toolbar}
      emptyState={<p className="p-8 text-center text-sm text-muted">No sessions match. Try a longer time range or fewer filters.</p>}
    />
  )
}

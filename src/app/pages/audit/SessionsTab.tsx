import { useMemo, useState } from 'react'
import { FilterBar } from '../../../blocks/filter-bar/component'
import { KpiGroup } from '../../../composites/kpi-group/component'
import { bucketsOf, isInfra, SESSION_KIND, SESSION_POLICY, useAccess, type AccessSession } from '../../data/access'
import { NOW } from '../../data/seed'
import type { TimeRange } from '../../data/telemetry'
import { useUrl } from './util'
import { SessionTable } from './SessionTable'

/** Who is inside now and who was: web sign-ins and access to servers, clusters and databases, with End and Replay. */
export function SessionsTab({ range }: { range: TimeRange }) {
  const { sessions } = useAccess()
  const { params, set } = useUrl()
  const [page, setPage] = useState(1)
  const mode = params.get('kind') === 'infra' ? 'infra' : 'web'
  const state = params.get('state') ?? 'active'
  const query = params.get('q') ?? ''
  const type = params.get('type') ?? ''
  const source = params.get('source') ?? ''
  const filter = (patch: Record<string, string | null>) => {
    set(patch)
    setPage(1)
  }

  const text = query.trim().toLowerCase()
  // Active sessions always count, however long ago they started; ended ones follow the time range.
  const inRange = useMemo(() => {
    const b = bucketsOf(range)
    return sessions.filter((s) => !s.endedAt || b.indexOf(s.endedAt) >= 0)
  }, [sessions, range])
  const ofMode = inRange.filter((s) => isInfra(s) === (mode === 'infra'))
  const hit = (s: AccessSession) => (!text || `${s.user.name} ${s.user.email} ${s.ip} ${s.place.city} ${s.device} ${s.target?.name ?? ''} ${s.target?.account ?? ''} ${s.reason ?? ''}`.toLowerCase().includes(text)) && (mode === 'web' || ((!type || s.kind === type) && (!source || s.source === source)))
  const found = ofMode.filter(hit)
  const rows = found.filter((s) => (state === 'active' ? !s.endedAt : state === 'ended' ? Boolean(s.endedAt) : true))
  const live = sessions.filter((s) => !s.endedAt)

  return (
    <>
      <KpiGroup
        aria-label="Sessions summary"
        items={[
          { id: 'web', label: 'Signed in now', value: live.filter((s) => !isInfra(s)).length, caption: 'web sessions' },
          { id: 'infra', label: 'On servers and databases now', value: live.filter(isInfra).length, caption: 'SSH, Kubernetes, SQL' },
          { id: 'people', label: 'People inside', value: new Set(live.map((s) => s.user.id)).size },
          { id: 'long', label: 'Open longer than 6 h', value: live.filter((s) => NOW.getTime() - s.startedAt.getTime() > 6 * 36e5).length, caption: `web sessions end after ${SESSION_POLICY.maximum}` },
        ]}
      />
      <SessionTable
        aria-label={mode === 'web' ? 'Web sessions' : 'Infrastructure sessions'}
        // The two kinds have different columns and selections: start clean when switching.
        key={mode}
        mode={mode}
        sessions={rows}
        selectable
        page={page}
        onPageChange={setPage}
        toolbar={
          <FilterBar
            segments={[
              { id: 'kind', 'aria-label': 'Kind of session', value: mode, onChange: (v) => filter({ kind: v === 'web' ? null : v, type: null, source: null }), options: [{ id: 'web', label: 'Web' }, { id: 'infra', label: 'Infrastructure' }] },
              { id: 'state', 'aria-label': 'State', value: state, onChange: (v) => filter({ state: v === 'active' ? null : v }), options: [{ id: 'active', label: 'Active', count: found.filter((s) => !s.endedAt).length }, { id: 'ended', label: 'Ended', count: found.filter((s) => s.endedAt).length }, { id: 'all', label: 'All', count: found.length }] },
            ]}
            search={{ 'aria-label': 'Search sessions', value: query, onChange: (v) => filter({ q: v }), placeholder: mode === 'web' ? 'Person, IP, place or device' : 'Person, host, account or ticket' }}
            filters={
              mode === 'infra'
                ? [
                    { id: 'type', label: 'Type', value: type, onChange: (v) => filter({ type: v }), options: (['ssh', 'kubernetes', 'database'] as const).map((k) => ({ id: k, label: SESSION_KIND[k].label })) },
                    { id: 'source', label: 'Source', value: source, onChange: (v) => filter({ source: v }), options: [{ id: 'recorded', label: 'Recorded' }, { id: 'logs', label: 'From logs' }] },
                  ]
                : undefined
            }
            isFiltered={Boolean(query || type || source || state !== 'active')}
            onClear={() => filter({ q: null, type: null, source: null, state: null })}
          />
        }
      />
    </>
  )
}

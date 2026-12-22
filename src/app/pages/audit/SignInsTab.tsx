import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Chip } from '@heroui/react'
import { ArrowRightToSquare, ClockArrowRotateLeft, ListCheck, TriangleExclamationFill } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../../blocks/data-table/component'
import { EntityDrawer } from '../../../blocks/entity-drawer/component'
import { FilterBar } from '../../../blocks/filter-bar/component'
import { DescriptionList } from '../../../composites/description-list/component'
import { GeoMap, type GeoMarker } from '../../../composites/geo-map/component'
import { KpiGroup } from '../../../composites/kpi-group/component'
import { StatusDot } from '../../../composites/status-dot/component'
import { countBy, TopList } from '../../../composites/top-list/component'
import { Widget } from '../../../composites/widget/component'
import { bucketsOf, signIns, type SignIn, type SignInResult } from '../../data/access'
import type { TimeRange } from '../../data/telemetry'
import { FilterChip, Who } from './bits'
import { RESULT_DOT, stamp, useUrl } from './util'

const RESULT: Record<SignInResult, string> = { success: 'Signed in', failed: 'Failed', blocked: 'Blocked' }

/** Who signed in or tried to, how, from where, and why an attempt failed. */
export function SignInsTab({ range }: { range: TimeRange }) {
  const { params, set } = useUrl()
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const query = params.get('q') ?? ''
  const show = params.get('show') ?? 'all'
  const method = params.get('method') ?? ''
  const city = params.get('city')
  const why = params.get('why')
  const filter = (patch: Record<string, string | null>) => {
    set(patch)
    setPage(1)
  }

  const inRange = useMemo(() => {
    const b = bucketsOf(range)
    return signIns.filter((x) => b.indexOf(x.at) >= 0)
  }, [range])
  const text = query.trim().toLowerCase()
  // Everything but the result and the map, so their counts say what a press would show.
  const base = inRange.filter((x) => (!method || x.method === method) && (!text || `${x.user.name} ${x.user.email} ${x.ip} ${x.device} ${x.place.city} ${x.place.country}`.toLowerCase().includes(text)))
  const ofResult = (x: SignIn, id: string) => id === 'all' || (id === 'risk' ? x.risks.length > 0 : x.result === id)
  const beforeMap = base.filter((x) => ofResult(x, show) && (!why || x.reason === why))
  const rows = beforeMap.filter((x) => !city || x.place.city === city)
  const count = (id: string) => base.filter((x) => ofResult(x, id)).length

  const markers: GeoMarker[] = countBy(beforeMap, (x) => x.place.city).map(({ id, value }) => {
    const here = beforeMap.filter((x) => x.place.city === id)
    const stopped = here.filter((x) => x.result !== 'success').length
    const only = stopped === here.length
    const p = here[0].place
    return { id, label: p.city, lat: p.lat, lon: p.lon, tone: only && here.some((x) => x.risks.length) ? 'danger' : 'accent', size: value > 12 ? 'lg' : value > 4 ? 'md' : 'sm', status: `${value - stopped} signed in, ${stopped} failed or blocked` }
  })

  const open = signIns.find((x) => x.id === params.get('signin'))
  const nearby = open ? signIns.filter((x) => x.id !== open.id && (x.ip === open.ip || x.user.id === open.user.id) && Math.abs(x.at.getTime() - open.at.getTime()) < 864e5).slice(0, 6) : []

  const columns: DataTableColumn<SignIn>[] = [
    { id: 'at', header: 'Time', width: 150, sortValue: (x) => x.at.getTime(), csvValue: (x) => x.at.toISOString(), cell: (x) => <time dateTime={x.at.toISOString()} className="font-mono text-xs whitespace-nowrap tabular-nums">{stamp(x.at)}</time> },
    { id: 'user', header: 'User', isRowHeader: true, sortValue: (x) => x.user.name, cell: (x) => <Who name={x.user.name} detail={x.user.email} initials={x.user.initials} /> },
    {
      id: 'result',
      header: 'Result',
      sortValue: (x) => x.result,
      cell: (x) => (
        <span className="flex flex-col gap-0.5">
          <StatusDot status={RESULT_DOT[x.result]} label={RESULT[x.result]} size="sm" pulse={false} />
          {x.reason && <span className="text-xs text-muted">{x.reason}</span>}
        </span>
      ),
    },
    {
      id: 'method',
      header: 'Method',
      sortValue: (x) => x.method,
      cell: (x) => (
        <span className="flex flex-col">
          <span className="text-sm">{x.method}</span>
          <span className="text-xs text-muted">{x.secondStep ?? 'No second step'}</span>
        </span>
      ),
    },
    {
      id: 'from',
      header: 'From',
      sortValue: (x) => x.place.city,
      csvValue: (x) => `${x.ip} ${x.place.city}, ${x.place.country}`,
      cell: (x) => (
        <span className="flex flex-col">
          <span className="text-sm whitespace-nowrap">{x.place.city}</span>
          <span className="font-mono text-xs text-muted">{x.ip}</span>
        </span>
      ),
    },
    { id: 'device', header: 'Device', sortValue: (x) => x.device, cell: (x) => <span className="text-sm whitespace-nowrap">{x.device}</span> },
    {
      id: 'risk',
      header: 'Risk',
      sortValue: (x) => x.risks.length,
      csvValue: (x) => x.risks.join('; '),
      cell: (x) =>
        x.risks.length ? (
          <Chip size="sm" variant="soft" color="warning" className="whitespace-nowrap">
            {x.risks.length} {x.risks.length === 1 ? 'sign' : 'signs'}
          </Chip>
        ) : (
          <span className="text-xs text-muted">None</span>
        ),
    },
  ]

  return (
    <>
      <KpiGroup
        aria-label="Sign-in summary"
        items={[
          { id: 'ok', label: 'Signed in', value: inRange.filter((x) => x.result === 'success').length },
          { id: 'failed', label: 'Failed', value: inRange.filter((x) => x.result === 'failed').length, of: inRange.length },
          { id: 'blocked', label: 'Blocked', value: inRange.filter((x) => x.result === 'blocked').length, tone: inRange.some((x) => x.result === 'blocked') ? 'warning' : 'default', caption: 'by lockout or policy' },
          { id: 'mfa', label: 'With a second step or passkey', value: inRange.length ? inRange.filter((x) => x.result === 'success' && x.secondStep).length / Math.max(1, inRange.filter((x) => x.result === 'success').length) : null, format: { style: 'percent' }, caption: 'of successful sign-ins' },
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Widget
          className="lg:col-span-2"
          title="Where people sign in from"
          description="Pick a place to filter the list."
          legend={[
            { label: 'Usual', color: 'var(--accent)' },
            { label: 'Only failed, with risk signs', color: 'var(--danger)' },
          ]}
          flush
        >
          <GeoMap aria-label="Sign-ins by place" markers={markers} selectedId={city} onMarkerPress={(m) => filter({ city: m.id === city ? null : m.id })} showLabels="selected" className="p-2" />
        </Widget>
        <Widget title="Why sign-ins fail" description="Press a reason to filter the list.">
          <TopList aria-label="Reasons" items={countBy(base, (x) => x.reason)} selectedId={why} onSelect={(id) => filter({ why: id === why ? null : id })} emptyText="No failed sign-ins in this range." />
        </Widget>
      </div>
      <DataTable
        aria-label="Sign-ins"
        columns={columns}
        rows={rows}
        getRowId={(x) => x.id}
        getRowLabel={(x) => `${x.user.name}, ${RESULT[x.result]}`}
        defaultSort={{ column: 'at', direction: 'descending' }}
        pageSize={12}
        page={page}
        onPageChange={setPage}
        minWidth={1080}
        exportCsv={{ filename: 'sign-ins.csv' }}
        onRowAction={(x) => set({ signin: x.id })}
        emptyState={<p className="p-8 text-center text-sm text-muted">No sign-ins match. Try a longer time range or fewer filters.</p>}
        toolbar={
          <div className="flex w-full min-w-0 flex-col gap-2">
            <FilterBar
              segments={{ 'aria-label': 'Result', value: show, onChange: (v) => filter({ show: v === 'all' ? null : v }), options: [{ id: 'all', label: 'All', count: count('all') }, { id: 'success', label: 'Signed in', count: count('success') }, { id: 'failed', label: 'Failed', count: count('failed') }, { id: 'blocked', label: 'Blocked', count: count('blocked') }, { id: 'risk', label: 'Risky', count: count('risk') }] }}
              search={{ 'aria-label': 'Search sign-ins', value: query, onChange: (v) => filter({ q: v }), placeholder: 'Person, IP, place or device' }}
              filters={[{ id: 'method', label: 'Method', value: method, onChange: (v) => filter({ method: v }), options: ['Password', 'SSO', 'Passkey'].map((m) => ({ id: m, label: m })) }]}
              isFiltered={Boolean(query || method || city || why || show !== 'all')}
              onClear={() => filter({ q: null, method: null, city: null, why: null, show: null })}
            />
            {(city || why) && (
              <div className="flex flex-wrap gap-2">
                {city && <FilterChip label={`Place: ${city}`} onClear={() => filter({ city: null })}>From {city}</FilterChip>}
                {why && <FilterChip label={`Reason: ${why}`} onClear={() => filter({ why: null })}>{why}</FilterChip>}
              </div>
            )}
          </div>
        }
      />

      <EntityDrawer
        isOpen={Boolean(open)}
        onOpenChange={(o) => !o && set({ signin: null })}
        kind="Sign-in"
        icon={<ArrowRightToSquare />}
        title={open?.user.name ?? ''}
        subtitle={open && `${stamp(open.at)} from ${open.place.city}, ${open.place.country}`}
        status={open && <StatusDot status={RESULT_DOT[open.result]} label={RESULT[open.result]} size="sm" pulse={false} />}
        actions={
          open && (
            <>
              {open.sessionId && (
                <Button size="sm" variant="secondary" onPress={() => navigate(`/audit/sessions/${open.sessionId}`)}>
                  <ClockArrowRotateLeft />
                  Open the session
                </Button>
              )}
              <Button size="sm" variant="secondary" onPress={() => navigate(`/audit?q=${encodeURIComponent(`ip:${open.ip}`)}&range=${range}`)}>
                <ListCheck />
                Actions from this IP
              </Button>
            </>
          )
        }
      >
        {open && (
          <div className="flex flex-col gap-6">
            {open.risks.length > 0 && (
              <ul className="flex flex-col gap-1.5 rounded-xl bg-warning-soft p-3 text-sm text-warning-soft-foreground" aria-label="Risk signs">
                {open.risks.map((x) => (
                  <li key={x} className="flex items-start gap-2">
                    <TriangleExclamationFill className="mt-0.5 size-4 shrink-0" aria-hidden />
                    {x}
                  </li>
                ))}
              </ul>
            )}
            <DescriptionList
              columns={2}
              size="sm"
              layout="vertical"
              items={[
                { label: 'Result', value: open.reason ? `${RESULT[open.result]}: ${open.reason}` : RESULT[open.result], span: 2 },
                { label: 'Method', value: open.method },
                { label: 'Second step', value: open.secondStep ?? 'Not reached' },
                { label: 'IP address', value: <span className="font-mono text-xs">{open.ip}</span> },
                { label: 'Device', value: open.device },
                { label: 'Email', value: <span className="break-all">{open.user.email}</span> },
                { label: 'Usual location', value: open.user.location },
              ]}
            />
            {nearby.length > 0 && (
              <section aria-labelledby="near" className="flex flex-col gap-2">
                <h3 id="near" className="text-sm font-medium">
                  Same person or IP within a day
                </h3>
                <ul className="flex flex-col divide-y divide-separator rounded-xl border border-separator">
                  {nearby.map((x) => (
                    <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
                      <span className="font-mono text-xs text-muted">{stamp(x.at)}</span>
                      <span className="min-w-0 flex-1 truncate">{x.place.city}</span>
                      <StatusDot status={RESULT_DOT[x.result]} label={RESULT[x.result]} size="sm" pulse={false} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </EntityDrawer>
    </>
  )
}

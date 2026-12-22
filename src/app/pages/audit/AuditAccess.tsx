import { Tabs } from '@heroui/react'
import { PageHeader } from '../../../blocks/page-header/component'
import { TimeRangePicker } from '../../blocks/TimeRangePicker'
import { TIME_RANGES, type TimeRange } from '../../data/telemetry'
import { AppLayout } from '../../layout/AppLayout'
import { AuditTab } from './AuditTab'
import { useUrl } from './util'
import { SessionsTab } from './SessionsTab'
import { SignInsTab } from './SignInsTab'

const TABS = [
  { id: 'log', label: 'Audit log', C: AuditTab },
  { id: 'signins', label: 'Sign-ins', C: SignInsTab },
  { id: 'sessions', label: 'Sessions', C: SessionsTab },
]

/**
 * Three questions on one page: what was changed (Audit log), who got in and who did not (Sign-ins), and who is inside
 * (Sessions). A session id ties them together, so any odd event leads to the session behind it and back.
 */
export function AuditAccess() {
  const { params, set } = useUrl()
  const tab = TABS.find((t) => t.id === params.get('tab'))?.id ?? 'log'
  const wanted = params.get('range') as TimeRange
  const range = TIME_RANGES.includes(wanted) ? wanted : '24h'
  // Each tab has its own filters: moving to another one keeps only the time range.
  const go = (id: string) => set({ ...Object.fromEntries([...params.keys()].filter((k) => k !== 'range').map((k) => [k, null])), tab: id === 'log' ? null : id })

  return (
    <AppLayout crumbs={[{ label: 'Admin' }, { label: 'Audit & access' }]}>
      <PageHeader pretitle="Admin" title="Audit & access" description="Who changed what, who signed in, and who is inside right now." actions={<TimeRangePicker value={range} onChange={(r) => set({ range: r, at: null })} />} />
      <Tabs selectedKey={tab} onSelectionChange={(k) => String(k) !== tab && go(String(k))}>
        <Tabs.ListContainer>
          <Tabs.List aria-label="Audit and access views">
            {TABS.map((t) => (
              <Tabs.Tab key={t.id} id={t.id}>
                {t.label}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        {TABS.map((t) => (
          <Tabs.Panel key={t.id} id={t.id} className="flex flex-col gap-4 px-0 pt-4">
            <t.C range={range} />
          </Tabs.Panel>
        ))}
      </Tabs>
    </AppLayout>
  )
}

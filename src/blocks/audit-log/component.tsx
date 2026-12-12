'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { Avatar, Button, Chip, Disclosure, ListBox, SearchField, Select } from '@heroui/react'
import { ArrowDownToLine } from '@gravity-ui/icons'
import { downloadText, toCsv } from '../data-table/component'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface AuditActor {
  name: string
  /** Email or "API key ci-pipeline". */
  detail?: string
  initials?: string
  avatarUrl?: string
}

export interface AuditChange {
  field: string
  from?: ReactNode
  to?: ReactNode
}

export interface AuditEntry {
  id: string
  at: Date
  actor: AuditActor
  /** Machine name of the action ("member.role_changed"); the part before the dot is its category. */
  action: string
  /** What people read: "changed the role of", "deleted". */
  summary: ReactNode
  /** The object acted on ("Duc Nguyen", "Production API key"). */
  target?: ReactNode
  /** How bad it is: highlights security-relevant entries. */
  severity?: 'info' | 'warning' | 'danger'
  ip?: string
  location?: string
  changes?: AuditChange[]
}

export interface AuditLogProps extends DomProps {
  entries: AuditEntry[]
  /** Group by day (default true). */
  groupByDay?: boolean
  /** A search box and an action filter above the list. */
  filters?: boolean
  /** An Export CSV button. */
  exportable?: boolean
  /** Rendered under the list: a Load more button or an InfiniteScroll sentinel. */
  footer?: ReactNode
  className?: string
}

/** Who did what, when and from where: a filterable, day-grouped log of actions with the changed fields (GitHub audit log, Vercel / Stripe security log). */
export function AuditLog({ entries, groupByDay = true, filters = true, exportable, footer, className, ...rest }: AuditLogProps) {
  const { t, date, time } = useKitI18n()
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('all')
  const categories = useMemo(() => [...new Set(entries.map((e) => e.action.split('.')[0]))].sort(), [entries])
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    const text = (n: ReactNode) => (typeof n === 'string' || typeof n === 'number' ? String(n) : '')
    return entries.filter(
      (e) =>
        (category === 'all' || e.action.startsWith(`${category}.`) || e.action === category) &&
        (!s || [e.actor.name, e.actor.detail, e.action, text(e.summary), text(e.target), e.ip].some((v) => v?.toLowerCase().includes(s))),
    )
  }, [entries, q, category])

  const days = useMemo(() => {
    const out: { key: string; label: string; items: AuditEntry[] }[] = []
    for (const e of shown) {
      const key = groupByDay ? e.at.toDateString() : 'all'
      let g = out.find((x) => x.key === key)
      if (!g) out.push((g = { key, label: date(e.at, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), items: [] }))
      g.items.push(e)
    }
    return out
  }, [shown, groupByDay, date])

  const exportCsv = () =>
    downloadText(
      toCsv(shown, [
        { header: 'time', value: (e) => e.at.toISOString() },
        { header: 'actor', value: (e) => e.actor.name },
        { header: 'actor_detail', value: (e) => e.actor.detail },
        { header: 'action', value: (e) => e.action },
        { header: 'target', value: (e) => (typeof e.target === 'string' ? e.target : '') },
        { header: 'ip', value: (e) => e.ip },
        { header: 'location', value: (e) => e.location },
      ]),
      'audit-log.csv',
    )

  return (
    <div {...rest} className={`flex w-full flex-col gap-4 ${className ?? ''}`}>
      {(filters || exportable) && (
        <div className="flex flex-wrap items-center gap-2">
          {filters && (
            <>
              <SearchField aria-label={t('audit.search')} value={q} onChange={setQ} className="min-w-48 flex-1">
                <SearchField.Group>
                  <SearchField.SearchIcon />
                  <SearchField.Input placeholder={t('audit.search')} />
                  <SearchField.ClearButton />
                </SearchField.Group>
              </SearchField>
              <Select aria-label={t('audit.category')} selectedKey={category} onSelectionChange={(k) => setCategory(String(k))} className="w-44">
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    <ListBox.Item id="all" textValue={t('audit.allActions')}>
                      {t('audit.allActions')}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                    {categories.map((c) => (
                      <ListBox.Item key={c} id={c} textValue={c}>
                        {c}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
              </Select>
            </>
          )}
          {exportable && (
            <Button size="sm" variant="secondary" onPress={exportCsv} isDisabled={!shown.length} className="ms-auto">
              <ArrowDownToLine />
              {t('table.exportCsv')}
            </Button>
          )}
        </div>
      )}
      {shown.length === 0 && <p className="rounded-2xl border border-dashed border-separator p-6 text-center text-sm text-muted">{t('audit.empty')}</p>}
      {days.map((d) => (
        <section key={d.key} aria-label={groupByDay ? d.label : undefined} className="flex flex-col gap-2">
          {groupByDay && <h3 className="text-xs font-medium text-muted">{d.label}</h3>}
          <ol className="flex flex-col divide-y divide-separator rounded-2xl border border-separator">
            {d.items.map((e) => {
              const row = (
                <div className="flex w-full items-start gap-3 text-start">
                  <Avatar size="sm" className="mt-0.5 shrink-0">
                    {e.actor.avatarUrl && <Avatar.Image src={e.actor.avatarUrl} alt="" />}
                    <Avatar.Fallback>{e.actor.initials ?? e.actor.name.slice(0, 2).toUpperCase()}</Avatar.Fallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="text-sm">
                      <span className="font-medium">{e.actor.name}</span> {e.summary} {e.target && <span className="font-medium">{e.target}</span>}
                    </p>
                    <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
                      <time dateTime={e.at.toISOString()}>{time(e.at)}</time>
                      {e.actor.detail && <span>{e.actor.detail}</span>}
                      {e.ip && <span className="font-mono">{e.ip}</span>}
                      {e.location && <span>{e.location}</span>}
                    </p>
                  </div>
                  <Chip size="sm" variant="soft" color={e.severity === 'danger' ? 'danger' : e.severity === 'warning' ? 'warning' : 'default'} className="hidden shrink-0 font-mono sm:flex">
                    {e.action}
                  </Chip>
                </div>
              )
              return (
                <li key={e.id}>
                  {e.changes?.length ? (
                    <Disclosure>
                      <Disclosure.Heading>
                        <Button slot="trigger" variant="ghost" className="h-auto w-full items-start justify-start rounded-none px-4 py-3 font-normal">
                          {row}
                          <Disclosure.Indicator className="mt-1.5" />
                        </Button>
                      </Disclosure.Heading>
                      <Disclosure.Content>
                        <Disclosure.Body className="px-4 pb-3 ps-14">
                          <table className="w-full text-xs">
                            <caption className="sr-only">{t('audit.changes')}</caption>
                            <thead className="text-muted">
                              <tr>
                                <th className="py-1 pe-3 text-start font-medium">{t('audit.field')}</th>
                                <th className="py-1 pe-3 text-start font-medium">{t('audit.before')}</th>
                                <th className="py-1 text-start font-medium">{t('audit.after')}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {e.changes.map((c) => (
                                <tr key={c.field} className="border-t border-separator">
                                  <td className="py-1.5 pe-3 font-mono">{c.field}</td>
                                  <td className="py-1.5 pe-3 text-danger">{c.from ?? '—'}</td>
                                  <td className="py-1.5 text-success">{c.to ?? '—'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </Disclosure.Body>
                      </Disclosure.Content>
                    </Disclosure>
                  ) : (
                    <div className="px-4 py-3">{row}</div>
                  )}
                </li>
              )
            })}
          </ol>
        </section>
      ))}
      {footer}
    </div>
  )
}

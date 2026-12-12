'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { Avatar, Button, Tabs } from '@heroui/react'
import { Bell, CheckDouble, Gear } from '@gravity-ui/icons'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface CenterNotification {
  id: string
  title: ReactNode
  body?: ReactNode
  at: Date
  unread?: boolean
  /** Which tab it also belongs to ("mentions", "assigned"). */
  kind?: string
  actor?: { name: string; initials?: string; avatarUrl?: string }
  /** An icon when there is no actor (a deploy, an alert). */
  icon?: ReactNode
  /** Buttons under the text (Approve, Reply). */
  actions?: ReactNode
}

export interface NotificationCenterProps extends DomProps {
  items: NotificationCenterItem[]
  /** Extra tabs after All and Unread, by `kind` ("Mentions"). */
  tabs?: { id: string; label: string }[]
  /** Open a notification (mark it read and go to it). */
  onOpen: (item: NotificationCenterItem) => void
  onMarkRead?: (ids: string[]) => void
  onMarkAllRead?: () => void
  /** A gear button to the notification settings. */
  onSettings?: () => void
  title?: string
  /** Under the list: Load more or an InfiniteScroll. */
  footer?: ReactNode
  /** Height of the scrolling list. */
  maxHeight?: number
  className?: string
}

export type NotificationCenterItem = CenterNotification

/** A full notification inbox: All / Unread / your own tabs, items grouped by day with who did it, unread marks, per-item and all-read actions (Linear, GitHub, Slack activity panels). Put it in a Popover from a bell or in a side sheet. */
export function NotificationCenter({ items, tabs = [], onOpen, onMarkRead, onMarkAllRead, onSettings, title, footer, maxHeight = 480, className, ...rest }: NotificationCenterProps) {
  const { t, date, ago } = useKitI18n()
  const [tab, setTab] = useState('all')
  const unread = items.filter((n) => n.unread).length
  const list = tab === 'all' ? items : tab === 'unread' ? items.filter((n) => n.unread) : items.filter((n) => n.kind === tab)
  const groups = useMemo(() => {
    const today = new Date()
    const y = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
    const label = (d: Date) => (d.toDateString() === today.toDateString() ? t('center.today') : d.toDateString() === y.toDateString() ? t('center.yesterday') : date(d, { weekday: 'long', day: 'numeric', month: 'long' }))
    const out: { label: string; items: NotificationCenterItem[] }[] = []
    for (const n of [...list].sort((a, b) => b.at.getTime() - a.at.getTime())) {
      const l = label(n.at)
      const g = out.find((x) => x.label === l)
      if (g) g.items.push(n)
      else out.push({ label: l, items: [n] })
    }
    return out
  }, [list, t, date])

  const allTabs: { id: string; label: string; count?: number }[] = [{ id: 'all', label: t('center.all') }, { id: 'unread', label: t('center.unread'), count: unread || undefined }, ...tabs]

  return (
    <section {...rest} aria-label={title ?? t('nav.notifications')} className={`flex w-full flex-col ${className ?? ''}`}>
      <header className="flex items-center gap-2 px-4 pt-3 pb-2">
        <h2 className="flex-1 text-sm font-semibold">{title ?? t('nav.notifications')}</h2>
        {onMarkAllRead && (
          <Button size="sm" variant="ghost" onPress={onMarkAllRead} isDisabled={!unread}>
            <CheckDouble />
            {t('nav.markAllRead')}
          </Button>
        )}
        {onSettings && (
          <Button size="sm" variant="ghost" isIconOnly aria-label={t('center.settings')} onPress={onSettings}>
            <Gear />
          </Button>
        )}
      </header>
      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <Tabs.ListContainer className="px-4">
          <Tabs.List aria-label={t('center.filter')}>
            {allTabs.map((x) => (
              <Tabs.Tab key={x.id} id={x.id} className="whitespace-nowrap">
                {x.label}
                {x.count !== undefined && <span className="ms-1.5 rounded-full bg-accent-soft px-1.5 text-xs text-accent-soft-foreground tabular-nums">{x.count}</span>}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        {/* One panel per tab (each tab's aria-controls points at one); only the chosen one is rendered. */}
        {allTabs.map((x) => (
          <Tabs.Panel key={x.id} id={x.id} className="p-0">
          <div className="overflow-y-auto" style={{ maxHeight }}>
            {groups.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-10 text-center text-sm text-muted">
                <Bell className="size-6" aria-hidden />
                {tab === 'unread' ? t('nav.caughtUp') : t('center.empty')}
              </div>
            ) : (
              groups.map((g) => (
                <div key={g.label} role="group" aria-label={g.label}>
                  <h3 className="sticky top-0 z-[1] bg-surface px-4 pt-3 pb-1 text-xs font-medium text-muted">{g.label}</h3>
                  <ul>
                    {g.items.map((n) => (
                      <li key={n.id} className={`group/item relative flex gap-3 px-4 py-3 hover:bg-default/50 ${n.unread ? 'bg-accent-soft/30' : ''}`}>
                        <span className="relative shrink-0">
                          {n.actor ? (
                            <Avatar size="sm">
                              {n.actor.avatarUrl && <Avatar.Image src={n.actor.avatarUrl} alt="" />}
                              <Avatar.Fallback>{n.actor.initials ?? n.actor.name.slice(0, 2).toUpperCase()}</Avatar.Fallback>
                            </Avatar>
                          ) : (
                            <span className="flex size-8 items-center justify-center rounded-full bg-default text-muted [&>svg]:size-4" aria-hidden>
                              {n.icon ?? <Bell />}
                            </span>
                          )}
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <button type="button" onClick={() => onOpen(n)} className="text-start text-sm outline-none after:absolute after:inset-0 focus-visible:underline">
                            <span className={n.unread ? 'font-semibold' : undefined}>{n.title}</span>
                            {n.unread && <span className="sr-only"> {t('nav.unread')}</span>}
                          </button>
                          {n.body && <p className="line-clamp-2 text-xs text-muted">{n.body}</p>}
                          <time className="text-xs text-muted" dateTime={n.at.toISOString()}>
                            {ago(n.at)}
                          </time>
                          {n.actions && <div className="relative z-[1] mt-1 flex flex-wrap gap-2">{n.actions}</div>}
                        </div>
                        {n.unread && onMarkRead ? (
                          <button
                            type="button"
                            className="relative z-[1] mt-1.5 flex size-5 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-focus"
                            aria-label={t('center.markRead')}
                            title={t('center.markRead')}
                            onClick={() => onMarkRead([n.id])}
                          >
                            <span className="size-2 rounded-full bg-accent" />
                          </button>
                        ) : (
                          n.unread && <span className="mt-2.5 size-2 shrink-0 rounded-full bg-accent" aria-hidden />
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
            {footer}
          </div>
          </Tabs.Panel>
        ))}
      </Tabs>
    </section>
  )
}

'use client'

import type { ReactNode } from 'react'
import { Avatar, Button, Card } from '@heroui/react'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface ActivityActor {
  name: string
  initials: string
  avatarSrc?: string
}

export interface ActivityEntry {
  id: string
  actor: ActivityActor
  /** The verb phrase: "deployed", "commented on", "opened incident". */
  action: string
  /** What it happened to: a release, a ticket, a person. */
  target?: ReactNode
  time: ReactNode
  /** Quoted comment or change summary under the line. */
  detail?: ReactNode
  /** Small badge on the avatar showing the kind of event. */
  icon?: ReactNode
  /** Group heading this entry belongs to: "Today", "Yesterday". */
  day?: string
}

export interface ActivityFeedProps extends DomProps {
  items: ActivityEntry[]
  /** Wraps the feed in a card with this heading. */
  title?: ReactNode
  /** Header link or button: "View all". */
  action?: ReactNode
  /** Shows "Load more" at the end. */
  onLoadMore?: () => void
  emptyText?: ReactNode
  'aria-label'?: string
  className?: string
}

function Entry({ e, last }: { e: ActivityEntry; last: boolean }) {
  return (
    <li className="relative flex gap-3 pb-5 last:pb-0">
      {!last && <span className="absolute start-4 top-9 bottom-1 w-px bg-separator" aria-hidden />}
      <span className="relative shrink-0" aria-hidden>
        <Avatar size="sm">
          {e.actor.avatarSrc && <Avatar.Image src={e.actor.avatarSrc} alt="" />}
          <Avatar.Fallback>{e.actor.initials}</Avatar.Fallback>
        </Avatar>
        {e.icon && <span className="absolute -end-1 -bottom-1 flex size-4 items-center justify-center rounded-full bg-surface text-muted ring-2 ring-surface [&>svg]:size-3">{e.icon}</span>}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1">
        <p className="text-sm">
          <span className="font-medium">{e.actor.name}</span> <span className="text-muted">{e.action}</span>
          {e.target && <> <span className="font-medium">{e.target}</span></>}
        </p>
        {e.detail && <div className="rounded-xl bg-surface-secondary px-3 py-2 text-sm">{e.detail}</div>}
        <span className="text-xs text-muted">{e.time}</span>
      </div>
    </li>
  )
}

/** Who did what, when: avatars, verb and target, an optional quote, grouped by day (Tailwind Plus feeds, Tabler activity). */
export function ActivityFeed({ items, title, action, onLoadMore, emptyText: emptyTextIn, 'aria-label': ariaLabelIn, className, ...rest }: ActivityFeedProps) {
  const { t } = useKitI18n()
  const emptyText = emptyTextIn ?? t('activity.empty')
  const ariaLabel = ariaLabelIn ?? t('activity.label')
  // Keep the order given; start a new group whenever the day changes.
  const groups: { day?: string; items: ActivityEntry[] }[] = []
  for (const e of items) {
    const g = groups[groups.length - 1]
    if (g && g.day === e.day) g.items.push(e)
    else groups.push({ day: e.day, items: [e] })
  }
  const body = items.length ? (
    <div className="flex flex-col gap-4">
      {groups.map((g, gi) => (
        <section key={(g.day ?? '') + gi} aria-label={g.day} className="flex flex-col gap-3">
          {g.day && <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">{g.day}</h3>}
          <ol className="flex flex-col">
            {g.items.map((e, i) => (
              <Entry key={e.id} e={e} last={i === g.items.length - 1} />
            ))}
          </ol>
        </section>
      ))}
      {onLoadMore && (
        <Button size="sm" variant="secondary" className="self-center" onPress={onLoadMore}>
          {t('activity.loadMore')}
        </Button>
      )}
    </div>
  ) : (
    <p className="text-sm text-muted">{emptyText}</p>
  )
  if (!title)
    return (
      <section className={['w-full', className].filter(Boolean).join(' ')} aria-label={ariaLabel}>
        {body}
      </section>
    )
  return (
    <Card {...rest} className={['w-full', className].filter(Boolean).join(' ')}>
      <Card.Header className="flex-row items-center justify-between gap-2">
        <Card.Title>{title}</Card.Title>
        {action}
      </Card.Header>
      <Card.Content>{body}</Card.Content>
    </Card>
  )
}

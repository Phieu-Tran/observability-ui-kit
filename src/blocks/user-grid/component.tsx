'use client'

import type { ReactNode } from 'react'
import { Avatar, Card, Chip, Link } from '@heroui/react'
import { StatusDot } from '../../composites/status-dot/component'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface UserCardData {
  id: string
  name: string
  initials: string
  avatarSrc?: string
  /** Job title or role line. */
  title?: string
  /** Small chips: team, role. */
  tags?: string[]
  presence?: 'online' | 'away' | 'offline' | 'busy'
  /** Profile link; the name becomes a link. */
  href?: string
}

export interface UserCardProps extends DomProps {
  user: UserCardData
  /** Buttons at the bottom: Message, Profile. */
  actions?: ReactNode
  /** Smaller, row layout for dense grids and sidebars. */
  compact?: boolean
}

/** A person as a card: avatar with presence, name (linked to the profile), title, tags and actions. */
export function UserCard({ user: u, actions, compact, ...rest }: UserCardProps) {
  const name = u.href ? (
    <Link href={u.href} className="font-medium text-foreground">
      {u.name}
    </Link>
  ) : (
    <span className="font-medium">{u.name}</span>
  )
  if (compact)
    return (
      <Card variant="secondary" className="h-full">
        <Card.Content className="flex flex-row items-center gap-3 p-3">
          <Avatar size="sm" aria-hidden>
            {u.avatarSrc && <Avatar.Image src={u.avatarSrc} alt="" />}
            <Avatar.Fallback>{u.initials}</Avatar.Fallback>
          </Avatar>
          <span className="flex min-w-0 flex-1 flex-col text-sm">
            {name}
            {u.title && <span className="truncate text-xs text-muted">{u.title}</span>}
          </span>
          {u.presence && <StatusDot status={u.presence} size="sm" />}
        </Card.Content>
      </Card>
    )
  return (
    <Card {...rest} className="h-full">
      <Card.Content className="flex flex-col items-center gap-3 p-5 text-center">
        <Avatar className="size-16 text-lg" aria-hidden>
          {u.avatarSrc && <Avatar.Image src={u.avatarSrc} alt="" />}
          <Avatar.Fallback>{u.initials}</Avatar.Fallback>
        </Avatar>
        <div className="flex flex-col gap-0.5">
          {name}
          {u.title && <span className="text-sm text-muted">{u.title}</span>}
        </div>
        {(u.tags?.length || u.presence) && (
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {u.tags?.map((t) => (
              <Chip key={t} size="sm" variant="soft">
                {t}
              </Chip>
            ))}
            {u.presence && <StatusDot status={u.presence} size="sm" />}
          </div>
        )}
        {actions && <div className="mt-1 flex w-full gap-2 [&>*]:flex-1">{actions}</div>}
      </Card.Content>
    </Card>
  )
}

export interface UserGridProps extends DomProps {
  users: UserCardData[]
  actions?: (user: UserCardData) => ReactNode
  compact?: boolean
  /** Cards per row on wide screens. */
  columns?: 2 | 3 | 4
  'aria-label': string
  emptyText?: ReactNode
  className?: string
}

const COLS = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' }

/** A grid of people: team pages, member directories, "who is on call" (Tailwind Plus grid lists, Tabler user cards). */
export function UserGrid({ users, actions, compact, columns = 4, 'aria-label': ariaLabel, emptyText: emptyTextIn, className, ...rest }: UserGridProps) {
  const { t } = useKitI18n()
  const emptyText = emptyTextIn ?? t('users.empty')
  if (!users.length) return <p className="text-sm text-muted">{emptyText}</p>
  return (
    <ul {...rest} aria-label={ariaLabel} className={['grid w-full gap-4', COLS[columns], className].filter(Boolean).join(' ')}>
      {users.map((u) => (
        <li key={u.id}>
          <UserCard user={u} compact={compact} actions={actions?.(u)} />
        </li>
      ))}
    </ul>
  )
}

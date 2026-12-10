'use client'

import type { ReactNode } from 'react'
import { Avatar, Card } from '@heroui/react'
import type { DomProps } from '../../composites/_dom/dom'

export interface ProfileHeaderProps extends DomProps {
  name: string
  initials: string
  avatarSrc?: string
  /** Lines under the name: title, location, status. */
  meta?: ReactNode[]
  /** Follow, Message, Edit profile. */
  actions?: ReactNode
  /** Cover band: a gradient by default, or any background (an image as CSS). */
  cover?: string
  /** Tabs or stats under the header, inside the card. */
  children?: ReactNode
  className?: string
}

/** The top of a profile or team page: cover band, large avatar, name as the page heading, meta line and actions (Tabler profile, Tailwind Plus profile headers). */
export function ProfileHeader({ name, initials, avatarSrc, meta = [], actions, cover, children, className, ...rest }: ProfileHeaderProps) {
  return (
    <Card {...rest} className={['w-full overflow-hidden p-0', className].filter(Boolean).join(' ')}>
      <div className={cover ? 'h-32' : 'h-32 bg-gradient-to-r from-accent/70 via-accent/40 to-success/40'} style={cover ? { background: cover } : undefined} aria-hidden />
      <Card.Content className="-mt-10 flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-end gap-4">
          <Avatar className="size-20 text-xl ring-4 ring-surface">
            {avatarSrc && <Avatar.Image src={avatarSrc} alt="" />}
            <Avatar.Fallback>{initials}</Avatar.Fallback>
          </Avatar>
          <div className="flex min-w-0 flex-col gap-1 pb-1">
            <h1 className="text-2xl font-semibold">{name}</h1>
            {meta.length > 0 && <div className="flex flex-wrap items-center gap-3 text-sm text-muted">{meta.map((m, i) => <span key={i} className="flex items-center gap-1 [&>svg]:size-3.5">{m}</span>)}</div>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </Card.Content>
      {children && <div className="border-t border-separator px-6 py-4">{children}</div>}
    </Card>
  )
}

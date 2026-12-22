import type { ReactNode } from 'react'
import { Avatar, Button } from '@heroui/react'
import { Gear, Key, Xmark } from '@gravity-ui/icons'
import { StatusDot } from '../../../composites/status-dot/component'
import type { AccessSession, AuditEvent } from '../../data/access'
import { PAL } from '../../palette'

export function Who({ name, detail, initials, type = 'user' }: { name: string; detail?: ReactNode; initials: string; type?: AuditEvent['actor']['type'] }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <Avatar size="sm" className="shrink-0">
        <Avatar.Fallback>{type === 'api-key' ? <Key className="size-3.5" aria-label="API key" /> : type === 'system' ? <Gear className="size-3.5" aria-label="System" /> : initials}</Avatar.Fallback>
      </Avatar>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">{name}</span>
        {detail && <span className="truncate text-xs text-muted">{detail}</span>}
      </span>
    </span>
  )
}

export function SessionState({ s }: { s: AccessSession }) {
  return s.endedAt ? <StatusDot status={PAL.calmDot} label={s.endReason ?? 'ended'} size="sm" pulse={false} /> : <StatusDot status={PAL.okDot} label="active" size="sm" pulse={false} />
}

/** A filter that came from a chart or a link, shown as a button that removes it. */
export function FilterChip({ children, label, onClear }: { children: ReactNode; label: string; onClear: () => void }) {
  return (
    <Button size="sm" variant="secondary" onPress={onClear} aria-label={`${label}. Remove this filter`}>
      {children}
      <Xmark />
    </Button>
  )
}

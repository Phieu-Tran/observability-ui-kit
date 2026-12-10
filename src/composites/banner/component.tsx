'use client'

import { useState, type ReactNode } from 'react'
import { CloseButton } from '@heroui/react'
import { CircleCheckFill, CircleInfoFill, Megaphone, TriangleExclamationFill } from '@gravity-ui/icons'
import { tv } from 'tailwind-variants'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

const banner = tv({
  slots: {
    root: 'flex w-full items-center gap-3 px-4 py-2.5 text-sm',
    icon: 'size-4 shrink-0',
    body: 'flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1',
  },
  variants: {
    tone: {
      accent: { root: 'bg-accent text-accent-foreground' },
      neutral: { root: 'bg-surface-secondary text-foreground', icon: 'text-muted' },
      success: { root: 'bg-success-soft text-success-soft-foreground' },
      warning: { root: 'bg-warning-soft text-warning-soft-foreground' },
      danger: { root: 'bg-danger-soft text-danger-soft-foreground' },
    },
    rounded: { true: { root: 'rounded-xl' } },
  },
  defaultVariants: { tone: 'accent' },
})

const ICONS = { accent: Megaphone, neutral: CircleInfoFill, success: CircleCheckFill, warning: TriangleExclamationFill, danger: TriangleExclamationFill }

export interface BannerProps extends DomProps {
  tone?: 'accent' | 'neutral' | 'success' | 'warning' | 'danger'
  title?: ReactNode
  children?: ReactNode
  /** Link or button after the text. */
  action?: ReactNode
  dismissible?: boolean
  onDismiss?: () => void
  icon?: ReactNode | false
  /** Rounded for in-page use; square for full-width top-of-page bars. */
  rounded?: boolean
  className?: string
}

/** Full-width announcement bar (Tabler banner, cookie / trial / maintenance notices). */
export function Banner({ tone = 'accent', title, children, action, dismissible, onDismiss, icon, rounded, className, ...rest }: BannerProps) {
  const { t } = useKitI18n()
  const [open, setOpen] = useState(true)
  if (!open) return null
  const s = banner({ tone, rounded })
  const Icon = ICONS[tone]
  return (
    <div {...rest} role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'} className={s.root({ className })}>
      {icon !== false && <span className="flex" aria-hidden>{icon ?? <Icon className={s.icon()} />}</span>}
      <div className={s.body()}>
        {title && <strong className="font-semibold">{title}</strong>}
        {children && <span>{children}</span>}
        {action}
      </div>
      {dismissible && (
        <CloseButton
          aria-label={t('banner.dismiss')}
          className="text-current"
          onPress={() => {
            setOpen(false)
            onDismiss?.()
          }}
        />
      )}
    </div>
  )
}

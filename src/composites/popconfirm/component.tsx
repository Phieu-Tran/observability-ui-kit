'use client'

import { useState, type ReactElement, type ReactNode } from 'react'
import { Button, Popover } from '@heroui/react'
import { CircleInfoFill, TriangleExclamationFill } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface PopconfirmProps extends DomProps {
  /** The trigger (usually a Button). */
  children: ReactElement
  title: ReactNode
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  /** danger: red confirm button and warning icon. */
  tone?: 'default' | 'danger'
  /** May return a promise; the confirm button shows a spinner until it settles. */
  onConfirm: () => void | Promise<void>
  onCancel?: () => void
  placement?: 'top' | 'bottom' | 'left' | 'right'
}

/** Inline confirmation next to the action (AntD Popconfirm). */
export function Popconfirm({ children, title, description, confirmLabel: confirmLabelIn, cancelLabel: cancelLabelIn, tone = 'default', onConfirm, onCancel, placement = 'top', ...rest }: PopconfirmProps) {
  const { t } = useKitI18n()
  const confirmLabel = confirmLabelIn ?? t('confirm.confirm')
  const cancelLabel = cancelLabelIn ?? t('confirm.cancel')
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const Icon = tone === 'danger' ? TriangleExclamationFill : CircleInfoFill
  return (
    <Popover isOpen={open} onOpenChange={setOpen}>
      {children}
      <Popover.Content placement={placement} className="max-w-72">
        <Popover.Dialog {...rest} aria-label={typeof title === 'string' ? title : t('confirm.confirm')}>
          <div className="flex gap-2">
            <Icon className={`mt-0.5 size-4 shrink-0 ${tone === 'danger' ? 'text-danger' : 'text-accent'}`} aria-hidden />
            <div className="flex flex-col gap-1">
              <Popover.Heading className="text-sm font-semibold">{title}</Popover.Heading>
              {description && <p className="text-sm text-muted">{description}</p>}
            </div>
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <Button
              size="sm"
              variant="ghost"
              onPress={() => {
                setOpen(false)
                onCancel?.()
              }}
            >
              {cancelLabel}
            </Button>
            <Button
              size="sm"
              variant={tone === 'danger' ? 'danger' : 'primary'}
              isPending={pending}
              onPress={async () => {
                setPending(true)
                try {
                  await onConfirm()
                  setOpen(false)
                } finally {
                  setPending(false)
                }
              }}
            >
              {confirmLabel}
            </Button>
          </div>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  )
}

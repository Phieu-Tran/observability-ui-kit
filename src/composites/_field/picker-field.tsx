'use client'

import { useId, type ReactNode } from 'react'
import { cn, Description, Label, Popover, selectVariants } from '@heroui/react'
import { ChevronDown } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'

export interface PickerFieldProps extends DomProps {
  label?: ReactNode
  /** Accessible name when there is no visible label. */
  'aria-label'?: string
  placeholder?: string
  /** Text read by screen readers for the current value. */
  valueText?: string
  /** What the trigger shows; defaults to valueText. */
  children?: ReactNode
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  isDisabled?: boolean
  isInvalid?: boolean
  description?: ReactNode
  fullWidth?: boolean
  className?: string
  /** The popover body. */
  content: ReactNode
  contentClassName?: string
  placement?: 'bottom start' | 'bottom end' | 'bottom' | 'top start'
}

/**
 * A field that looks exactly like HeroUI's Select trigger (it uses `selectVariants`), but opens any content:
 * the shared shell of Cascader and TreeSelect.
 */
export function PickerField({
  label,
  'aria-label': ariaLabel,
  placeholder = 'Select…',
  valueText,
  children,
  isOpen,
  onOpenChange,
  isDisabled,
  isInvalid,
  description,
  fullWidth,
  className,
  content,
  contentClassName,
  placement = 'bottom start',
  ...rest
}: PickerFieldProps) {
  const s = selectVariants({ fullWidth })
  const id = useId()
  const labelId = `${id}-label`
  const valueId = `${id}-value`
  const descId = `${id}-desc`
  const empty = !valueText
  const name = typeof label === 'string' ? label : ariaLabel ?? 'Picker'

  return (
    <div {...rest} className={cn(s.base(), className)} data-invalid={isInvalid || undefined} data-disabled={isDisabled || undefined}>
      {label && <Label id={labelId}>{label}</Label>}
      <Popover isOpen={isOpen && !isDisabled} onOpenChange={(o) => !isDisabled && onOpenChange(o)}>
        <Popover.Trigger
          aria-labelledby={label ? `${labelId} ${valueId}` : undefined}
          aria-label={label ? undefined : `${ariaLabel ?? 'Picker'}: ${valueText || placeholder}`}
          aria-describedby={description ? descId : undefined}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-disabled={isDisabled || undefined}
          data-disabled={isDisabled || undefined}
          className={cn(s.trigger(), 'items-center gap-2', isDisabled && 'pointer-events-none')}
        >
          <span id={valueId} className={s.value()} data-placeholder={empty || undefined}>
            {empty ? (
              placeholder
            ) : children ? (
              <>
                {/* Rich content (chips) is for the eye; assistive tech reads the plain value. */}
                <span className="sr-only">{valueText}</span>
                <span aria-hidden>{children}</span>
              </>
            ) : (
              valueText
            )}
          </span>
          <ChevronDown className={cn(s.indicator(), 'size-4')} data-open={isOpen || undefined} aria-hidden />
        </Popover.Trigger>
        <Popover.Content placement={placement} className={cn('max-w-[calc(100vw-2rem)]', contentClassName)}>
          <Popover.Dialog aria-label={name} className="p-0">
            {content}
          </Popover.Dialog>
        </Popover.Content>
      </Popover>
      {description && <Description id={descId}>{description}</Description>}
    </div>
  )
}

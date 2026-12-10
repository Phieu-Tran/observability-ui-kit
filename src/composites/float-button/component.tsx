'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Badge, Button, Tooltip } from '@heroui/react'
import { ArrowUp } from '@gravity-ui/icons'
import { tv } from 'tailwind-variants'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

const position = tv({
  base: 'z-40 flex gap-3',
  variants: {
    placement: {
      'bottom-right': 'bottom-6 end-6',
      'bottom-left': 'bottom-6 start-6',
      'top-right': 'top-6 end-6',
      'top-left': 'top-6 start-6',
    },
    /** fixed to the viewport, or absolute inside a relative parent (for previews). */
    strategy: { fixed: 'fixed', absolute: 'absolute' },
    direction: { column: 'flex-col', row: 'flex-row' },
  },
  defaultVariants: { placement: 'bottom-right', strategy: 'fixed', direction: 'column' },
})

export interface FloatButtonProps extends DomProps {
  icon: ReactNode
  /** Accessible name, also shown as tooltip. */
  label: string
  onPress?: () => void
  variant?: 'primary' | 'secondary' | 'tertiary'
  /** Number or dot on the button. */
  badge?: number | true
}

/** Round icon action that floats above the page (AntD FloatButton). */
export function FloatButton({ icon, label, onPress, variant = 'primary', badge, ...rest }: FloatButtonProps) {
  const button = (
    <Button {...rest} isIconOnly aria-label={label} variant={variant} className="size-12 rounded-full shadow-lg" onPress={onPress}>
      {icon}
    </Button>
  )
  return (
    <Tooltip delay={200}>
      {badge !== undefined ? (
        <Badge.Anchor>
          {button}
          <Badge color="danger" size="sm">
            {badge === true ? undefined : badge}
          </Badge>
        </Badge.Anchor>
      ) : (
        button
      )}
      <Tooltip.Content placement="left">
        <p>{label}</p>
      </Tooltip.Content>
    </Tooltip>
  )
}

export interface FloatButtonGroupProps {
  children: ReactNode
  placement?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
  strategy?: 'fixed' | 'absolute'
  direction?: 'column' | 'row'
}

export function FloatButtonGroup({ children, placement, strategy, direction }: FloatButtonGroupProps) {
  return <div className={position({ placement, strategy, direction })}>{children}</div>
}

export interface BackTopProps extends DomProps {
  /** Show after the page (or `target`) scrolled this many pixels. */
  threshold?: number
  /** Scroll container; defaults to the window. */
  target?: () => HTMLElement | null
  label?: string
}

/** Scroll-to-top button that appears after scrolling (AntD FloatButton.BackTop). */
export function BackTop({ threshold = 300, target, label, ...rest }: BackTopProps) {
  const { t } = useKitI18n()
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = target?.() ?? null
    const read = () => setVisible((el ? el.scrollTop : window.scrollY) > threshold)
    const src: HTMLElement | Window = el ?? window
    src.addEventListener('scroll', read, { passive: true })
    read()
    return () => src.removeEventListener('scroll', read)
  }, [threshold, target])
  if (!visible) return null
  return (
    <FloatButton {...rest}
      icon={<ArrowUp />}
      label={label ?? t('nav.backToTop')}
      variant="secondary"
      onPress={() => (target?.() ?? window).scrollTo({ top: 0, behavior: 'smooth' })}
    />
  )
}

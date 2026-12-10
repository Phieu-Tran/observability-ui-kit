'use client'

import type { ReactNode } from 'react'
import { ToggleButton } from '@heroui/react'
import type { DomProps } from '../_dom/dom'

export interface SwitchIconProps extends DomProps {
  /** Icon while off. */
  off: ReactNode
  /** Icon while on. */
  on: ReactNode
  'aria-label': string
  isSelected?: boolean
  defaultSelected?: boolean
  onChange?: (selected: boolean) => void
  /** How the icons swap. */
  animation?: 'fade' | 'scale' | 'flip' | 'slide-up'
  /** Colour of the "on" icon. */
  tone?: 'accent' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  isDisabled?: boolean
  className?: string
}

const OFF: Record<NonNullable<SwitchIconProps['animation']>, string> = {
  fade: 'group-data-[selected=true]:opacity-0',
  scale: 'group-data-[selected=true]:scale-0 group-data-[selected=true]:opacity-0',
  flip: 'group-data-[selected=true]:[transform:rotateY(180deg)] group-data-[selected=true]:opacity-0',
  'slide-up': 'group-data-[selected=true]:-translate-y-full group-data-[selected=true]:opacity-0',
}
const ON: Record<NonNullable<SwitchIconProps['animation']>, string> = {
  fade: 'opacity-0 group-data-[selected=true]:opacity-100',
  scale: 'scale-0 opacity-0 group-data-[selected=true]:scale-100 group-data-[selected=true]:opacity-100',
  flip: '[transform:rotateY(-180deg)] opacity-0 group-data-[selected=true]:[transform:rotateY(0)] group-data-[selected=true]:opacity-100',
  'slide-up': 'translate-y-full opacity-0 group-data-[selected=true]:translate-y-0 group-data-[selected=true]:opacity-100',
}
const TONE = { accent: 'text-accent', success: 'text-success', warning: 'text-warning', danger: 'text-danger' }

/**
 * An icon toggle that animates between two icons (Tabler switch-icon): star / filled star, bell / muted bell.
 * It is a HeroUI ToggleButton, so it is a real toggle with aria-pressed.
 */
export function SwitchIcon({ off, on, 'aria-label': ariaLabel, isSelected, defaultSelected, onChange, animation = 'scale', tone = 'warning', size = 'sm', isDisabled, className, ...rest }: SwitchIconProps) {
  const swap = 'absolute inset-0 flex items-center justify-center transition-all duration-200 ease-out motion-reduce:transition-none'
  return (
    <ToggleButton {...rest}
      isIconOnly
      size={size}
      variant="ghost"
      aria-label={ariaLabel}
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
      className={`group ${className ?? ''}`}
    >
      <span className="relative inline-flex size-4 [perspective:200px] [&_svg]:size-4" aria-hidden>
        <span className={`${swap} ${OFF[animation]}`}>{off}</span>
        <span className={`${swap} ${TONE[tone]} ${ON[animation]}`}>{on}</span>
      </span>
    </ToggleButton>
  )
}

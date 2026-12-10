'use client'

import { useState } from 'react'
import { Label } from '@heroui/react'
import { Star, StarFill } from '@gravity-ui/icons'
import { tv } from 'tailwind-variants'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

const rating = tv({
  slots: { star: 'transition-colors', button: 'rounded-md outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-default' },
  variants: { size: { sm: { star: 'size-4' }, md: { star: 'size-5' }, lg: { star: 'size-7' } } },
  defaultVariants: { size: 'md' },
})

export interface RatingProps extends DomProps {
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  max?: number
  label?: string
  readOnly?: boolean
  isDisabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  /** Show "4 / 5" after the stars. */
  showValue?: boolean
  className?: string
}

/** Star rating input / display (AntD Rate, Tabler star rating). Implemented as a radio group. */
export function Rating({ value, defaultValue = 0, onChange, max = 5, label: labelIn, readOnly, isDisabled, size, showValue, className, ...rest }: RatingProps) {
  const { t } = useKitI18n()
  const label = labelIn ?? t('rating.label')
  const [inner, setInner] = useState(defaultValue)
  const [hover, setHover] = useState<number | null>(null)
  const current = value ?? inner
  const shown = hover ?? current
  const s = rating({ size })
  const set = (v: number) => {
    if (readOnly || isDisabled) return
    const next = v === current ? 0 : v // click the same star again to clear
    setInner(next)
    onChange?.(next)
  }

  if (readOnly) {
    return (
      <span className={`inline-flex items-center gap-0.5 ${className ?? ''}`} role="img" aria-label={`${label}: ${current} out of ${max}`}>
        {Array.from({ length: max }, (_, i) =>
          i < Math.round(current) ? <StarFill key={i} className={`${s.star()} text-warning`} aria-hidden /> : <Star key={i} className={`${s.star()} text-muted`} aria-hidden />,
        )}
        {showValue && <span className="ms-1 text-sm text-muted tabular-nums">{current.toFixed(1)}</span>}
      </span>
    )
  }

  return (
    <div {...rest} className={`flex flex-col gap-1 ${className ?? ''}`}>
      <Label id={`${label}-label`}>{label}</Label>
      <div
        role="radiogroup"
        aria-labelledby={`${label}-label`}
        aria-disabled={isDisabled || undefined}
        className={`inline-flex items-center gap-0.5 ${isDisabled ? 'opacity-50' : ''}`}
        onPointerLeave={() => setHover(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault()
            set(Math.min(max, current + 1) || 1)
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault()
            const n = Math.max(1, current - 1)
            setInner(n)
            onChange?.(n)
          }
        }}
      >
        {Array.from({ length: max }, (_, i) => {
          const v = i + 1
          const on = v <= shown
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={v === current}
              aria-label={`${v} ${v === 1 ? 'star' : 'stars'}`}
              tabIndex={v === (current || 1) ? 0 : -1}
              disabled={isDisabled}
              className={s.button()}
              onPointerEnter={() => !isDisabled && setHover(v)}
              onClick={() => set(v)}
            >
              {on ? <StarFill className={`${s.star()} text-warning`} aria-hidden /> : <Star className={`${s.star()} text-muted`} aria-hidden />}
            </button>
          )
        })}
        {showValue && (
          <span className="ms-2 text-sm text-muted tabular-nums">
            {current} / {max}
          </span>
        )}
      </div>
    </div>
  )
}

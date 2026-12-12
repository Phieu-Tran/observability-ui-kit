'use client'

import { useEffect, useRef, useState } from 'react'
import { tv } from 'tailwind-variants'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

const bar = tv({
  slots: {
    root: 'pointer-events-none inset-x-0 top-0 z-[60] overflow-hidden transition-opacity duration-300',
    fill: 'h-full rounded-e-full transition-[width] duration-300 ease-out motion-reduce:transition-none',
  },
  variants: {
    color: { accent: { fill: 'bg-accent' }, success: { fill: 'bg-success' }, warning: { fill: 'bg-warning' }, danger: { fill: 'bg-danger' } },
    fixed: { true: { root: 'fixed' }, false: { root: 'absolute' } },
  },
  defaultVariants: { color: 'accent', fixed: true },
})

export interface TopLoadingBarProps extends DomProps {
  /** Something is loading: the bar creeps towards 90 %, then fills and fades when this turns false. */
  loading?: boolean
  /** Real progress (0–100) instead of the creeping estimate. */
  progress?: number
  /** Wait this long before showing, so quick loads do not flash (ms). */
  delay?: number
  height?: number
  color?: 'accent' | 'success' | 'warning' | 'danger'
  /** fixed: top of the window (page loads) · false: top of the nearest positioned parent (a card or panel). */
  fixed?: boolean
  /** Names the progress bar ("Loading page"). */
  label?: string
  className?: string
}

/** A thin bar along the top edge while a page or request loads (NProgress, YouTube / GitHub page loading). */
export function TopLoadingBar({ loading = false, progress, delay = 150, height = 3, color, fixed = true, label, className, ...rest }: TopLoadingBarProps) {
  const { t } = useKitI18n()
  const [value, setValue] = useState(0)
  const [visible, setVisible] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const s = bar({ color, fixed })

  useEffect(() => {
    const clear = () => {
      timers.current.forEach(clearTimeout)
      timers.current = []
    }
    clear()
    if (loading) {
      timers.current.push(
        setTimeout(() => {
          setVisible(true)
          setValue((v) => (v > 0 && v < 100 ? v : 8))
        }, delay),
      )
    } else if (visible) {
      setValue(100)
      timers.current.push(setTimeout(() => setVisible(false), 300))
      timers.current.push(setTimeout(() => setValue(0), 600))
    }
    return clear
    // `visible` is read, not reacted to: the effect follows `loading` only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, delay])

  // The creeping estimate: fast at first, slower near the end, never past 90 %.
  useEffect(() => {
    if (!loading || !visible || progress !== undefined) return
    const id = setInterval(() => setValue((v) => (v >= 90 ? v : v + (90 - v) * 0.08)), 200)
    return () => clearInterval(id)
  }, [loading, visible, progress])

  const shown = progress !== undefined && loading ? Math.max(0, Math.min(100, progress)) : value
  return (
    <div
      {...rest}
      role="progressbar"
      aria-label={label ?? t('loading.page')}
      aria-hidden={!visible || undefined}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress !== undefined ? Math.round(shown) : undefined}
      className={s.root({ className: `${visible ? 'opacity-100' : 'opacity-0'} ${className ?? ''}` })}
      style={{ height, ...rest.style }}
    >
      <div className={s.fill()} style={{ width: `${shown}%` }} />
    </div>
  )
}

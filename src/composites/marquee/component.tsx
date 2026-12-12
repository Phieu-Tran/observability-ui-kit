'use client'

import { Children, useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '@heroui/react'
import { Pause, Play } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface MarqueeProps extends DomProps {
  /** The items: logos, quotes, tags. */
  children: ReactNode
  /** Pixels per second. */
  speed?: number
  /** Scroll towards the start (default) or the end. */
  reverse?: boolean
  /** Space between items, px. */
  gap?: number
  /** Stops while the pointer is over it or focus is inside. Default true. */
  pauseOnHover?: boolean
  /** Fade the two edges. Default true. */
  fade?: boolean
  /** A Pause / Play button (moving content needs a way to stop it, WCAG 2.2.2). Default true. */
  controls?: boolean
  /** Names the list ("Customers"). */
  'aria-label'?: string
  className?: string
}

/** A row that scrolls on its own, for logo walls and testimonial strips (Magic UI / Mantine Marquee). Still and wrapped when the user prefers reduced motion. */
export function Marquee({ children, speed = 40, reverse, gap = 48, pauseOnHover = true, fade = true, controls = true, 'aria-label': ariaLabel, className, ...rest }: MarqueeProps) {
  const { t } = useKitI18n()
  const track = useRef<HTMLDivElement>(null)
  const anim = useRef<Animation | null>(null)
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches))
  const items = Children.toArray(children)

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    const on = () => setReduced(mq.matches)
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])

  useEffect(() => {
    const el = track.current
    if (!el || reduced || typeof el.animate !== 'function') return
    const rtl = getComputedStyle(el).direction === 'rtl'
    // The track holds the items twice; moving it by one copy's width loops without a jump.
    const half = el.scrollWidth / 2
    const dir = (reverse ? 1 : -1) * (rtl ? -1 : 1)
    anim.current = el.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dir * half}px)` }], { duration: (half / speed) * 1000, iterations: Infinity })
    return () => anim.current?.cancel()
  }, [reduced, speed, reverse, items.length, gap])

  useEffect(() => {
    const a = anim.current
    if (!a) return
    if (paused || (pauseOnHover && hover)) a.pause()
    else a.play()
  }, [paused, hover, pauseOnHover])

  const list = (copy: boolean) =>
    items.map((child, i) => (
      <li key={`${copy ? 'b' : 'a'}${i}`} className="shrink-0" aria-hidden={copy || undefined}>
        {child}
      </li>
    ))

  if (reduced) {
    return (
      <ul {...rest} aria-label={ariaLabel} className={`flex flex-wrap items-center justify-center ${className ?? ''}`} style={{ gap, ...rest.style }}>
        {list(false)}
      </ul>
    )
  }

  return (
    <div
      {...rest}
      role="region"
      aria-label={ariaLabel}
      className={`group/marquee relative overflow-hidden ${className ?? ''}`}
      style={{ ...(fade ? { maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)' } : {}), ...rest.style }}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHover(false)}
    >
      <div ref={track} className="flex w-max items-center" style={{ gap }}>
        <ul className="flex shrink-0 items-center" style={{ gap }}>
          {list(false)}
        </ul>
        <ul className="flex shrink-0 items-center" style={{ gap }} aria-hidden>
          {list(true)}
        </ul>
      </div>
      {controls && (
        <Button
          size="sm"
          variant="secondary"
          isIconOnly
          aria-label={paused ? t('marquee.play') : t('marquee.pause')}
          aria-pressed={paused}
          onPress={() => setPaused((p) => !p)}
          className="absolute end-1 top-1/2 z-[1] -translate-y-1/2 opacity-0 transition-opacity group-hover/marquee:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
        >
          {paused ? <Play /> : <Pause />}
        </Button>
      )}
    </div>
  )
}

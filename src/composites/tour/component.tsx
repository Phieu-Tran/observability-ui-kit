'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Button, CloseButton } from '@heroui/react'
import { useKitI18n } from '../_i18n/i18n'

export interface TourStep {
  /** CSS selector or a function returning the element to highlight; none centres the card. */
  target?: string | (() => HTMLElement | null)
  title: ReactNode
  description?: ReactNode
  placement?: 'top' | 'bottom' | 'start' | 'end'
}

export interface TourProps {
  steps: TourStep[]
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  /** Called after the last step's Done (not when the tour is skipped). */
  onFinish?: () => void
  /** Space around the highlighted element in px. */
  padding?: number
}

type Rect = { top: number; left: number; width: number; height: number }
const CARD_W = 320
const reduceMotion = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

function resolve(t: TourStep['target']) {
  if (!t) return null
  return typeof t === 'string' ? document.querySelector<HTMLElement>(t) : t()
}

/**
 * Guided product tour (AntD Tour): dims the page, cuts a spotlight around each target, and shows a step card
 * with Back / Next / Skip and a step counter. The card is a modal dialog: focus moves in, Tab stays in,
 * Esc skips, and focus returns to where it was.
 */
export function Tour({ steps, isOpen, onOpenChange, onFinish, padding = 8 }: TourProps) {
  const { t } = useKitI18n()
  const [i, setI] = useState(0)
  const [rect, setRect] = useState<Rect | null>(null)
  const card = useRef<HTMLDivElement>(null)
  const [cardH, setCardH] = useState(180)
  const back = useRef<HTMLElement | null>(null)
  const id = useId()
  const step = steps[i]

  useEffect(() => {
    if (isOpen) {
      back.current = document.activeElement as HTMLElement | null
      setI(0)
    } else back.current?.focus?.()
  }, [isOpen])

  // Bring the target into view, then follow it while the page scrolls or resizes.
  useLayoutEffect(() => {
    if (!isOpen) return
    const el = resolve(step?.target)
    el?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' })
    const update = () => {
      const r = el?.getBoundingClientRect()
      setRect(r ? { top: r.top - padding, left: r.left - padding, width: r.width + padding * 2, height: r.height + padding * 2 } : null)
      if (card.current) setCardH(card.current.offsetHeight)
    }
    update()
    const t = window.setTimeout(update, 350)
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [isOpen, i, step, padding])

  useEffect(() => {
    if (isOpen) card.current?.focus()
  }, [isOpen, i])

  if (!isOpen || !step) return null

  const vw = window.innerWidth
  const vh = window.innerHeight
  const w = Math.min(CARD_W, vw - 24)
  let pos: { top: number; left: number }
  if (!rect) pos = { top: vh / 2 - cardH / 2, left: vw / 2 - w / 2 }
  else {
    const rtl = document.dir === 'rtl'
    const place = step.placement ?? (rect.top + rect.height + cardH + 16 < vh ? 'bottom' : 'top')
    const side = (s: 'start' | 'end') => ((s === 'end') !== rtl ? rect.left + rect.width + 12 : rect.left - w - 12)
    pos =
      place === 'bottom'
        ? { top: rect.top + rect.height + 12, left: rect.left }
        : place === 'top'
          ? { top: rect.top - cardH - 12, left: rect.left }
          : { top: rect.top, left: side(place) }
  }
  pos = { top: Math.min(Math.max(12, pos.top), vh - cardH - 12), left: Math.min(Math.max(12, pos.left), vw - w - 12) }

  const close = () => onOpenChange(false)
  const next = () => {
    if (i < steps.length - 1) setI(i + 1)
    else {
      close()
      onFinish?.()
    }
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'Tab') {
      // Keep focus inside the step card.
      const f = card.current?.querySelectorAll<HTMLElement>('button:not([disabled]), [href]')
      if (!f?.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === card.current)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[100]">
      {/* Click shield: the page waits while the tour runs. */}
      <div className="absolute inset-0" onClick={close} aria-hidden />
      <div
        aria-hidden
        className="pointer-events-none absolute rounded-2xl transition-all duration-300 motion-reduce:transition-none"
        style={
          rect
            ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height, boxShadow: '0 0 0 9999px var(--backdrop), 0 0 0 2px var(--accent)' }
            : { inset: 0, background: 'var(--backdrop)' }
        }
      />
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={step.description ? `${id}-desc` : undefined}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className="absolute flex flex-col gap-3 rounded-3xl border border-separator bg-overlay p-4 text-overlay-foreground shadow-overlay outline-none transition-[top,left] duration-300 motion-reduce:transition-none"
        style={{ top: pos.top, left: pos.left, width: w }}
      >
        <div className="flex items-start gap-2">
          <div className="flex flex-1 flex-col gap-1">
            <span className="text-xs font-medium text-muted tabular-nums">
              {t('step.counter', { step: i + 1, total: steps.length })}
            </span>
            <h2 id={`${id}-title`} className="font-semibold">
              {step.title}
            </h2>
          </div>
          <CloseButton aria-label={t('tour.skip')} onPress={close} />
        </div>
        {step.description && (
          <p id={`${id}-desc`} className="text-sm text-muted">
            {step.description}
          </p>
        )}
        <div className="flex items-center gap-2">
          <span className="flex gap-1" aria-hidden>
            {steps.map((_, n) => (
              <span key={n} className={`h-1.5 rounded-full transition-all ${n === i ? 'w-4 bg-accent' : 'w-1.5 bg-separator'}`} />
            ))}
          </span>
          <span className="ms-auto flex gap-2">
            {i > 0 && (
              <Button size="sm" variant="secondary" onPress={() => setI(i - 1)}>
                {t('step.back')}
              </Button>
            )}
            <Button size="sm" onPress={next}>
              {i < steps.length - 1 ? t('step.next') : t('step.done')}
            </Button>
          </span>
        </div>
      </div>
    </div>,
    document.body,
  )
}

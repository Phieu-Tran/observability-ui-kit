'use client'

import type { HTMLAttributes } from 'react'
import { Tooltip } from '@heroui/react'
import { tv } from 'tailwind-variants'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

/**
 * A hover-only tooltip trigger: Tooltip.Trigger renders a focusable role="button"; inside a labelled image or a list
 * option that nests one interactive element in another (axe nested-interactive), so drop the role and tab stop.
 * The information is in the parent's accessible name already.
 */
const passive = (props: HTMLAttributes<HTMLDivElement>) => <div {...props} role={undefined} tabIndex={undefined} />


export type TimelineTone = 'accent' | 'warning' | 'danger' | 'neutral'

export interface TimelineSegment {
  /** Start and end on the same scale as the timeline's `range` (minutes, seconds, epoch ms…). */
  from: number
  to: number
  /** What the resource was doing: Running, Pending, CrashLoopBackOff. */
  state: string
  tone: TimelineTone
}

export interface TimelineLane {
  id: string
  label: string
  /** Under the label: kind, node, namespace. */
  meta?: string
  segments: TimelineSegment[]
}

export interface TimelineMarker {
  at: number
  label: string
  kind?: 'deploy' | 'config' | 'incident'
}

export interface ResourceTimelineProps extends DomProps {
  lanes: TimelineLane[]
  /** Start and end of the visible window. */
  range: [number, number]
  /** Writes a point of the scale for ticks, tooltips and the accessible text. */
  formatTime: (t: number) => string
  /** Deploys, config changes, incidents: a line across every lane. */
  markers?: TimelineMarker[]
  ticks?: number
  /** Lane to highlight, e.g. the row hovered in a table next to it (Komodor's synced hover). */
  highlightId?: string
  onHover?: (id: string | null) => void
  onSelect?: (id: string) => void
  'aria-label': string
  className?: string
}

const bar = tv({
  base: 'absolute inset-y-1 rounded-[3px] transition-opacity',
  variants: {
    tone: {
      // Normal state: a light accent tint, so the eye goes to warning / danger first.
      accent: 'bg-accent/35',
      warning: 'bg-warning',
      danger: 'bg-danger',
      // Gone or not yet created: a hatch, not a colour.
      neutral: 'bg-default bg-[repeating-linear-gradient(135deg,color-mix(in_oklab,var(--muted)_35%,transparent)_0_2px,transparent_2px_6px)]',
    },
  },
})

/**
 * What each resource was doing over time, one swimlane per resource (Komodor timeline, Radar replay): coloured phase bars,
 * deploys and config changes as lines across all lanes, hover synced with a table next to it. Each lane also reads as a sentence.
 */
export function ResourceTimeline({ lanes, range, formatTime, markers = [], ticks = 5, highlightId, onHover, onSelect, 'aria-label': ariaLabel, className, ...rest }: ResourceTimelineProps) {
  const { t: say } = useKitI18n()
  const [a, b] = range
  const pct = (t: number) => `${(Math.min(Math.max(t, a), b) - a) / (b - a) * 100}%`
  const tickAt = Array.from({ length: ticks }, (_, i) => a + ((b - a) * i) / (ticks - 1))
  return (
    <div {...rest} className={['flex w-full flex-col gap-2', className].filter(Boolean).join(' ')}>
      <div className="grid grid-cols-[minmax(7rem,12rem)_1fr] gap-x-3 px-1">
        <span />
        <div className="relative h-4 text-xs text-muted tabular-nums" aria-hidden>
          {tickAt.map((t, i) => (
            <span key={t} className={`absolute whitespace-nowrap ${i === 0 ? '' : i === ticks - 1 ? '-translate-x-full' : 'hidden -translate-x-1/2 sm:inline'}`} style={{ insetInlineStart: pct(t) }}>
              {formatTime(t)}
            </span>
          ))}
        </div>
      </div>
      <ul aria-label={ariaLabel} className="flex flex-col">
        {lanes.map((l) => {
          const sentence = `${l.label}: ${l.segments.map((s) => `${s.state} ${formatTime(s.from)} to ${formatTime(s.to)}`).join(', ')}`
          const hi = highlightId === l.id
          return (
            <li
              key={l.id}
              className={`grid grid-cols-[minmax(7rem,12rem)_1fr] items-center gap-x-3 rounded-lg px-1 py-0.5 ${hi ? 'bg-default' : ''}`}
              onMouseEnter={() => onHover?.(l.id)}
              onMouseLeave={() => onHover?.(null)}
            >
              {onSelect ? (
                <button type="button" className="min-w-0 rounded text-start outline-none focus-visible:ring-2 focus-visible:ring-focus" onClick={() => onSelect(l.id)} onFocus={() => onHover?.(l.id)} onBlur={() => onHover?.(null)} aria-label={sentence}>
                  <LaneLabel lane={l} />
                </button>
              ) : (
                <span className="min-w-0">
                  <LaneLabel lane={l} />
                  <span className="sr-only">{sentence}</span>
                </span>
              )}
              <div className="relative h-6" aria-hidden>
                {l.segments.map((s, i) => (
                  <Tooltip key={i} delay={150}>
                    <Tooltip.Trigger render={passive} className={bar({ tone: s.tone, className: highlightId && !hi ? 'opacity-50' : '' })} style={{ insetInlineStart: pct(s.from), width: `calc(${pct(s.to)} - ${pct(s.from)} - 1px)` }} />
                    <Tooltip.Content>
                      <p className="font-medium">{s.state}</p>
                      <p className="text-xs tabular-nums">
                        {formatTime(s.from)} – {formatTime(s.to)}
                      </p>
                    </Tooltip.Content>
                  </Tooltip>
                ))}
                {markers.map((m) => (
                  <span key={`${m.at}-${m.label}`} className={`absolute -inset-y-0.5 w-px ${m.kind === 'incident' ? 'bg-danger' : 'bg-foreground/40'}`} style={{ insetInlineStart: pct(m.at) }} />
                ))}
              </div>
            </li>
          )
        })}
      </ul>
      {markers.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 px-1 text-xs text-muted" aria-label={say('timeline.changes')}>
          {markers.map((m) => (
            <li key={`${m.at}-${m.label}`} className="flex items-center gap-1.5">
              <span className={`h-3 w-px ${m.kind === 'incident' ? 'bg-danger' : 'bg-foreground/40'}`} aria-hidden />
              <span className="text-foreground">{m.label}</span> {formatTime(m.at)}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function LaneLabel({ lane }: { lane: TimelineLane }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="truncate font-mono text-[13px]">{lane.label}</span>
      {lane.meta && <span className="truncate text-xs text-muted">{lane.meta}</span>}
    </span>
  )
}

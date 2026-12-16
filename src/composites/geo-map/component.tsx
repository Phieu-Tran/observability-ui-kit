'use client'

import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { Tooltip } from '@heroui/react'
import { Button as AriaButton } from 'react-aria-components'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'
import { LAND } from './land'

/** Status of a place (palette C): accent = normal, warning / danger = a problem, muted = no data or paused. */
export type GeoTone = 'accent' | 'success' | 'warning' | 'danger' | 'muted'

export interface GeoMarker {
  id: string
  /** Degrees, north positive. */
  lat: number
  /** Degrees, east positive. */
  lon: number
  /** Name of the place: "Singapore", "eu-central-1". */
  label: string
  /** Status colour; say it in words too with `status`. Default accent. */
  tone?: GeoTone
  /** Palette slot (0–7) when the marker tells who, not how: a region, a team. Wins over tone. */
  slot?: number
  size?: 'sm' | 'md' | 'lg'
  /** Status in words, spoken and shown in the tooltip: "2 of 3 checks failing". */
  status?: string
  /** More tooltip content below the label and status. */
  details?: ReactNode
  /** A soft ring that pulls the eye to the problem; hidden when the user asks for reduced motion. */
  pulse?: boolean
}

export interface GeoArc {
  /** Marker ids. */
  from: string
  to: string
  tone?: GeoTone
  slot?: number
  dashed?: boolean
}

/** Which part of the world to show: everything, just enough to hold the markers, or a box in degrees. */
export type GeoBounds = 'world' | 'fit' | { north: number; south: number; west: number; east: number }

export interface GeoMapProps extends DomProps {
  markers: GeoMarker[]
  /** Lines between markers: probe → target, primary → replica, client → region. Decorative: say it in `status` too. */
  arcs?: GeoArc[]
  /** Default 'world'. */
  bounds?: GeoBounds
  /** Width ÷ height for 'fit' and a box (the box grows to it). Default 2. The world view is always 2.5. */
  aspect?: number
  /** Degrees of margin around the markers for 'fit'. Default 10. */
  padding?: number
  /** Shows a ring on this marker. */
  selectedId?: string | null
  /** Makes markers act as buttons (select a region, filter a table). Without it they only show a tooltip. */
  onMarkerPress?: (marker: GeoMarker) => void
  /** Names next to the markers: all, only the selected one, or none (tooltip only). Default false. */
  showLabels?: boolean | 'selected'
  'aria-label'?: string
  className?: string
}

const HEIGHT = LAND.rows * LAND.step
const WORLD = { x: 0, y: 0, w: 360, h: HEIGHT }

/** Land cells as one SVG path of zero-length round-capped segments: a dot per cell, built once. */
let landPath: string | undefined
function landDots() {
  if (landPath) return landPath
  const bytes = atob(LAND.data)
  const half = LAND.step / 2
  const parts: string[] = []
  for (let r = 0; r < LAND.rows; r++) {
    for (let c = 0; c < LAND.cols; c++) {
      const i = r * LAND.cols + c
      if ((bytes.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1) parts.push(`M${+(c * LAND.step + half).toFixed(2)} ${+(r * LAND.step + half).toFixed(2)}h0`)
    }
  }
  return (landPath = parts.join(''))
}

const xOf = (lon: number) => lon + 180
const yOf = (lat: number) => LAND.latN - lat

type Box = { x: number; y: number; w: number; h: number }

function viewBox(bounds: GeoBounds, markers: GeoMarker[], aspect: number, padding: number): Box {
  let box: Box
  if (bounds === 'world' || (bounds === 'fit' && markers.length === 0)) return WORLD
  if (bounds === 'fit') {
    const xs = markers.map((m) => xOf(m.lon))
    const ys = markers.map((m) => yOf(m.lat))
    box = { x: Math.min(...xs) - padding, y: Math.min(...ys) - padding, w: Math.max(...xs) - Math.min(...xs) + padding * 2, h: Math.max(...ys) - Math.min(...ys) + padding * 2 }
  } else {
    box = { x: xOf(bounds.west), y: yOf(bounds.north), w: bounds.east - bounds.west, h: bounds.north - bounds.south }
  }
  // At least 30° wide, then grow the short side to the aspect ratio around the centre, then keep it inside the world.
  const cx = box.x + box.w / 2
  const cy = box.y + box.h / 2
  let w = Math.max(box.w, 30)
  let h = Math.max(box.h, w / aspect)
  w = Math.max(w, h * aspect)
  w = Math.min(w, WORLD.w)
  h = Math.min(h, WORLD.h)
  const x = Math.min(Math.max(cx - w / 2, 0), WORLD.w - w)
  const y = Math.min(Math.max(cy - h / 2, 0), WORLD.h - h)
  return { x, y, w, h }
}

const DOT: Record<GeoTone, string> = {
  accent: 'bg-accent',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  muted: 'bg-muted',
}
const STROKE: Record<GeoTone, string> = {
  accent: 'text-accent',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  muted: 'text-muted',
}
/** Palette slot 0–7, as in the charts (seriesColor). */
const slotColor = (slot: number) => `var(--chart-${(slot % 8) + 1})`
const SIZE = { sm: 'size-2', md: 'size-2.5', lg: 'size-3.5' }

/**
 * A dotted world map with status markers and arcs (HeroUI Pro Geographic Map, Grafana Geomap, Datadog synthetics
 * locations): where the probes, regions, users or data centres are, and which of them have a problem. The land is a
 * 3.8 kB mask drawn as dots in SVG, so it needs no map library, tiles or network and looks the same in light and dark.
 * Markers are real buttons with a tooltip; for street-level maps use a tile map (MapLibre) instead.
 */
export function GeoMap({ markers, arcs, bounds = 'world', aspect = 2, padding = 10, selectedId, onMarkerPress, showLabels = false, className, style, 'aria-label': ariaLabel, ...rest }: GeoMapProps) {
  const { t } = useKitI18n()
  const box = useMemo(() => viewBox(bounds, markers, aspect, padding), [bounds, markers, aspect, padding])
  const dots = useMemo(() => landDots(), [])
  const byId = useMemo(() => new Map(markers.map((m) => [m.id, m])), [markers])
  // Dots are drawn in degrees, so they grow when zoomed in; shrink them relative to the grid so a region still reads
  // as a dot matrix rather than a field of discs.
  const dotSize = LAND.step * (0.35 + 0.2 * (box.w / WORLD.w))

  const inside = (m: GeoMarker) => {
    const x = xOf(m.lon)
    const y = yOf(m.lat)
    return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h
  }

  return (
    <div
      {...rest}
      role="group"
      aria-label={ariaLabel ?? t('map.label')}
      style={{ aspectRatio: `${box.w} / ${box.h}`, ...style }}
      className={['relative w-full select-none', className].filter(Boolean).join(' ')}
    >
      <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full overflow-hidden">
        <path d={dots} className="text-muted/30" stroke="currentColor" strokeWidth={dotSize} strokeLinecap="round" fill="none" />
        {arcs?.map((a) => {
          const from = byId.get(a.from)
          const to = byId.get(a.to)
          if (!from || !to) return null
          const x1 = xOf(from.lon)
          const y1 = yOf(from.lat)
          const x2 = xOf(to.lon)
          const y2 = yOf(to.lat)
          // A quadratic curve bowed away from the equator line between the two points, a quarter of their distance.
          const d = Math.hypot(x2 - x1, y2 - y1)
          const nx = -(y2 - y1) / (d || 1)
          const ny = (x2 - x1) / (d || 1)
          const flip = ny > 0 ? -1 : 1
          const cx = (x1 + x2) / 2 + nx * d * 0.22 * flip
          const cy = (y1 + y2) / 2 + ny * d * 0.22 * flip
          return (
            <path
              key={`${a.from}-${a.to}`}
              d={`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeOpacity={0.8}
              strokeLinecap="round"
              strokeDasharray={a.dashed ? '4 4' : undefined}
              vectorEffect="non-scaling-stroke"
              className={a.slot === undefined ? STROKE[a.tone ?? 'accent'] : undefined}
              style={a.slot === undefined ? undefined : { color: slotColor(a.slot) }}
            />
          )
        })}
      </svg>
      <ul className="absolute inset-0">
        {markers.filter(inside).map((m) => {
          const selected = selectedId === m.id
          const tone = m.tone ?? 'accent'
          const spoken = m.status ?? (tone === 'warning' || tone === 'danger' ? t(`stats.tone.${tone}` as 'stats.tone.danger') : undefined)
          const label = spoken ? `${m.label}, ${spoken}` : m.label
          const pos: CSSProperties = { left: `${((xOf(m.lon) - box.x) / box.w) * 100}%`, top: `${((yOf(m.lat) - box.y) / box.h) * 100}%` }
          const color = m.slot === undefined ? DOT[tone] : ''
          const named = showLabels === true || (showLabels === 'selected' && selected)
          return (
            <li key={m.id} className="absolute" style={pos}>
              <Tooltip delay={0} closeDelay={0}>
                <AriaButton
                  aria-label={label}
                  aria-pressed={onMarkerPress && selectedId !== undefined ? selected : undefined}
                  onPress={onMarkerPress ? () => onMarkerPress(m) : undefined}
                  className={[
                    'absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none',
                    'data-[focus-visible]:ring-2 data-[focus-visible]:ring-focus',
                    onMarkerPress ? 'cursor-pointer' : 'cursor-default',
                  ].join(' ')}
                >
                  {m.pulse && <span aria-hidden className={`absolute size-4 rounded-full opacity-60 motion-safe:animate-ping motion-reduce:hidden ${color}`} style={m.slot === undefined ? undefined : { background: slotColor(m.slot) }} />}
                  <span
                    aria-hidden
                    className={['relative rounded-full ring-2 ring-surface transition-transform', SIZE[m.size ?? 'md'], color, selected ? 'scale-150 outline-2 outline-offset-2 outline-foreground' : ''].join(' ')}
                    style={m.slot === undefined ? undefined : { background: slotColor(m.slot) }}
                  />
                  {named && (
                    <span aria-hidden className="absolute start-full top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md bg-surface/85 px-1.5 py-0.5 text-xs font-medium text-foreground shadow-surface backdrop-blur-sm">
                      {m.label}
                    </span>
                  )}
                </AriaButton>
                <Tooltip.Content showArrow placement="top">
                  <Tooltip.Arrow />
                  <div className="flex flex-col gap-0.5 text-start">
                    <span className="font-medium">{m.label}</span>
                    {m.status && <span className="text-muted">{m.status}</span>}
                    {m.details}
                  </div>
                </Tooltip.Content>
              </Tooltip>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

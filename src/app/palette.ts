import type { CategoryTone } from '../composites/category-bar/component'
import type { StatusKind } from '../composites/status-dot/component'

/**
 * How the infrastructure pages colour status (chosen by the owner on 2026-12-10 from four options):
 * normal states (Running, Ready, OK) use the HeroUI accent, problems use danger / warning, maintenance and
 * "no data" stay grey so they never look like "fine". A word or glyph always goes with the colour.
 */
export const PAL = {
  /** OK hosts in Honeycomb and HostNavigator. */
  okTone: 'accent',
  /** Critical / warning honeycomb cells are filled with the status colour. */
  tint: 'solid',
  /** The normal part of a CategoryBar (Running, Ready, OK). */
  okSegment: 'accent' as CategoryTone,
  /** Maintenance, Succeeded: done or planned, nothing to do. */
  calmSegment: 'neutral' as CategoryTone,
  /** The dot of a normal row (Running, Ready). */
  okDot: 'info' as StatusKind,
  calmDot: 'offline' as StatusKind,
} as const

/** Meter colour: accent below `warn`, warning up to `crit`, danger above. */
export const meterColor = (value: number, warn: number, crit: number) => (value >= crit ? 'danger' : value >= warn ? 'warning' : 'accent')

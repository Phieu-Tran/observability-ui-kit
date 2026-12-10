'use client'

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { mergeRefs, type DomProps } from '../_dom/dom'

type Cols = number | { base?: number; sm?: number; md?: number; lg?: number; xl?: number }

export interface MasonryProps<T> extends DomProps {
  items: T[]
  getKey: (item: T) => string
  render: (item: T, index: number) => ReactNode
  /** Column count, fixed or by container width (sm 640, md 768, lg 1024, xl 1280). */
  columns?: Cols
  /** Gap in px. */
  gap?: number
  className?: string
  'aria-label'?: string
}

const BREAKS: [keyof Exclude<Cols, number>, number][] = [
  ['xl', 1280],
  ['lg', 1024],
  ['md', 768],
  ['sm', 640],
]

function columnCount(cols: Cols, width: number) {
  if (typeof cols === 'number') return cols
  for (const [k, min] of BREAKS) if (width >= min && cols[k]) return cols[k]!
  return cols.base ?? 1
}

/**
 * Pinterest-style layout (AntD Masonry): each item goes to the shortest column, so heights pack
 * tightly, while the DOM, tab order and screen-reader order stay in item order.
 */
export function Masonry<T>({ items, getKey, render, columns = { base: 1, sm: 2, lg: 3 }, gap = 16, className, 'aria-label': ariaLabel, ...rest }: MasonryProps<T>) {
  const box = useRef<HTMLDivElement>(null)
  const nodes = useRef(new Map<string, HTMLElement>())
  const [width, setWidth] = useState(0)
  const [heights, setHeights] = useState<Record<string, number>>({})

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    setWidth(el.clientWidth)
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Re-measure items whenever they change size (images loading, text wrapping at a new width).
  useLayoutEffect(() => {
    const measure = () => {
      const next: Record<string, number> = {}
      nodes.current.forEach((n, k) => (next[k] = n.offsetHeight))
      setHeights((h) => (Object.keys(next).length === Object.keys(h).length && Object.entries(next).every(([k, v]) => h[k] === v) ? h : next))
    }
    measure()
    const ro = new ResizeObserver(measure)
    nodes.current.forEach((n) => ro.observe(n))
    return () => ro.disconnect()
  }, [items, width])

  const cols = Math.max(1, columnCount(columns, width))
  const colW = width ? (width - gap * (cols - 1)) / cols : 0
  const tops = Array<number>(cols).fill(0)
  const pos = items.map((it) => {
    const k = getKey(it)
    const c = tops.indexOf(Math.min(...tops))
    const p = { left: c * (colW + gap), top: tops[c] }
    tops[c] += (heights[k] ?? 0) + gap
    return p
  })
  const height = Math.max(0, Math.max(...tops) - gap)
  const ready = width > 0 && items.every((it) => heights[getKey(it)] !== undefined)

  return (
    <div {...rest} ref={mergeRefs(box, rest.ref)} role={ariaLabel ? 'list' : undefined} aria-label={ariaLabel} className={`relative ${className ?? ''}`} style={{ ...rest.style, height: ready ? height : undefined }}>
      {items.map((it, i) => {
        const k = getKey(it)
        return (
          <div
            key={k}
            role={ariaLabel ? 'listitem' : undefined}
            ref={(el) => {
              if (el) nodes.current.set(k, el)
              else nodes.current.delete(k)
            }}
            className={ready ? 'absolute transition-[left,top] duration-300 motion-reduce:transition-none' : 'mb-4 opacity-0'}
            style={ready ? { left: pos[i].left, top: pos[i].top, width: colW } : { width: colW || undefined }}
          >
            {render(it, i)}
          </div>
        )
      })}
    </div>
  )
}

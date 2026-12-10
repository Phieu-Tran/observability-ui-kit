'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Grip } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'

export interface SortableListProps<T> extends DomProps {
  items: T[]
  getKey: (item: T) => string
  /** Plain-text name used for the handle and announcements. */
  getLabel: (item: T) => string
  render: (item: T, state: { index: number; picked: boolean }) => ReactNode
  onReorder: (items: T[]) => void
  'aria-label': string
  className?: string
}

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list]
  const [x] = next.splice(from, 1)
  next.splice(to, 0, x)
  return next
}

/**
 * Reorder items by dragging the handle with a mouse, a finger or a pen (pointer events, so it works on phones), or
 * from the keyboard (dnd-kit / AntD drag sorting): focus a handle, Space to pick up, ↑/↓ to move, Space to drop,
 * Esc to cancel. Every step is announced.
 */
export function SortableList<T>({ items, getKey, getLabel, render, onReorder, 'aria-label': ariaLabel, className, ...rest }: SortableListProps<T>) {
  const [picked, setPicked] = useState<string | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const snapshot = useRef<T[] | null>(null)
  const handles = useRef(new Map<string, HTMLButtonElement>())
  const rows = useRef(new Map<string, HTMLLIElement>())
  const latest = useRef({ items, onReorder })
  useLayoutEffect(() => {
    latest.current = { items, onReorder }
  })
  const id = useId()
  const n = items.length

  const refocus = (key: string) => requestAnimationFrame(() => handles.current.get(key)?.focus())

  const onKeyDown = (e: KeyboardEvent, item: T, index: number) => {
    const key = getKey(item)
    const label = getLabel(item)
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      if (picked === key) {
        setPicked(null)
        snapshot.current = null
        setMessage(`${label} dropped at position ${index + 1} of ${n}.`)
      } else {
        setPicked(key)
        snapshot.current = items
        setMessage(`${label} picked up, position ${index + 1} of ${n}. Use the up and down arrows to move, Space to drop, Escape to cancel.`)
      }
    } else if (picked === key && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault()
      const to = index + (e.key === 'ArrowUp' ? -1 : 1)
      if (to < 0 || to >= n) return
      onReorder(move(items, index, to))
      setMessage(`${label} moved to position ${to + 1} of ${n}.`)
      refocus(key)
    } else if (picked === key && (e.key === 'Escape' || e.key === 'Tab')) {
      if (e.key === 'Escape') e.preventDefault()
      if (snapshot.current && e.key === 'Escape') {
        onReorder(snapshot.current)
        const back = snapshot.current.findIndex((x) => getKey(x) === key)
        setMessage(`Cancelled. ${label} returned to position ${back + 1} of ${n}.`)
        refocus(key)
      }
      snapshot.current = null
      setPicked(null)
    }
  }

  // Pointer drag: the row moves as soon as the pointer passes the middle of another row (so rows don't flicker);
  // listening on window keeps the drag alive when the pointer leaves the handle.
  useEffect(() => {
    if (!dragging) return
    const onMove = (e: PointerEvent) => {
      const { items: list, onReorder: reorder } = latest.current
      const from = list.findIndex((x) => getKey(x) === dragging)
      if (from === -1) return
      const to = list.filter((x) => getKey(x) !== dragging).filter((x) => {
        const r = rows.current.get(getKey(x))?.getBoundingClientRect()
        return r && r.top + r.height / 2 < e.clientY
      }).length
      if (to !== from) reorder(move(list, from, to))
    }
    const onUp = () => {
      const { items: list } = latest.current
      const at = list.findIndex((x) => getKey(x) === dragging)
      const item = list[at]
      if (item) setMessage(`${getLabel(item)} dropped at position ${at + 1} of ${list.length}.`)
      setDragging(null)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [dragging, getKey, getLabel])

  return (
    <>
      <p id={`${id}-help`} className="sr-only">
        Press Space to pick up an item, the up and down arrows to move it, Space to drop it, Escape to cancel.
      </p>
      <ul {...rest} aria-label={ariaLabel} className={`flex flex-col gap-1.5 ${className ?? ''}`}>
        {items.map((item, index) => {
          const key = getKey(item)
          const isPicked = picked === key || dragging === key
          return (
            <li
              key={key}
              ref={(el) => {
                if (el) rows.current.set(key, el)
                else rows.current.delete(key)
              }}
              className={`flex items-center gap-2 rounded-2xl border bg-surface px-2 py-2 transition-[box-shadow,border-color] motion-reduce:transition-none ${isPicked ? 'z-10 border-accent shadow-overlay' : 'border-separator'} ${dragging ? 'select-none' : ''}`}
            >
              <button
                ref={(el) => {
                  if (el) handles.current.set(key, el)
                  else handles.current.delete(key)
                }}
                type="button"
                aria-label={`Reorder ${getLabel(item)}, position ${index + 1} of ${n}`}
                aria-describedby={`${id}-help`}
                aria-pressed={picked === key}
                onKeyDown={(e) => onKeyDown(e, item, index)}
                onPointerDown={(e) => {
                  if (e.button !== 0) return
                  e.preventDefault()
                  setDragging(key)
                }}
                onBlur={() => {
                  if (picked === key) {
                    setPicked(null)
                    snapshot.current = null
                  }
                }}
                className="flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted outline-none hover:bg-default focus-visible:ring-2 focus-visible:ring-focus active:cursor-grabbing aria-pressed:bg-accent-soft aria-pressed:text-accent"
              >
                <Grip className="size-4" aria-hidden />
              </button>
              <div className="min-w-0 flex-1">{render(item, { index, picked: isPicked })}</div>
            </li>
          )
        })}
      </ul>
      <p className="sr-only" aria-live="assertive">
        {message}
      </p>
    </>
  )
}

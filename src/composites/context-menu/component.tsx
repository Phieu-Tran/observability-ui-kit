'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Dropdown, Kbd, Label, Separator } from '@heroui/react'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface ContextMenuItem {
  id: string
  label: string
  icon?: ReactNode
  /** Shown at the end of the row, e.g. "Ctrl+C" (the shortcut itself is yours to handle). */
  shortcut?: string
  /** Red, for Delete. */
  danger?: boolean
  isDisabled?: boolean
  /** A submenu. */
  children?: ContextMenuEntry[]
}

/** An item, or a line between groups. */
export type ContextMenuEntry = ContextMenuItem | 'separator'

export interface ContextMenuProps extends DomProps {
  /** The area that opens the menu on right-click, long-press, Shift + F10 or the Menu key. */
  children: ReactNode
  /** Items, or a function of the element that was clicked (a different menu per row). */
  items: ContextMenuEntry[] | ((target: HTMLElement) => ContextMenuEntry[])
  onAction: (id: string, target: HTMLElement) => void
  /** Names the menu for screen readers. */
  'aria-label'?: string
  /** Leave the browser's own menu alone. */
  isDisabled?: boolean
  /** Open on a 500 ms press on touch screens (default true). */
  longPress?: boolean
  className?: string
}

function renderEntries(entries: ContextMenuEntry[], prefix = ''): ReactNode[] {
  return entries.map((e, i) => {
    if (e === 'separator') return <Separator key={`${prefix}sep${i}`} />
    const body = (
      <>
        {e.icon && (
          <span className="size-4 shrink-0 text-muted [&>svg]:size-4" aria-hidden>
            {e.icon}
          </span>
        )}
        <Label>{e.label}</Label>
        {e.shortcut && (
          <Kbd className="ms-auto" slot="keyboard" variant="light">
            <Kbd.Content>{e.shortcut}</Kbd.Content>
          </Kbd>
        )}
      </>
    )
    if (e.children?.length) {
      return (
        <Dropdown.SubmenuTrigger key={e.id}>
          <Dropdown.Item id={e.id} textValue={e.label} isDisabled={e.isDisabled}>
            {body}
            <Dropdown.SubmenuIndicator />
          </Dropdown.Item>
          <Dropdown.Popover>
            <Dropdown.Menu aria-label={e.label}>{renderEntries(e.children, `${e.id}-`)}</Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown.SubmenuTrigger>
      )
    }
    return (
      <Dropdown.Item key={e.id} id={e.id} textValue={e.label} isDisabled={e.isDisabled} variant={e.danger ? 'danger' : 'default'}>
        {body}
      </Dropdown.Item>
    )
  })
}

/**
 * A menu at the pointer on right-click (long-press on touch, Shift + F10 or the Menu key from the keyboard), for rows,
 * files and cards (AntD Dropdown trigger="contextMenu", Radix ContextMenu). Items can depend on what was clicked.
 */
export function ContextMenu({ children, items, onAction, 'aria-label': ariaLabel, isDisabled, longPress = true, className, ...rest }: ContextMenuProps) {
  const { t } = useKitI18n()
  const [open, setOpen] = useState<{ x: number; y: number; target: HTMLElement; entries: ContextMenuEntry[] } | null>(null)
  const anchor = useRef<HTMLSpanElement>(null)
  const press = useRef<{ timer: ReturnType<typeof setTimeout>; x: number; y: number } | null>(null)

  const show = (x: number, y: number, target: HTMLElement) => {
    const entries = typeof items === 'function' ? items(target) : items
    if (entries.length) setOpen({ x, y, target, entries })
  }
  const cancelPress = () => {
    if (press.current) clearTimeout(press.current.timer)
    press.current = null
  }

  return (
    <div
      {...rest}
      className={className}
      onContextMenu={(e) => {
        if (isDisabled) return
        e.preventDefault()
        show(e.clientX, e.clientY, e.target as HTMLElement)
      }}
      onKeyDown={(e) => {
        if (isDisabled || !((e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu')) return
        e.preventDefault()
        const target = e.target as HTMLElement
        const r = target.getBoundingClientRect()
        show(r.left + Math.min(24, r.width / 2), r.top + Math.min(r.height, 32), target)
      }}
      onPointerDown={(e) => {
        if (isDisabled || !longPress || e.pointerType !== 'touch') return
        const target = e.target as HTMLElement
        const { clientX: x, clientY: y } = e
        press.current = { x, y, timer: setTimeout(() => show(x, y, target), 500) }
      }}
      onPointerMove={(e) => {
        if (press.current && Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > 8) cancelPress()
      }}
      onPointerUp={cancelPress}
      onPointerCancel={cancelPress}
    >
      {children}
      <span ref={anchor} aria-hidden className="pointer-events-none fixed size-px" style={{ left: open?.x ?? 0, top: open?.y ?? 0 }} />
      <Dropdown isOpen={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <Dropdown.Popover triggerRef={anchor} placement="bottom start" offset={2} shouldFlip className="min-w-48">
          <Dropdown.Menu
            aria-label={ariaLabel ?? t('contextMenu.label')}
            autoFocus="first"
            onAction={(key) => {
              if (open) onAction(String(key), open.target)
            }}
          >
            {open ? renderEntries(open.entries) : []}
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
    </div>
  )
}

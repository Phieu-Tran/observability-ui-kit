'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { Drawer, Tabs } from '@heroui/react'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface EntityTab {
  id: string
  label: string
  /** Count after the label: 3 events, 2 containers. */
  count?: number
  content: ReactNode
}

export interface EntityDrawerProps extends DomProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  /** The kind of thing, above the title: Pod, Host, Service, Span, Alert. */
  kind: string
  title: ReactNode
  /** Under the title: namespace, owner, site. */
  subtitle?: ReactNode
  /** Leading icon tile. */
  icon?: ReactNode
  /** A StatusDot or chip beside the kind. */
  status?: ReactNode
  /** Header buttons: Open logs, Restart, Silence. */
  actions?: ReactNode
  /** Sections as tabs. Without tabs, children are the body. */
  tabs?: EntityTab[]
  /** Controlled tab, so the page can keep it in the URL. */
  selectedTab?: string
  onTabChange?: (id: string) => void
  children?: ReactNode
  footer?: ReactNode
  /** Starting width in px on screens from sm up; phones always get the full width. */
  defaultWidth?: number
  minWidth?: number
  /** Let people drag the start edge (or use arrow keys on it) to resize. */
  resizable?: boolean
  onWidthChange?: (width: number) => void
}

function useSmUp() {
  const q = '(min-width: 640px)'
  const [up, setUp] = useState(() => typeof window === 'undefined' || window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setUp(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return up
}

/**
 * The detail panel for any object in a list (Grafana, CloudWatch, Komodor side panels): it slides in from the end,
 * keeps the list visible behind it, can be widened by dragging its edge, and shows the same header for every kind,
 * with the content per kind passed in as tabs. The page owns which object is open, so it can keep it in the URL.
 */
export function EntityDrawer({
  isOpen,
  onOpenChange,
  kind,
  title,
  subtitle,
  icon,
  status,
  actions,
  tabs,
  selectedTab,
  onTabChange,
  children,
  footer,
  defaultWidth = 560,
  minWidth = 380,
  resizable = true,
  onWidthChange,
  ...rest
}: EntityDrawerProps) {
  const smUp = useSmUp()
  const { t } = useKitI18n()
  const [width, setWidth] = useState(defaultWidth)
  const drag = useRef<{ x: number; w: number } | null>(null)
  const max = () => Math.round(window.innerWidth * 0.92)
  const set = (w: number) => {
    const next = Math.min(Math.max(Math.round(w), minWidth), max())
    setWidth(next)
    onWidthChange?.(next)
  }
  // RTL: the drawer opens from the left, so the handle grows it the other way.
  const dir = () => (document.dir === 'rtl' ? -1 : 1)
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, w: width }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) set(drag.current.w + (drag.current.x - e.clientX) * dir())
  }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 80 : 24
    if (e.key === 'ArrowLeft') set(width + step * dir())
    else if (e.key === 'ArrowRight') set(width - step * dir())
    else if (e.key === 'Home') set(max())
    else if (e.key === 'End') set(minWidth)
    else return
    e.preventDefault()
  }

  return (
    <Drawer>
      <Drawer.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <Drawer.Content placement="right">
          <Drawer.Dialog {...rest} className="relative w-full max-w-full sm:max-w-[92vw]" style={{ ...rest.style, ...(smUp ? { width } : {}) }}>
            {resizable && smUp && (
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label={t('drawer.resize')}
                aria-valuemin={minWidth}
                aria-valuemax={typeof window === 'undefined' ? undefined : max()}
                aria-valuenow={width}
                tabIndex={0}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={() => (drag.current = null)}
                onKeyDown={onKey}
                className="group absolute inset-y-0 start-0 z-10 flex w-2 cursor-col-resize touch-none justify-center outline-none"
              >
                <span className="my-auto h-10 w-1 rounded-full bg-default transition-colors group-hover:bg-muted group-focus-visible:bg-focus" />
              </div>
            )}
            <Drawer.CloseTrigger />
            <Drawer.Header className="flex flex-col gap-3 pe-12">
              <div className="flex items-start gap-3">
                {icon && <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-secondary text-muted [&>svg]:size-5" aria-hidden>{icon}</span>}
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-muted uppercase">
                    {kind}
                    {status && <span className="tracking-normal normal-case">{status}</span>}
                  </span>
                  <Drawer.Heading className="truncate font-mono text-base">{title}</Drawer.Heading>
                  {subtitle && <span className="truncate text-sm text-muted">{subtitle}</span>}
                </div>
              </div>
              {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
            </Drawer.Header>
            <Drawer.Body className="flex flex-col gap-4">
              {tabs?.length ? (
                <Tabs selectedKey={selectedTab} onSelectionChange={onTabChange ? (k) => onTabChange(String(k)) : undefined} defaultSelectedKey={selectedTab ? undefined : tabs[0].id}>
                  <Tabs.ListContainer>
                    <Tabs.List aria-label={`${kind} details`}>
                      {tabs.map((t) => (
                        <Tabs.Tab key={t.id} id={t.id}>
                          {t.label}
                          {t.count !== undefined && <span className="ms-1.5 text-xs text-muted tabular-nums">{t.count}</span>}
                          <Tabs.Indicator />
                        </Tabs.Tab>
                      ))}
                    </Tabs.List>
                  </Tabs.ListContainer>
                  {tabs.map((t) => (
                    <Tabs.Panel key={t.id} id={t.id} className="px-0 pt-4">
                      {t.content}
                    </Tabs.Panel>
                  ))}
                </Tabs>
              ) : (
                children
              )}
            </Drawer.Body>
            {footer && <Drawer.Footer>{footer}</Drawer.Footer>}
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  )
}

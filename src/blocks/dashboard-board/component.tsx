'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Card, Disclosure, Switch, Tabs } from '@heroui/react'
import { Display, Pause, PlayFill, Xmark } from '@gravity-ui/icons'
import { Tree, type TreeNode } from '../../composites/tree/component'
import { Widget, type WidgetLegendItem, type WidgetStatus } from '../../composites/widget/component'
import { mergeRefs, type DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface BoardPanel {
  id: string
  title: string
  /** Columns out of 12 on wide screens. */
  span?: 3 | 4 | 6 | 8 | 12
  /** No data in the current range: hidden when "Hide empty panels" is on. */
  empty?: boolean
  content: ReactNode
  /** A line under the title: unit, scope, what the panel answers. */
  description?: ReactNode
  /** Series dots in the header (palette slots), when the chart has no legend of its own. */
  legend?: WidgetLegendItem[]
  /** Header controls: QueryInspector, a menu. */
  actions?: ReactNode
  /** Source or last update under the panel. */
  footer?: ReactNode
  /** Loading or failed (with Retry when onRetry is set); `empty` above wins for "no data". */
  status?: WidgetStatus
  onRetry?: () => void
  /** Content edge to edge (tables, maps, KPI groups). */
  flush?: boolean
}

export interface BoardRow {
  id: string
  title: string
  /** Starts collapsed. */
  collapsed?: boolean
  panels: BoardPanel[]
}

export interface BoardTab {
  id: string
  label: string
  rows: BoardRow[]
}

export interface DashboardBoardProps extends DomProps {
  tabs: BoardTab[]
  /** Seconds per tab in TV mode. */
  rotateEvery?: number
  /** Show the outline (tabs › rows › panels) beside the board. */
  outline?: boolean
  /** Extra controls in the toolbar: time range, variables. */
  toolbar?: ReactNode
}

const SPAN = { 3: 'lg:col-span-3', 4: 'lg:col-span-4', 6: 'lg:col-span-6', 8: 'lg:col-span-8', 12: 'lg:col-span-12' } as const

/**
 * A dashboard as tabs of collapsible rows of panels (Grafana 12 dynamic dashboards): an outline to jump to any panel,
 * "Hide empty panels", and a TV mode that goes full screen and rotates the tabs (PRTG / NOC walls), with pause.
 */
export function DashboardBoard({ tabs, rotateEvery = 15, outline = true, toolbar, ...rest }: DashboardBoardProps) {
  const { t: say } = useKitI18n()
  const [tab, setTab] = useState(tabs[0]?.id)
  const [open, setOpen] = useState<Set<string>>(() => new Set(tabs.flatMap((t) => t.rows.filter((r) => !r.collapsed).map((r) => r.id))))
  const [hideEmpty, setHideEmpty] = useState(false)
  const [tv, setTv] = useState(false)
  const [playing, setPlaying] = useState(true)
  const root = useRef<HTMLDivElement>(null)

  // TV mode: full screen when the browser allows it, rotate tabs, Escape leaves.
  useEffect(() => {
    if (!tv || !playing) return
    const t = setInterval(() => setTab((cur) => tabs[(tabs.findIndex((x) => x.id === cur) + 1) % tabs.length].id), rotateEvery * 1000)
    return () => clearInterval(t)
  }, [tv, playing, tabs, rotateEvery])
  useEffect(() => {
    const off = () => !document.fullscreenElement && setTv(false)
    document.addEventListener('fullscreenchange', off)
    return () => document.removeEventListener('fullscreenchange', off)
  }, [])
  const enterTv = () => {
    setTv(true)
    setPlaying(true)
    root.current?.requestFullscreen?.().catch(() => {})
  }
  const exitTv = () => {
    setTv(false)
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  }

  const tree: TreeNode[] = tabs.map((t) => ({
    id: `tab:${t.id}`,
    label: t.label,
    children: t.rows.map((r) => ({ id: `row:${t.id}:${r.id}`, label: r.title, children: r.panels.filter((p) => !(hideEmpty && p.empty)).map((p) => ({ id: `panel:${t.id}:${r.id}:${p.id}`, label: p.title })) })),
  }))
  const jump = (id: string) => {
    const [kind, t, r, p] = id.split(':')
    if (kind === 'tab') return setTab(t)
    setTab(t)
    setOpen((o) => new Set(o).add(r))
    // After the tab renders, scroll to the row or panel and move focus there.
    setTimeout(() => {
      const el = document.getElementById(kind === 'row' ? `row-${r}` : `panel-${p}`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      el?.focus({ preventScroll: true })
    }, 50)
  }

  return (
    <div {...rest} ref={mergeRefs(root, rest.ref)} className={tv ? 'fixed inset-0 z-50 overflow-auto bg-background p-6' : ''}>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {toolbar}
        <Switch isSelected={hideEmpty} onChange={setHideEmpty} className="ms-auto">
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            {say('dash.hideEmpty')}
          </Switch.Content>
        </Switch>
        {tv ? (
          <>
            <Button size="sm" variant="secondary" onPress={() => setPlaying((p) => !p)}>
              {playing ? <Pause /> : <PlayFill />}
              {playing ? say('dash.pause') : say('dash.resume')}
            </Button>
            <Button size="sm" variant="secondary" onPress={exitTv}>
              <Xmark />
              {say('dash.exitTv')}
            </Button>
          </>
        ) : (
          <Button size="sm" variant="secondary" onPress={enterTv}>
            <Display />
            {say('dash.tv')}
          </Button>
        )}
      </div>
      <div className={`grid grid-cols-[minmax(0,1fr)] items-start gap-4 ${outline && !tv ? 'lg:grid-cols-[14rem_minmax(0,1fr)]' : ''}`}>
        {outline && !tv && (
          <Card className="hidden lg:block lg:sticky lg:top-20">
            <Card.Header>
              <Card.Title>{say('dash.outline')}</Card.Title>
            </Card.Header>
            <Card.Content>
              <Tree aria-label={say('dash.outlineLabel')} items={tree} defaultExpandedKeys={tree.map((t) => t.id)} selectionMode="none" onAction={(n) => jump(n.id)} />
            </Card.Content>
          </Card>
        )}
        <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))} className="min-w-0">
          <Tabs.ListContainer>
            <Tabs.List aria-label={say('dash.tabs')}>
              {tabs.map((t) => (
                <Tabs.Tab key={t.id} id={t.id}>
                  {t.label}
                  <Tabs.Indicator />
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Tabs.ListContainer>
          {tabs.map((t) => (
            <Tabs.Panel key={t.id} id={t.id} className="flex flex-col gap-4 px-0 pt-4">
              {tv && <p className="sr-only" aria-live="polite">{say('dash.showing', { name: t.label })}</p>}
              {t.rows.map((r) => {
                const panels = r.panels.filter((p) => !(hideEmpty && p.empty))
                return (
                  <Disclosure
                    key={r.id}
                    isExpanded={open.has(r.id)}
                    onExpandedChange={(x) =>
                      setOpen((o) => {
                        const n = new Set(o)
                        if (x) n.add(r.id)
                        else n.delete(r.id)
                        return n
                      })
                    }
                  >
                    <Disclosure.Heading>
                      <Button slot="trigger" variant="ghost" size="sm" id={`row-${r.id}`} className="justify-start px-1 text-sm font-semibold">
                        <Disclosure.Indicator />
                        {r.title}
                        <span className="text-xs font-normal text-muted">
                          {panels.length} panel{panels.length === 1 ? '' : 's'}
                          {hideEmpty && panels.length < r.panels.length ? ` · ${r.panels.length - panels.length} empty hidden` : ''}
                        </span>
                      </Button>
                    </Disclosure.Heading>
                    <Disclosure.Content>
                      <Disclosure.Body className="grid gap-4 pt-2 lg:grid-cols-12">
                        {panels.map((p) => (
                          <Widget
                            key={p.id}
                            id={`panel-${p.id}`}
                            tabIndex={-1}
                            headingLevel={4}
                            title={p.title}
                            description={p.description}
                            legend={p.legend}
                            actions={p.actions}
                            footer={p.footer}
                            status={p.status ?? (p.empty ? 'empty' : 'ready')}
                            emptyText={say('dash.noData')}
                            onRetry={p.onRetry}
                            flush={p.flush}
                            className={`outline-none focus-visible:ring-2 focus-visible:ring-focus ${SPAN[p.span ?? 6]}`}
                          >
                            {p.content}
                          </Widget>
                        ))}
                      </Disclosure.Body>
                    </Disclosure.Content>
                  </Disclosure>
                )
              })}
            </Tabs.Panel>
          ))}
        </Tabs>
      </div>
    </div>
  )
}

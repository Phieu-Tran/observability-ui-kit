'use client'

import { useMemo, type ReactNode } from 'react'
import { Tree, type TreeNode } from '../../../composites/tree/component'
import { worstHealth, type HealthStatus } from '../honeycomb/component'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export interface HostNavNode {
  id: string
  label: string
  /** Leaves carry a status; groups roll up the worst status of their children. */
  status?: HealthStatus
  icon?: ReactNode
  /** Other words that find this node with `query`: IP addresses, aliases, an FQDN. A matching one is shown next to the label. */
  keywords?: string[]
  children?: HostNavNode[]
}

export interface HostNavigatorProps extends DomProps {
  items: HostNavNode[]
  'aria-label': string
  selectedId?: string | null
  /** A group or a host was picked; null when the selection was cleared. */
  onSelect?: (id: string | null) => void
  /** Only groups and hosts with a problem (critical, warning, no data). */
  problemsOnly?: boolean
  defaultExpandedKeys?: Iterable<string>
  /**
   * Find hosts: keep only hosts whose name or `keywords` (IP, alias), or a group above them, hold this text (any case),
   * open the groups down to each match and mark the matching text. Clear it to get the tree back as it was.
   */
  query?: string
  /** Colour of an OK dot; problems always use danger / warning. Match the Honeycomb next to it. */
  okTone?: 'neutral' | 'success' | 'accent'
  className?: string
}

const DOT: Record<HealthStatus, string> = {
  critical: 'bg-danger',
  warning: 'bg-warning',
  ok: 'bg-default-foreground/25',
  maintenance: 'bg-accent',
  unknown: 'border border-dashed border-muted',
}
const OK_DOT = { neutral: 'bg-default-foreground/25', success: 'bg-success', accent: 'bg-accent' } as const
const dotOf = (s: HealthStatus, okTone: keyof typeof OK_DOT) => (s === 'ok' ? OK_DOT[okTone] : s === 'maintenance' && okTone === 'accent' ? 'bg-default-foreground/60' : DOT[s])

const norm = (q?: string) => (q ?? '').trim().toLowerCase()

/**
 * The tree cut down to a search: hosts whose label or keywords, or a group above them, contain `query` (any case); `expanded`
 * opens every group down to a match; `hostIds` are the hosts kept, to filter a Honeycomb or table the same way.
 */
export function filterHostNav(items: HostNavNode[], query: string): { items: HostNavNode[]; expanded: string[]; hostIds: Set<string> } {
  const q = norm(query)
  const expanded: string[] = []
  const hostIds = new Set<string>()
  const walk = (n: HostNavNode, above: boolean, path: string[]): HostNavNode | null => {
    const hit = Boolean(q) && [n.label, ...(n.keywords ?? [])].some((w) => w.toLowerCase().includes(q))
    if (!n.children?.length) {
      if (!q || hit || above) {
        hostIds.add(n.id)
        if (hit) expanded.push(...path)
        return n
      }
      return null
    }
    const children = n.children.map((c) => walk(c, above || hit, [...path, n.id])).filter((c): c is HostNavNode => c !== null)
    if (!children.length) return null
    if (hit) expanded.push(...path)
    return { ...n, children }
  }
  const out = items.map((n) => walk(n, false, [])).filter((n): n is HostNavNode => n !== null)
  return { items: out, expanded: [...new Set(expanded)], hostIds }
}

const matchedKeyword = (n: HostNavNode, q: string) => (q && !n.label.toLowerCase().includes(q) ? n.keywords?.find((k) => k.toLowerCase().includes(q)) : undefined)

function Highlight({ text, query }: { text: string; query: string }) {
  const q = norm(query)
  const at = q ? text.toLowerCase().indexOf(q) : -1
  if (at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-sm bg-warning-soft text-foreground">{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  )
}

const leaves = (n: HostNavNode): HostNavNode[] => (n.children?.length ? n.children.flatMap(leaves) : [n])
const isProblem = (s: HealthStatus) => s === 'critical' || s === 'warning' || s === 'unknown'

/**
 * Sites, groups and hosts as a tree with a status dot on every row (Zabbix Host navigator): a group shows the worst status
 * below it and how many hosts have problems, so a collapsed tree still says where to look.
 */
export function HostNavigator({ items, 'aria-label': ariaLabel, selectedId, onSelect, problemsOnly, defaultExpandedKeys, query, okTone = 'accent', className, ...rest }: HostNavigatorProps) {
  const { t } = useKitI18n()
  const q = norm(query)
  const found = useMemo(() => (q ? filterHostNav(items, q) : null), [items, q])
  const tree = useMemo(() => {
    const build = (n: HostNavNode): TreeNode | null => {
      const hosts = leaves(n)
      const status = n.children?.length ? worstHealth(hosts.map((h) => h.status ?? 'unknown')) : (n.status ?? 'unknown')
      const problems = hosts.filter((h) => isProblem(h.status ?? 'unknown')).length
      if (problemsOnly && !isProblem(status)) return null
      const children = n.children?.map(build).filter((c): c is TreeNode => c !== null)
      const group = Boolean(n.children?.length)
      return {
        id: n.id,
        textValue: `${n.label}, ${t(`health.${status}`)}${group ? `, ${t('hosts.problems', { problems, total: hosts.length })}` : ''}`,
        icon: n.icon,
        label: (
          <span className="flex min-w-0 flex-1 items-center gap-2">
            <span className={`size-2 shrink-0 rounded-full ${dotOf(status, okTone)}`} aria-hidden />
            <span className="truncate">
              <Highlight text={n.label} query={q} />
            </span>
            {/* Found by an IP or alias rather than the name: show which, so the match makes sense. */}
            {matchedKeyword(n, q) && (
              <span className="truncate font-mono text-xs text-muted">
                <Highlight text={matchedKeyword(n, q)!} query={q} />
              </span>
            )}
            {group && (
              <span className={`ms-auto ps-2 text-xs tabular-nums ${problems ? 'font-medium text-foreground' : 'text-muted'}`} aria-hidden>
                {problems ? `${problems}/${hosts.length}` : hosts.length}
              </span>
            )}
          </span>
        ),
        children,
      }
    }
    return (found?.items ?? items).map(build).filter((n): n is TreeNode => n !== null)
  }, [items, found, q, problemsOnly, okTone, t])

  if (q && !tree.length) {
    return (
      <p {...rest} role="status" className={['px-1 py-2 text-sm text-muted', className].filter(Boolean).join(' ')}>
        {t('hosts.noMatch', { query: query!.trim() })}
      </p>
    )
  }

  return (
    <Tree {...rest}
      // A new search opens the groups down to its matches; clearing it puts the tree back as it was.
      key={q ? `q:${q}` : 'all'}
      aria-label={ariaLabel}
      items={tree}
      selectionMode="single"
      selectedKeys={new Set(selectedId ? [selectedId] : [])}
      onSelectionChange={(keys) => onSelect?.([...keys][0] ?? null)}
      defaultExpandedKeys={found ? found.expanded : (defaultExpandedKeys ?? items.map((n) => n.id))}
      className={className}
    />
  )
}

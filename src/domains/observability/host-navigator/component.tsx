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

const leaves = (n: HostNavNode): HostNavNode[] => (n.children?.length ? n.children.flatMap(leaves) : [n])
const isProblem = (s: HealthStatus) => s === 'critical' || s === 'warning' || s === 'unknown'

/**
 * Sites, groups and hosts as a tree with a status dot on every row (Zabbix Host navigator): a group shows the worst status
 * below it and how many hosts have problems, so a collapsed tree still says where to look.
 */
export function HostNavigator({ items, 'aria-label': ariaLabel, selectedId, onSelect, problemsOnly, defaultExpandedKeys, okTone = 'accent', className, ...rest }: HostNavigatorProps) {
  const { t } = useKitI18n()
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
            <span className="truncate">{n.label}</span>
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
    return items.map(build).filter((n): n is TreeNode => n !== null)
  }, [items, problemsOnly, okTone, t])

  return (
    <Tree {...rest}
      aria-label={ariaLabel}
      items={tree}
      selectionMode="single"
      selectedKeys={new Set(selectedId ? [selectedId] : [])}
      onSelectionChange={(keys) => onSelect?.([...keys][0] ?? null)}
      defaultExpandedKeys={defaultExpandedKeys ?? items.map((n) => n.id)}
      className={className}
    />
  )
}

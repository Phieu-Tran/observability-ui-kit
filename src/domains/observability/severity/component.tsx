'use client'

import type { ReactNode } from 'react'
import { ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { ArrowDown, CircleExclamation, CircleInfo, OctagonXmark, TriangleExclamation } from '@gravity-ui/icons'
import { tv } from 'tailwind-variants'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

/** One severity scale for alerts, incidents, problems and issues (Dynatrace's 5 levels). */
export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info'

export const SEVERITY_ORDER: Severity[] = ['critical', 'high', 'medium', 'low', 'info']

export const SEVERITY: Record<Severity, { label: string; level: number; icon: ReactNode }> = {
  critical: { label: 'Critical', level: 1, icon: <OctagonXmark /> },
  high: { label: 'High', level: 2, icon: <CircleExclamation /> },
  medium: { label: 'Medium', level: 3, icon: <TriangleExclamation /> },
  low: { label: 'Low', level: 4, icon: <ArrowDown /> },
  info: { label: 'Info', level: 5, icon: <CircleInfo /> },
}

const badge = tv({
  base: 'inline-flex shrink-0 items-center gap-1 rounded-full font-medium whitespace-nowrap [&>svg]:shrink-0',
  variants: {
    severity: {
      // Only the top two are red; the shape of the icon tells them apart, not only the shade.
      critical: 'bg-danger text-danger-foreground',
      high: 'bg-danger-soft text-danger-soft-foreground',
      medium: 'bg-warning-soft text-warning-soft-foreground',
      low: 'bg-default text-foreground',
      info: 'bg-accent-soft text-accent-soft-foreground',
    },
    size: { sm: 'h-5 px-1.5 text-[11px] [&>svg]:size-3', md: 'h-6 px-2 text-xs [&>svg]:size-3.5' },
  },
  defaultVariants: { size: 'sm' },
})

export interface SeverityBadgeProps extends DomProps {
  severity: Severity
  /** "S1 Critical" instead of "Critical", for teams that speak in levels. */
  showLevel?: boolean
  size?: 'sm' | 'md'
  className?: string
}

/** A severity as an icon, a word and (optionally) its level: never colour alone. */
export function SeverityBadge({ severity, showLevel, size, className, ...rest }: SeverityBadgeProps) {
  const { t } = useKitI18n()
  const s = SEVERITY[severity]
  const label = t(`severity.level.${severity}`)
  return (
    <span {...rest} className={badge({ severity, size, className })}>
      <span className="flex" aria-hidden>
        {s.icon}
      </span>
      {showLevel ? `S${s.level} ${label}` : label}
    </span>
  )
}

export interface SeverityFilterProps extends DomProps {
  /** How many items have each severity. */
  counts: Partial<Record<Severity, number>>
  /** Severities shown; all when empty. */
  value: Severity[]
  onChange: (value: Severity[]) => void
  'aria-label'?: string
}

/** "Problems by severity" as a filter: one toggle per level with its count (Zabbix widget, Dynatrace filter). */
export function SeverityFilter({ counts, value, onChange, 'aria-label': ariaLabel, ...rest }: SeverityFilterProps) {
  const { t } = useKitI18n()
  return (
    <ToggleButtonGroup {...rest} aria-label={ariaLabel ?? t('severity.label')} size="sm" selectionMode="multiple" selectedKeys={value} onSelectionChange={(k) => onChange(SEVERITY_ORDER.filter((s) => k.has(s)))} className="max-w-full justify-start self-start overflow-x-auto">
      {SEVERITY_ORDER.map((s, i) => (
        <ToggleButton key={s} id={s}>
          {i > 0 && <ToggleButtonGroup.Separator />}
          <span className={badge({ severity: s, className: 'h-auto bg-transparent p-0 text-current [&>svg]:size-3.5' })} aria-hidden>
            {SEVERITY[s].icon}
          </span>
          {t(`severity.level.${s}`)}
          <span className="ms-1 text-muted tabular-nums">{counts[s] ?? 0}</span>
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}

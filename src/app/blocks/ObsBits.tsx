import { Chip, Tooltip } from '@heroui/react'
import type { Level, Service, ServiceStatus } from '../data/telemetry'
import { StatusDot } from '../../composites/status-dot/component'

export const LEVEL_TONE: Record<Level, 'danger' | 'warning' | 'accent' | 'default'> = { ERROR: 'danger', WARN: 'warning', INFO: 'accent', DEBUG: 'default' }

export function LevelChip({ level }: { level: Level }) {
  return (
    <Chip size="sm" variant="soft" color={LEVEL_TONE[level]} className="font-mono">
      {level}
    </Chip>
  )
}

export function ServiceState({ status }: { status: ServiceStatus }) {
  return <StatusDot status={status === 'operational' ? 'success' : status === 'degraded' ? 'warning' : 'error'} label={status} size="sm" />
}

/** 90 daily cells of availability with a tooltip per day (Tabler tracking / uptime). */
export function UptimeBar({ service }: { service: Service }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex h-8 items-stretch gap-[2px]" role="img" aria-label={`${service.name}: ${service.uptime}% uptime over 90 days`}>
        {service.history.map((v, i) => {
          const tone = v >= 0.999 ? 'bg-success' : v >= 0.95 ? 'bg-warning' : 'bg-danger'
          const day = 89 - i
          return (
            <Tooltip key={i} delay={0} closeDelay={0}>
              <span className={`min-w-[2px] flex-1 rounded-[2px] ${tone}`} tabIndex={-1} aria-hidden />
              <Tooltip.Content>
                <p className="text-xs">
                  {day === 0 ? 'Today' : `${day} days ago`}: {(v * 100).toFixed(2)}% available
                </p>
              </Tooltip.Content>
            </Tooltip>
          )
        })}
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>90 days ago</span>
        <span>{service.uptime}% uptime</span>
        <span>Today</span>
      </div>
    </div>
  )
}

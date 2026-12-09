import { UptimeBar as KitUptimeBar } from '../../composites/uptime-bar/component'
import type { Level, Service, ServiceStatus } from '../data/telemetry'
import { StatusDot } from '../../composites/status-dot/component'

const LEVEL_DOT = { ERROR: 'error', WARN: 'warning', INFO: 'info', DEBUG: 'offline' } as const

/** Log level as a quiet mono badge with a colored dot (readable in light and dark). */
export function LevelChip({ level }: { level: Level }) {
  return <StatusDot status={LEVEL_DOT[level]} label={<span className="font-mono text-[11px] tracking-wide">{level}</span>} size="sm" variant="badge" />
}

export function ServiceState({ status }: { status: ServiceStatus }) {
  return <StatusDot status={status === 'operational' ? 'success' : status === 'degraded' ? 'warning' : 'error'} label={status} size="sm" />
}

/** 90 daily cells of availability with a tooltip per day (Tabler tracking / uptime). */
/** 90-day availability for a service, on the kit's UptimeBar. */
export function UptimeBar({ service }: { service: Service }) {
  return <KitUptimeBar name={service.name} data={service.history} />
}

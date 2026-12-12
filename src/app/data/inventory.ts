// Host inventory for the host-centric pages: one record per host, with every service (scrape target) on it and every
// project it serves. Hosts, services and projects are many-to-many: a host runs several services and serves several
// projects, a service runs on many hosts. In Prometheus the project is a `project` label set by relabelling (several
// values joined with commas); the demo derives it from the host name.
import type { HealthStatus } from '../../domains/observability/honeycomb/component'
import { PROBES, scrapeMock } from './exporters'
import { fleetHosts, infraHosts, type HostEnv, type InfraHost } from './infra'
import type { ScrapeTarget } from './prom'

/** Instance → host: drop the scheme, the port and the path ("https://a.io/x" → "a.io", "sgp-pg-01:9187" → "sgp-pg-01"). */
export const hostOf = (instance: string) => instance.replace(/^[a-z]+:\/\//i, '').split(/[/:]/)[0]

/** Every target of the demo: the exporters, plus blackbox TCP / ICMP probes (they point at hosts). */
export function demoTargets(size: 'demo' | 'large'): ScrapeTarget[] {
  const base = scrapeMock()
  const probes: ScrapeTarget[] = PROBES.filter((p) => p.job !== 'blackbox-http').map((p, i) => ({
    job: p.job,
    instance: p.instance,
    health: p.up ? 'up' : 'down',
    lastScrapeAgo: 2 + ((i * 5) % 13),
    lastScrapeDuration: p.up ? 0.004 + (i % 4) * 0.002 : 5,
    lastError: p.up ? '' : 'probe failed: connection refused',
    scrapeInterval: '30s',
  }))
  if (size === 'demo') return [...base, ...probes]
  // The large fleet: one OS exporter target per generated host; unreachable or silent hosts are down.
  const known = new Set(infraHosts.map((h) => h.id))
  const extra: ScrapeTarget[] = fleetHosts('large')
    .filter((h) => !known.has(h.id))
    .map((h, i) => {
      const win = h.os.startsWith('Windows')
      const down = h.status === 'unknown' || h.problems[0] === 'Host unreachable (ICMP)'
      return {
        job: win ? 'windows' : 'node',
        instance: `${h.id}:${win ? 9182 : 9100}`,
        health: down ? 'down' : 'up',
        lastScrapeAgo: down ? 600 : 1 + ((i * 7) % 14),
        lastScrapeDuration: down ? 10 : 0.01 + (i % 9) * 0.004,
        lastError: down ? `Get "http://${h.id}:${win ? 9182 : 9100}/metrics": context deadline exceeded` : '',
        scrapeInterval: '15s',
      }
    })
  return [...base, ...probes, ...extra]
}

/** The projects a host serves: shared hosts (Kafka, Kubernetes nodes, a Postgres with two databases) serve several. */
export function projectsOf(id: string): string[] {
  const n = Number(id.match(/(\d+)$/)?.[1] ?? 0)
  if (/^sgp-pg-0[12]$/.test(id)) return ['billing']
  if (id === 'sgp-pg-03') return ['checkout', 'billing']
  if (id === 'sgp-pg-04' || /^sgp-vm-0[34]$/.test(id)) return ['logging']
  if (id === 'sgp-vm-01') return ['data-platform', 'checkout', 'crm-app']
  if (id === 'sgp-vm-02') return ['logging', 'search']
  if (/^(sgp-k8s|fra-k8s)/.test(id)) return n % 2 ? ['platform', 'checkout', 'billing'] : ['platform', 'crm-app']
  if (/^fra-redis/.test(id)) return ['checkout', 'crm-app']
  if (/^(sgp-sw|hcm-fw)/.test(id)) return ['network']
  if (/^fra-nfs/.test(id)) return ['shared-storage', 'logging']
  if (/^hcm-win/.test(id)) return ['office']
  if (/^(sgp-stg|stg-k8s|fra-stg)/.test(id)) return n % 5 ? ['staging'] : ['staging', 'checkout']
  if (/^fra-vsp/.test(id)) return ['mail']
  if (/^hcm-lab/.test(id)) return ['lab']
  if (/^fra-vm/.test(id)) return n % 3 ? ['outsource'] : ['outsource', 'partner-portal']
  if (/^sgp-vm/.test(id)) return n % 4 === 0 ? ['ai-platform'] : n % 3 === 0 ? ['crm-app', 'partner-portal'] : ['crm-app']
  return ['other']
}

export interface InventoryService {
  job: string
  instance: string
  up: boolean
  target: ScrapeTarget
}

export interface InventoryHost {
  id: string
  ip: string
  status: HealthStatus
  os: string
  site: string
  cluster: string
  env: HostEnv
  projects: string[]
  services: InventoryService[]
  cpu: number
  mem: number
  disk: number
  /** The first problem the host's alerts report, when any. */
  note?: string
}

const targetStatus = (t: ScrapeTarget): HealthStatus => (t.health === 'down' ? 'critical' : t.health === 'unknown' ? 'unknown' : 'ok')
const RANK: HealthStatus[] = ['critical', 'warning', 'unknown', 'maintenance', 'ok']
const worst = (l: HealthStatus[]) => RANK.find((s) => l.includes(s)) ?? 'ok'
const SITE_NET: Record<string, number> = { 'Singapore (sgp-1)': 10, 'Frankfurt (fra-1)': 20, 'Ho Chi Minh City office': 30 }

/** One record per host: its targets (services), its projects, and what the inventory knows (OS, site, load). */
export function inventory(targets: ScrapeTarget[], size: 'demo' | 'large'): InventoryHost[] {
  const known = new Map<string, InfraHost>(fleetHosts(size).map((h) => [h.id, h]))
  const by = new Map<string, ScrapeTarget[]>()
  targets.forEach((t) => by.set(hostOf(t.instance), [...(by.get(hostOf(t.instance)) ?? []), t]))
  // Hosts the inventory knows but nothing scrapes (no exporter yet) are hosts too.
  known.forEach((_, id) => by.has(id) || by.set(id, []))
  return [...by].map(([id, ts], i) => {
    const h = known.get(id)
    const fromTargets = worst(ts.map(targetStatus))
    const status = fromTargets !== 'ok' ? fromTargets : (h?.status ?? (ts.length ? 'ok' : 'unknown'))
    const net = SITE_NET[h?.site ?? ''] ?? 99
    return {
      id,
      ip: `10.${net}.${Math.floor(i / 250)}.${(i % 250) + 2}`,
      status,
      os: h?.os ?? 'unknown',
      site: h?.site ?? 'unknown',
      cluster: h?.cluster ?? 'unknown',
      env: h?.env ?? 'prod',
      projects: projectsOf(id),
      services: ts.map((t) => ({ job: t.job, instance: t.instance, up: t.health === 'up', target: t })),
      cpu: h?.cpu ?? 0,
      mem: h?.mem ?? 0,
      disk: h?.disk ?? 0,
      note: h?.problems[0] ?? (ts.length ? undefined : 'No exporter: nothing scrapes this host'),
    }
  })
}

// Infrastructure and Kubernetes mock data for the Hosts and Kubernetes pages. Deterministic like the rest of src/app/data.
import type { CompareDimension } from '../../domains/observability/compare-selection/component'
import type { HeatmapSelection } from '../../domains/observability/latency-heatmap/component'
import type { MetricInfo } from '../../domains/observability/metric-picker/component'
import type { Severity } from '../../domains/observability/severity/component'
import type { HealthStatus } from '../../domains/observability/honeycomb/component'
import type { TimelineLane, TimelineMarker } from '../../domains/observability/resource-timeline/component'
import type { MapEdge, MapNode } from '../../domains/observability/service-map/component'
import { ago, pick, rng, walk } from './seed'
import { services } from './telemetry'

// ---------------------------------------------------------------- hosts across sites

export type HostKind = 'VM' | 'Kubernetes node' | 'Database' | 'Network' | 'Storage'
export type HostEnv = 'prod' | 'staging' | 'dev'

export interface InfraHost {
  id: string
  site: string
  /** The cluster the host belongs to: a vSphere / Proxmox cluster, a Kubernetes cluster, a DB HA group. */
  cluster: string
  env: HostEnv
  kind: HostKind
  status: HealthStatus
  os: string
  cpu: number
  mem: number
  disk: number
  /** 0–4 bars of network quality. */
  net: number
  uptimeDays: number
  problems: string[]
  cpuTrend: number[]
}

export const SITES = ['Singapore (sgp-1)', 'Frankfurt (fra-1)', 'Ho Chi Minh City office'] as const

type PlanRow = { site: (typeof SITES)[number]; cluster: string; env: HostEnv; kind: HostKind; prefix: string; n: number; os: string }

const PLAN: PlanRow[] = [
  { site: SITES[0], cluster: 'prod-sgp', env: 'prod', kind: 'Kubernetes node', prefix: 'sgp-k8s', n: 12, os: 'Ubuntu 24.04' },
  { site: SITES[0], cluster: 'sgp-vsphere-01', env: 'prod', kind: 'VM', prefix: 'sgp-vm', n: 10, os: 'Ubuntu 24.04' },
  { site: SITES[0], cluster: 'sgp-pg-ha', env: 'prod', kind: 'Database', prefix: 'sgp-pg', n: 4, os: 'Ubuntu 24.04' },
  { site: SITES[0], cluster: 'sgp-core-net', env: 'prod', kind: 'Network', prefix: 'sgp-sw', n: 4, os: 'Arista EOS' },
  { site: SITES[1], cluster: 'prod-fra', env: 'prod', kind: 'Kubernetes node', prefix: 'fra-k8s', n: 8, os: 'Ubuntu 24.04' },
  { site: SITES[1], cluster: 'fra-proxmox-01', env: 'prod', kind: 'VM', prefix: 'fra-vm', n: 6, os: 'Debian 12' },
  { site: SITES[1], cluster: 'fra-redis-ha', env: 'prod', kind: 'Database', prefix: 'fra-redis', n: 3, os: 'Debian 12' },
  { site: SITES[1], cluster: 'fra-storage', env: 'prod', kind: 'Storage', prefix: 'fra-nfs', n: 2, os: 'TrueNAS SCALE 25' },
  { site: SITES[2], cluster: 'hcm-office-net', env: 'prod', kind: 'Network', prefix: 'hcm-fw', n: 2, os: 'FortiOS 7.6' },
  { site: SITES[2], cluster: 'hcm-office-win', env: 'dev', kind: 'VM', prefix: 'hcm-win', n: 3, os: 'Windows Server 2025' },
]

// The story the pages tell: billing's database is down, one node is out of disk, a switch is flapping.
const FORCED: Record<string, Pick<InfraHost, 'status' | 'problems'> & Partial<InfraHost>> = {
  'sgp-pg-02': { status: 'critical', problems: ['PostgreSQL is down', 'Replication lag above 5 min'], cpu: 4 },
  'sgp-k8s-07': { status: 'critical', problems: ['Disk / at 96%', 'Kubelet evicting pods'], disk: 96 },
  'sgp-sw-03': { status: 'warning', problems: ['Interface Et12 flapping (14 times in 1 h)'], net: 1 },
  'sgp-k8s-04': { status: 'warning', problems: ['CPU above 85% for 15 min'], cpu: 91 },
  'fra-vm-05': { status: 'warning', problems: ['Memory above 90%'], mem: 93 },
  'sgp-vm-08': { status: 'maintenance', problems: ['Kernel patching until 15:00'] },
  'fra-nfs-02': { status: 'unknown', problems: ['No data for 12 min: agent not reporting'] },
  'hcm-win-03': { status: 'warning', problems: ['Windows Update pending reboot'] },
}

export const infraHosts: InfraHost[] = PLAN.flatMap((p, pi) =>
  Array.from({ length: p.n }, (_, i) => {
    const id = `${p.prefix}-${String(i + 1).padStart(2, '0')}`
    const r = rng(1300 + pi * 37 + i * 11)
    r()
    const base: InfraHost = {
      id,
      site: p.site,
      cluster: p.cluster,
      env: p.env,
      kind: p.kind,
      status: 'ok',
      os: p.os,
      cpu: Math.round(12 + r() * 55),
      mem: Math.round(30 + r() * 45),
      disk: Math.round(18 + r() * 50),
      net: 3 + Math.round(r()),
      uptimeDays: Math.round(4 + r() * 180),
      problems: [],
      cpuTrend: [],
    }
    const h = { ...base, ...FORCED[id] }
    h.cpuTrend = walk(1400 + pi * 37 + i, 30, h.cpu, 8, 1, 100)
    return h
  }),
)

/**
 * The demo fleet at scale: the 54 hosts above plus ~1,950 generated ones in more clusters (about 2,000 in all), to
 * see how the Hosts page behaves with a real estate. Built on first use, so pages that never ask for it pay nothing.
 */
const LARGE_PLAN: PlanRow[] = [
  { site: SITES[0], cluster: 'sgp-vsphere-01', env: 'prod', kind: 'VM', prefix: 'sgp-vm', n: 400, os: 'Ubuntu 24.04' },
  { site: SITES[0], cluster: 'sgp-vsphere-02', env: 'staging', kind: 'VM', prefix: 'sgp-stg', n: 240, os: 'Ubuntu 24.04' },
  { site: SITES[0], cluster: 'prod-sgp', env: 'prod', kind: 'Kubernetes node', prefix: 'sgp-k8s', n: 150, os: 'Ubuntu 24.04' },
  { site: SITES[0], cluster: 'staging', env: 'staging', kind: 'Kubernetes node', prefix: 'stg-k8s', n: 80, os: 'Ubuntu 24.04' },
  { site: SITES[1], cluster: 'prod-fra', env: 'prod', kind: 'Kubernetes node', prefix: 'fra-k8s', n: 120, os: 'Ubuntu 24.04' },
  { site: SITES[1], cluster: 'fra-proxmox-01', env: 'prod', kind: 'VM', prefix: 'fra-vm', n: 360, os: 'Debian 12' },
  { site: SITES[1], cluster: 'fra-proxmox-02', env: 'staging', kind: 'VM', prefix: 'fra-stg', n: 200, os: 'Debian 12' },
  { site: SITES[1], cluster: 'fra-vsphere-03', env: 'prod', kind: 'VM', prefix: 'fra-vsp', n: 160, os: 'Rocky Linux 9' },
  { site: SITES[2], cluster: 'hcm-office-win', env: 'dev', kind: 'VM', prefix: 'hcm-win', n: 40, os: 'Windows Server 2025' },
  { site: SITES[2], cluster: 'hcm-dev-lab', env: 'dev', kind: 'VM', prefix: 'hcm-lab', n: 200, os: 'Ubuntu 24.04' },
]

const NOISE: { status: HealthStatus; problems: string[]; patch?: (h: InfraHost) => Partial<InfraHost> }[] = [
  { status: 'critical', problems: ['Host unreachable (ICMP)'] },
  { status: 'critical', problems: ['Disk / above 95%'], patch: () => ({ disk: 97 }) },
  { status: 'warning', problems: ['CPU above 85% for 15 min'], patch: () => ({ cpu: 88 }) },
  { status: 'warning', problems: ['Memory above 90%'], patch: () => ({ mem: 92 }) },
  { status: 'warning', problems: ['NTP drift above 500 ms'] },
  { status: 'unknown', problems: ['No data for 10 min: agent not reporting'] },
  { status: 'maintenance', problems: ['Patching window'] },
]

let large: InfraHost[] | null = null

/** Every host of the demo: `demo` is the 54-host story, `large` adds ~1,950 generated hosts (about 2,000). */
export function fleetHosts(size: 'demo' | 'large' = 'demo'): InfraHost[] {
  if (size === 'demo') return infraHosts
  if (large) return large
  const taken = new Set(infraHosts.map((h) => h.id))
  const extra = LARGE_PLAN.flatMap((p, pi) => {
    const start = infraHosts.filter((h) => h.id.startsWith(`${p.prefix}-`)).length
    return Array.from({ length: p.n }, (_, i) => {
      const id = `${p.prefix}-${String(start + i + 1).padStart(3, '0')}`
      const r = rng(9100 + pi * 4099 + i * 13)
      r()
      const h: InfraHost = {
        id,
        site: p.site,
        cluster: p.cluster,
        env: p.env,
        kind: p.kind,
        status: 'ok',
        os: p.os,
        cpu: Math.round(8 + r() * 60),
        mem: Math.round(25 + r() * 50),
        disk: Math.round(15 + r() * 55),
        net: 3 + Math.round(r()),
        uptimeDays: Math.round(2 + r() * 300),
        problems: [],
        cpuTrend: [],
      }
      // About 4% of generated hosts have something wrong, a few clusters more than others.
      const roll = r() * (p.env === 'staging' ? 100 : 175)
      if (roll < NOISE.length) {
        const n = NOISE[Math.floor(roll)]
        Object.assign(h, { status: n.status, problems: n.problems }, n.patch?.(h))
      }
      h.cpuTrend = walk(9300 + pi * 4099 + i, 30, h.cpu, 8, 1, 100)
      return h
    }).filter((h) => !taken.has(h.id))
  })
  large = [...infraHosts, ...extra]
  return large
}

export const HOST_DETAIL = (h: InfraHost) => `CPU ${h.cpu}% · memory ${h.mem}% · disk ${h.disk}%`

// ---------------------------------------------------------------- Kubernetes

export const CLUSTERS = [
  { id: 'prod-sgp', label: 'prod-sgp', version: 'v1.34.2', region: 'ap-southeast-1' },
  { id: 'prod-fra', label: 'prod-fra', version: 'v1.34.2', region: 'eu-central-1' },
  { id: 'staging', label: 'staging', version: 'v1.35.0', region: 'ap-southeast-1' },
] as const

export const NAMESPACES = ['checkout', 'billing', 'platform', 'observability', 'kube-system'] as const
export type Namespace = (typeof NAMESPACES)[number]

export type WorkloadKind = 'Deployment' | 'StatefulSet' | 'DaemonSet' | 'CronJob'
export type PodPhase = 'Running' | 'Pending' | 'Failed' | 'Succeeded' | 'CrashLoopBackOff'

export interface Workload {
  name: string
  kind: WorkloadKind
  namespace: Namespace
  desired: number
  image: string
  ageDays: number
}

export const workloads: Workload[] = [
  { name: 'checkout-api', kind: 'Deployment', namespace: 'checkout', desired: 6, image: 'acme/checkout:2.14.0', ageDays: 41 },
  { name: 'checkout-worker', kind: 'Deployment', namespace: 'checkout', desired: 4, image: 'acme/checkout-worker:2.14.0', ageDays: 41 },
  { name: 'cart-cache', kind: 'StatefulSet', namespace: 'checkout', desired: 3, image: 'redis:7.4', ageDays: 210 },
  { name: 'billing-api', kind: 'Deployment', namespace: 'billing', desired: 4, image: 'acme/billing:5.0.3', ageDays: 2 },
  { name: 'invoice-renderer', kind: 'Deployment', namespace: 'billing', desired: 2, image: 'acme/invoice:1.9.1', ageDays: 63 },
  { name: 'nightly-reconcile', kind: 'CronJob', namespace: 'billing', desired: 1, image: 'acme/reconcile:1.2.0', ageDays: 120 },
  { name: 'api-gateway', kind: 'Deployment', namespace: 'platform', desired: 8, image: 'acme/gateway:4.12.1', ageDays: 18 },
  { name: 'auth', kind: 'Deployment', namespace: 'platform', desired: 4, image: 'acme/auth:3.2.0', ageDays: 9 },
  { name: 'notifications', kind: 'Deployment', namespace: 'platform', desired: 3, image: 'acme/notify:2.7.9', ageDays: 30 },
  { name: 'otel-collector', kind: 'DaemonSet', namespace: 'observability', desired: 12, image: 'otel/collector:0.118', ageDays: 75 },
  { name: 'prometheus', kind: 'StatefulSet', namespace: 'observability', desired: 2, image: 'prom/prometheus:3.4', ageDays: 75 },
  { name: 'coredns', kind: 'Deployment', namespace: 'kube-system', desired: 2, image: 'coredns:1.12', ageDays: 300 },
  { name: 'kube-proxy', kind: 'DaemonSet', namespace: 'kube-system', desired: 12, image: 'kube-proxy:v1.34.2', ageDays: 300 },
]

export interface Pod {
  name: string
  workload: string
  namespace: Namespace
  phase: PodPhase
  ready: boolean
  restarts: number
  node: string
  cpu: number
  mem: number
  ageMin: number
  image: string
}

const k8sNodes = infraHosts.filter((h) => h.kind === 'Kubernetes node' && h.site === SITES[0])

export const pods: Pod[] = workloads.flatMap((w, wi) => {
  const r = rng(2100 + wi * 13)
  r()
  const hash = Math.floor(r() * 0xfffff).toString(36)
  return Array.from({ length: w.desired }, (_, i) => {
    let phase: PodPhase = 'Running'
    if (w.name === 'billing-api') phase = i < 3 ? 'CrashLoopBackOff' : 'Running'
    else if (w.name === 'checkout-api' && i >= 4) phase = 'Pending'
    else if (w.name === 'nightly-reconcile') phase = 'Succeeded'
    else if (w.name === 'otel-collector' && i === 6) phase = 'Failed'
    const node = w.name === 'otel-collector' || w.name === 'kube-proxy' ? k8sNodes[i % k8sNodes.length].id : pick(r, k8sNodes).id
    return {
      name: w.kind === 'StatefulSet' ? `${w.name}-${i}` : `${w.name}-${hash}-${Math.floor(r() * 0xfffff).toString(36).slice(0, 5)}`,
      workload: w.name,
      namespace: w.namespace,
      phase,
      ready: phase === 'Running',
      restarts: phase === 'CrashLoopBackOff' ? 17 + Math.round(r() * 9) : r() < 0.15 ? 1 : 0,
      node: phase === 'Pending' ? '' : node,
      cpu: phase === 'Running' ? Math.round(20 + r() * 380) : 0,
      mem: phase === 'Running' ? Math.round(64 + r() * 700) : 0,
      ageMin: w.name === 'billing-api' ? 41 : phase === 'Pending' ? 6 : Math.round(60 * 24 * Math.min(w.ageDays, 7) * (0.3 + r() * 0.7)),
      image: w.image,
    }
  })
})

export interface K8sNode {
  name: string
  status: 'Ready' | 'NotReady' | 'Ready, cordoned'
  cpuReq: number
  memReq: number
  pods: number
  version: string
  zone: string
}

export const k8sNodeList: K8sNode[] = k8sNodes.map((h, i) => ({
  name: h.id,
  status: h.id === 'sgp-k8s-07' ? 'NotReady' : h.id === 'sgp-k8s-11' ? 'Ready, cordoned' : 'Ready',
  cpuReq: h.cpu,
  memReq: h.mem,
  pods: pods.filter((p) => p.node === h.id).length,
  version: 'v1.34.2',
  zone: ['ap-southeast-1a', 'ap-southeast-1b', 'ap-southeast-1c'][i % 3],
}))

export interface K8sEvent {
  id: string
  type: 'Normal' | 'Warning'
  reason: string
  object: string
  namespace: Namespace
  message: string
  count: number
  at: Date
}

export const k8sEvents: K8sEvent[] = [
  { id: 'e1', type: 'Warning', reason: 'BackOff', object: pods.find((p) => p.phase === 'CrashLoopBackOff')!.name, namespace: 'billing', message: 'Back-off restarting failed container billing-api', count: 23, at: ago(1) },
  { id: 'e2', type: 'Warning', reason: 'FailedScheduling', object: pods.find((p) => p.phase === 'Pending')!.name, namespace: 'checkout', message: '0/12 nodes are available: 1 node(s) had untolerated taint, 11 Insufficient cpu.', count: 9, at: ago(2) },
  { id: 'e3', type: 'Warning', reason: 'Evicted', object: 'otel-collector', namespace: 'observability', message: 'The node was low on resource: ephemeral-storage.', count: 1, at: ago(7) },
  { id: 'e4', type: 'Warning', reason: 'NodeNotReady', object: 'sgp-k8s-07', namespace: 'kube-system', message: 'Node sgp-k8s-07 status is now: NodeNotReady', count: 1, at: ago(9) },
  { id: 'e5', type: 'Normal', reason: 'ScalingReplicaSet', object: 'checkout-api', namespace: 'checkout', message: 'Scaled up replica set checkout-api-7d9f to 6', count: 1, at: ago(12) },
  { id: 'e6', type: 'Normal', reason: 'Pulled', object: 'billing-api', namespace: 'billing', message: 'Successfully pulled image "acme/billing:5.0.3" in 2.1s', count: 4, at: ago(41) },
  { id: 'e7', type: 'Normal', reason: 'Created', object: 'nightly-reconcile-29581', namespace: 'billing', message: 'Created job nightly-reconcile-29581', count: 1, at: ago(180) },
]

export const podLogs = (p: Pod) =>
  Array.from({ length: 14 }, (_, i) => {
    const crash = p.phase === 'CrashLoopBackOff'
    const level = crash && i % 4 === 3 ? ('ERROR' as const) : i % 5 === 0 ? ('DEBUG' as const) : ('INFO' as const)
    const msg =
      level === 'ERROR'
        ? 'panic: connection pool exhausted: dial tcp sgp-pg-02:5432: connect: connection refused'
        : level === 'DEBUG'
          ? 'Resolved config from env'
          : crash
            ? 'Starting billing-api v5.0.3'
            : 'Request completed 200 OK'
    return { id: `${p.name}-${i}`, time: ago((14 - i) * 0.4), level, service: p.workload, message: msg }
  })

export const podYaml = (p: Pod) => `apiVersion: v1
kind: Pod
metadata:
  name: ${p.name}
  namespace: ${p.namespace}
  labels:
    app: ${p.workload}
spec:
  nodeName: ${p.node || '<pending>'}
  containers:
    - name: ${p.workload}
      image: ${p.image}
      resources:
        requests: { cpu: 250m, memory: 256Mi }
        limits: { cpu: "1", memory: 1Gi }
status:
  phase: ${p.phase === 'CrashLoopBackOff' ? 'Running' : p.phase}
  restartCount: ${p.restarts}`

// ---------------------------------------------------------------- what each pod did in the last hour (minutes, -60 … 0)


export const TIMELINE_MARKERS: TimelineMarker[] = [
  { at: -41, label: 'billing-api v5.0.3 deployed', kind: 'deploy' },
  { at: -24, label: 'checkout-api scaled 4 → 6', kind: 'config' },
  { at: -9, label: 'sgp-k8s-07 NotReady', kind: 'incident' },
]

export function podTimeline(list: Pod[]): TimelineLane[] {
  return list.map((p, i) => {
    const r = rng(3100 + i)
    r()
    const meta = `${p.workload} · ${p.node || 'unscheduled'}`
    if (p.phase === 'CrashLoopBackOff') {
      // Up after the deploy, then a crash loop: short runs, growing back-off.
      const segs: TimelineLane['segments'] = [{ from: -41, to: -40, state: 'Pending', tone: 'warning' }, { from: -40, to: -22, state: 'Running', tone: 'accent' }]
      let t = -22
      let wait = 1
      while (t < 0) {
        const run = Math.min(0.6, -t)
        segs.push({ from: t, to: t + run, state: 'Running', tone: 'accent' })
        t += run
        const back = Math.min(wait, -t)
        if (back > 0) segs.push({ from: t, to: t + back, state: 'CrashLoopBackOff', tone: 'danger' })
        t += back
        wait = Math.min(wait * 2, 5)
      }
      return { id: p.name, label: p.name, meta, segments: [{ from: -60, to: -41, state: 'Not created', tone: 'neutral' }, ...segs] }
    }
    if (p.phase === 'Pending') return { id: p.name, label: p.name, meta, segments: [{ from: -60, to: -6, state: 'Not created', tone: 'neutral' }, { from: -6, to: 0, state: 'Pending', tone: 'warning' }] }
    if (p.phase === 'Failed') return { id: p.name, label: p.name, meta, segments: [{ from: -60, to: -7, state: 'Running', tone: 'accent' }, { from: -7, to: 0, state: 'Failed (Evicted)', tone: 'danger' }] }
    if (p.phase === 'Succeeded') return { id: p.name, label: p.name, meta, segments: [{ from: -60, to: -52, state: 'Running', tone: 'accent' }, { from: -52, to: 0, state: 'Completed', tone: 'neutral' }] }
    const start = p.ageMin < 60 ? -p.ageMin : -60
    const segs: TimelineLane['segments'] = start > -60 ? [{ from: -60, to: start, state: 'Not created', tone: 'neutral' }] : []
    // An occasional restart, so the lanes are not all the same.
    if (p.restarts && r() < 0.8) {
      const at = -Math.round(10 + r() * 40)
      segs.push({ from: start, to: at, state: 'Running', tone: 'accent' }, { from: at, to: at + 0.5, state: 'Restarting', tone: 'warning' }, { from: at + 0.5, to: 0, state: 'Running', tone: 'accent' })
    } else segs.push({ from: start, to: 0, state: 'Running', tone: 'accent' })
    return { id: p.name, label: p.name, meta, segments: segs }
  })
}

// ---------------------------------------------------------------- service map


const svcStatus = (id: string): MapNode['status'] => {
  const s = services.find((x) => x.id === id)
  return !s ? 'unknown' : s.status === 'outage' ? 'critical' : s.status === 'degraded' ? 'warning' : 'ok'
}
const svcMetric = (id: string) => {
  const s = services.find((x) => x.id === id)
  return s ? (s.status === 'outage' ? `${s.errorRate}% errors` : `${s.p95} ms p95 · ${s.errorRate}% err`) : undefined
}
const node = (id: string, group: string): MapNode => ({ id, label: id, status: svcStatus(id), metric: svcMetric(id), group })

export const MAP_NODES: MapNode[] = [
  { id: 'web', label: 'web (browser)', status: 'ok', metric: '1.2 s LCP', group: 'Edge' },
  { id: 'mobile', label: 'mobile app', status: 'ok', metric: '0.4% crash', group: 'Edge' },
  node('api-gateway', 'Platform'),
  node('auth', 'Platform'),
  node('notifications', 'Platform'),
  node('checkout', 'Payments'),
  node('billing', 'Payments'),
  node('search', 'Growth'),
  node('recommendations', 'Data'),
  { id: 'sgp-pg-02', label: 'postgres (sgp-pg-02)', status: 'critical', metric: 'down', group: 'Datastores' },
  { id: 'cart-cache', label: 'redis cart-cache', status: 'ok', metric: '0.3 ms p95', group: 'Datastores' },
  { id: 'kafka', label: 'kafka events', status: 'ok', metric: '1.1k msg/s', group: 'Datastores' },
  { id: 'elastic', label: 'elasticsearch', status: 'ok', metric: '41 ms p95', group: 'Datastores' },
  { id: 'card-processor', label: 'card processor', status: 'unknown', instrumented: false, group: 'External' },
  { id: 'smtp', label: 'email provider', status: 'unknown', instrumented: false, group: 'External' },
]

export const MAP_EDGES: MapEdge[] = [
  { from: 'web', to: 'api-gateway' },
  { from: 'mobile', to: 'api-gateway' },
  { from: 'api-gateway', to: 'auth' },
  { from: 'api-gateway', to: 'checkout', status: 'warning' },
  { from: 'api-gateway', to: 'search' },
  { from: 'api-gateway', to: 'recommendations' },
  { from: 'api-gateway', to: 'notifications' },
  { from: 'checkout', to: 'billing', status: 'critical' },
  { from: 'checkout', to: 'cart-cache' },
  { from: 'billing', to: 'sgp-pg-02', status: 'critical' },
  { from: 'billing', to: 'card-processor' },
  { from: 'auth', to: 'sgp-pg-02', status: 'warning' },
  { from: 'search', to: 'elastic' },
  { from: 'recommendations', to: 'kafka' },
  { from: 'notifications', to: 'kafka' },
  { from: 'notifications', to: 'smtp' },
]

// ---------------------------------------------------------------- BubbleUp: what is different about the selected requests


const ATTRS: { key: string; values: string[]; base: number[]; slow: number[] }[] = [
  { key: 'http.route', values: ['/charge', '/cart', '/checkout', '/session', '/search'], base: [10, 30, 25, 20, 15], slow: [62, 10, 18, 6, 4] },
  { key: 'service.version', values: ['v2.14.0', 'v2.13.2'], base: [45, 55], slow: [91, 9] },
  { key: 'region', values: ['ap-southeast-1', 'eu-central-1', 'us-east-1'], base: [40, 35, 25], slow: [52, 28, 20] },
  { key: 'payment.provider', values: ['ChargeCard', 'Wallet', 'Invoice'], base: [50, 35, 15], slow: [88, 8, 4] },
  { key: 'k8s.node', values: ['sgp-k8s-04', 'sgp-k8s-07', 'sgp-k8s-01', 'sgp-k8s-10'], base: [25, 25, 25, 25], slow: [29, 27, 23, 21] },
  { key: 'user.plan', values: ['Team', 'Business', 'Starter'], base: [50, 30, 20], slow: [49, 32, 19] },
]

/** Distributions for a selection: the slower and later the box, the more it looks like the regression. */
export function compareFor(sel: HeatmapSelection, columns: number, buckets: number, total: number): CompareDimension[] {
  const slowness = ((sel.minBucket + sel.maxBucket) / 2 / (buckets - 1)) * Math.min(1, (sel.to + 1) / (columns * 0.6))
  const w = Math.min(1, Math.max(0, (slowness - 0.25) / 0.5))
  const n = Math.max(1, Math.round(total * 0.04 * (sel.to - sel.from + 1) * (sel.maxBucket - sel.minBucket + 1)))
  return ATTRS.map((a) => ({
    key: a.key,
    values: a.values.map((v, i) => ({ value: v, selected: Math.round(((a.base[i] * (1 - w) + a.slow[i] * w) / 100) * n), baseline: Math.round((a.base[i] / 100) * total) })),
  }))
}

// ---------------------------------------------------------------- metrics catalog and anomaly scores


export const METRIC_CATALOG: MetricInfo[] = [
  { name: 'http_server_requests_total', type: 'counter', unit: 'requests', help: 'HTTP requests served, by route and status code', series: 18_400, labels: [{ name: 'http_route', values: 412 }, { name: 'pod', values: 63 }, { name: 'status_code', values: 9 }, { name: 'service', values: 7 }] },
  { name: 'http_server_duration_seconds', type: 'histogram', unit: 's', help: 'Latency of HTTP requests', series: 52_300, labels: [{ name: 'le', values: 14 }, { name: 'http_route', values: 412 }, { name: 'pod', values: 63 }, { name: 'service', values: 7 }] },
  { name: 'process_cpu_seconds_total', type: 'counter', unit: 's', help: 'CPU time used by the process', series: 63, labels: [{ name: 'pod', values: 63 }, { name: 'service', values: 7 }] },
  { name: 'process_resident_memory_bytes', type: 'gauge', unit: 'bytes', help: 'Resident memory of the process', series: 63, labels: [{ name: 'pod', values: 63 }, { name: 'service', values: 7 }] },
  { name: 'db_client_connections_usage', type: 'gauge', unit: 'connections', help: 'Connections in use per pool and state', series: 126, labels: [{ name: 'pool', values: 9 }, { name: 'state', values: 2 }] },
  { name: 'kafka_consumer_lag', type: 'gauge', unit: 'messages', help: 'Messages behind the latest offset', series: 840, labels: [{ name: 'partition', values: 48 }, { name: 'topic', values: 12 }, { name: 'group', values: 6 }] },
  { name: 'payment_attempts_total', type: 'counter', unit: 'attempts', help: 'Card payments by provider and outcome', series: 36, labels: [{ name: 'provider', values: 3 }, { name: 'outcome', values: 4 }, { name: 'region', values: 3 }] },
  { name: 'user_session_events_total', type: 'counter', help: 'Front-end events per user session', series: 1_250_000, labels: [{ name: 'session_id', values: 1_240_000 }, { name: 'event', values: 22 }] },
]

/** 0–1 per point: how far each point sits from a rolling median, for an anomaly ribbon. */
export function anomalyScores(data: number[], window = 8) {
  return data.map((v, i) => {
    const w = data.slice(Math.max(0, i - window), i).sort((a, b) => a - b)
    if (w.length < 3) return 0
    const med = w[Math.floor(w.length / 2)]
    const mad = w.map((x) => Math.abs(x - med)).sort((a, b) => a - b)[Math.floor(w.length / 2)] || med * 0.05 || 1
    return Math.min(1, Math.max(0, (Math.abs(v - med) / mad - 2) / 4))
  })
}

// ---------------------------------------------------------------- issues (grouped errors, Sentry style)


export interface Issue {
  id: string
  title: string
  culprit: string
  service: string
  severity: Severity
  status: 'unresolved' | 'resolved' | 'ignored'
  events: number
  users: number
  firstSeen: Date
  lastSeen: Date
  release: string
  /** Events per hour, last 24 h. */
  trend: number[]
  tags: { key: string; values: { value: string; count: number }[] }[]
  stack: string
  breadcrumbs: { id: string; at: Date; category: string; message: string; level: 'info' | 'warning' | 'error' }[]
  assignee?: string
}

const hourly = (seed: number, base: number, spikeFrom = 24) => Array.from({ length: 24 }, (_, i) => Math.round(base * (0.6 + rng(seed + i)() * 0.8) * (i >= spikeFrom ? 9 : 1)))

export const issues: Issue[] = [
  {
    id: 'ACME-1F3',
    title: 'ConnectionRefusedError: connect ECONNREFUSED sgp-pg-02:5432',
    culprit: 'billing/src/db/pool.ts in acquire',
    service: 'billing',
    severity: 'critical',
    status: 'unresolved',
    events: 18_204,
    users: 2_311,
    firstSeen: ago(41),
    lastSeen: ago(0.3),
    release: 'billing@5.0.3',
    trend: hourly(4100, 3, 23),
    assignee: 'Mai Tran',
    tags: [
      { key: 'release', values: [{ value: 'billing@5.0.3', count: 18_204 }] },
      { key: 'pod', values: [{ value: 'billing-api-82q7-16l0', count: 6_310 }, { value: 'billing-api-82q7-e4gg', count: 6_102 }, { value: 'billing-api-82q7-6xa6', count: 5_792 }] },
      { key: 'region', values: [{ value: 'ap-southeast-1', count: 11_480 }, { value: 'eu-central-1', count: 4_120 }, { value: 'us-east-1', count: 2_604 }] },
      { key: 'http.route', values: [{ value: '/charge', count: 14_900 }, { value: '/invoices', count: 3_304 }] },
    ],
    stack: `ConnectionRefusedError: connect ECONNREFUSED 10.0.4.12:5432
    at TCPConnectWrap.afterConnect [as oncomplete] (node:net:1607:16)
    at Pool.acquire (billing/src/db/pool.ts:88:11)
    at ChargeService.charge (billing/src/charge/service.ts:41:24)
    at ChargeController.post (billing/src/charge/controller.ts:19:18)
    at Router.handle (node_modules/express/lib/router/index.js:284:9)`,
    breadcrumbs: [
      { id: 'b1', at: ago(0.9), category: 'http', message: 'POST /charge 202 from checkout', level: 'info' },
      { id: 'b2', at: ago(0.8), category: 'db', message: 'pool.acquire timeout=2000ms (0 idle, 20 in use)', level: 'warning' },
      { id: 'b3', at: ago(0.7), category: 'db', message: 'connect sgp-pg-02:5432 refused', level: 'error' },
      { id: 'b4', at: ago(0.6), category: 'retry', message: 'retry 1/3 after 200ms', level: 'warning' },
      { id: 'b5', at: ago(0.5), category: 'exception', message: 'ConnectionRefusedError thrown', level: 'error' },
    ],
  },
  {
    id: 'ACME-1E9',
    title: 'TimeoutError: ChargeCard request exceeded 3000 ms',
    culprit: 'checkout/src/payments/chargecard.ts in authorize',
    service: 'checkout',
    severity: 'high',
    status: 'unresolved',
    events: 3_982,
    users: 1_027,
    firstSeen: ago(60 * 26),
    lastSeen: ago(2),
    release: 'checkout@2.14.0',
    trend: hourly(4200, 120, 20),
    tags: [
      { key: 'release', values: [{ value: 'checkout@2.14.0', count: 3_620 }, { value: 'checkout@2.13.2', count: 362 }] },
      { key: 'payment.provider', values: [{ value: 'ChargeCard', count: 3_982 }] },
      { key: 'region', values: [{ value: 'ap-southeast-1', count: 2_100 }, { value: 'eu-central-1', count: 1_200 }, { value: 'us-east-1', count: 682 }] },
    ],
    stack: `TimeoutError: ChargeCard request exceeded 3000 ms
    at Timeout._onTimeout (checkout/src/payments/http.ts:52:15)
    at ChargeCardClient.authorize (checkout/src/payments/chargecard.ts:73:9)
    at CheckoutService.pay (checkout/src/checkout/service.ts:118:30)`,
    breadcrumbs: [
      { id: 'c1', at: ago(2.3), category: 'http', message: 'POST /checkout 200', level: 'info' },
      { id: 'c2', at: ago(2.2), category: 'http', message: 'POST api.chargecard.example/authorize', level: 'info' },
      { id: 'c3', at: ago(2.1), category: 'exception', message: 'TimeoutError after 3000 ms', level: 'error' },
    ],
  },
  {
    id: 'ACME-1D2',
    title: "TypeError: Cannot read properties of undefined (reading 'total')",
    culprit: 'web/src/cart/Summary.tsx in CartSummary',
    service: 'web',
    severity: 'medium',
    status: 'unresolved',
    events: 412,
    users: 388,
    firstSeen: ago(60 * 24 * 3),
    lastSeen: ago(14),
    release: 'web@8.3.1',
    trend: hourly(4300, 17),
    tags: [
      { key: 'browser', values: [{ value: 'Safari 19', count: 301 }, { value: 'Chrome 143', count: 96 }, { value: 'Firefox 146', count: 15 }] },
      { key: 'os', values: [{ value: 'iOS 20', count: 288 }, { value: 'macOS 16', count: 104 }, { value: 'Windows 11', count: 20 }] },
    ],
    stack: `TypeError: Cannot read properties of undefined (reading 'total')
    at CartSummary (web/src/cart/Summary.tsx:24:31)
    at renderWithHooks (react-dom.production.js:5321:22)`,
    breadcrumbs: [
      { id: 'd1', at: ago(14.2), category: 'navigation', message: '/products → /cart', level: 'info' },
      { id: 'd2', at: ago(14.1), category: 'fetch', message: 'GET /api/cart 204 (empty body)', level: 'warning' },
      { id: 'd3', at: ago(14), category: 'exception', message: 'TypeError in CartSummary', level: 'error' },
    ],
  },
  {
    id: 'ACME-1C7',
    title: 'Slow query: SELECT * FROM search_documents WHERE … (1.8 s)',
    culprit: 'search/src/index/query.ts in run',
    service: 'search',
    severity: 'low',
    status: 'unresolved',
    events: 96,
    users: 0,
    firstSeen: ago(60 * 24 * 9),
    lastSeen: ago(55),
    release: 'search@1.30.2',
    trend: hourly(4400, 4),
    tags: [{ key: 'index', values: [{ value: 'products_v7', count: 80 }, { value: 'help_v2', count: 16 }] }],
    stack: 'SlowQueryWarning: 1812 ms\n    at QueryRunner.run (search/src/index/query.ts:41:7)',
    breadcrumbs: [{ id: 'e1', at: ago(55), category: 'db', message: 'query took 1812 ms', level: 'warning' }],
  },
  {
    id: 'ACME-1A0',
    title: 'Deprecated API: /v1/invoices called by an old mobile app',
    culprit: 'api-gateway/src/routes/legacy.ts',
    service: 'api-gateway',
    severity: 'info',
    status: 'ignored',
    events: 2_140,
    users: 640,
    firstSeen: ago(60 * 24 * 30),
    lastSeen: ago(7),
    release: 'api-gateway@4.12.1',
    trend: hourly(4500, 90),
    tags: [{ key: 'app.version', values: [{ value: '3.9.0', count: 1_800 }, { value: '3.8.2', count: 340 }] }],
    stack: 'DeprecationNotice\n    at legacyRoute (api-gateway/src/routes/legacy.ts:12:5)',
    breadcrumbs: [{ id: 'f1', at: ago(7), category: 'http', message: 'GET /v1/invoices 200', level: 'info' }],
  },
]

// Infrastructure and Kubernetes mock data for the Hosts and Kubernetes pages. Deterministic like the rest of src/app/data.
import type { HealthStatus } from '../../domains/observability/honeycomb/component'
import { ago, pick, rng, walk } from './seed'

// ---------------------------------------------------------------- hosts across sites

export type HostKind = 'VM' | 'Kubernetes node' | 'Database' | 'Network' | 'Storage'

export interface InfraHost {
  id: string
  site: string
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

const PLAN: { site: (typeof SITES)[number]; kind: HostKind; prefix: string; n: number; os: string }[] = [
  { site: SITES[0], kind: 'Kubernetes node', prefix: 'sgp-k8s', n: 12, os: 'Ubuntu 24.04' },
  { site: SITES[0], kind: 'VM', prefix: 'sgp-vm', n: 10, os: 'Ubuntu 24.04' },
  { site: SITES[0], kind: 'Database', prefix: 'sgp-pg', n: 4, os: 'PostgreSQL 17' },
  { site: SITES[0], kind: 'Network', prefix: 'sgp-sw', n: 4, os: 'Arista EOS' },
  { site: SITES[1], kind: 'Kubernetes node', prefix: 'fra-k8s', n: 8, os: 'Ubuntu 24.04' },
  { site: SITES[1], kind: 'VM', prefix: 'fra-vm', n: 6, os: 'Debian 12' },
  { site: SITES[1], kind: 'Database', prefix: 'fra-redis', n: 3, os: 'Redis 7.4' },
  { site: SITES[1], kind: 'Storage', prefix: 'fra-nfs', n: 2, os: 'TrueNAS 25' },
  { site: SITES[2], kind: 'Network', prefix: 'hcm-fw', n: 2, os: 'FortiOS 7.6' },
  { site: SITES[2], kind: 'VM', prefix: 'hcm-win', n: 3, os: 'Windows Server 2025' },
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

'use client'

import type { ReactNode } from 'react'
import { Bell, Cpu, Database, Globe, HardDrive, Layers, LogoDocker, LogoLinux, LogoWindows, Pulse, Server, Shapes4, Handset } from '@gravity-ui/icons'
import { tv } from 'tailwind-variants'
import type { DomProps } from '../../../composites/_dom/dom'
import { SIMPLE_ICONS, type SimpleIconKey } from './icons'

export type ServiceCategory = 'os' | 'database' | 'messaging' | 'web' | 'containers' | 'monitoring' | 'logs' | 'probes' | 'voip' | 'gpu' | 'storage' | 'virtualization' | 'other'

/** Order of the groups in a ServicePicker list. */
export const SERVICE_CATEGORIES: ServiceCategory[] = ['os', 'database', 'messaging', 'web', 'containers', 'virtualization', 'storage', 'monitoring', 'logs', 'probes', 'voip', 'gpu', 'other']

export interface ServiceInfo {
  /** The known service the name matched ("postgres" for "pg_exporter"), or the name itself. */
  id: string
  /** Display name: "PostgreSQL", or the name as given when it is unknown. */
  label: string
  category: ServiceCategory
  /** True when the name matched a known service. */
  known: boolean
}

/** generic: a kind of service rather than one product (VoIP, storage, probes); the name keeps its own label. */
type Known = { id: string; label: string; category: ServiceCategory; match: RegExp; icon: SimpleIconKey | ReactNode; generic?: boolean }

// First match wins, so specific names come before the words they contain (rabbitmq_prometheus is RabbitMQ).
const KNOWN: Known[] = [
  { id: 'windows', label: 'Windows', category: 'os', match: /windows|wmi/i, icon: <LogoWindows /> },
  { id: 'rabbitmq', label: 'RabbitMQ', category: 'messaging', match: /rabbit/i, icon: 'rabbitmq' },
  { id: 'kafka', label: 'Kafka', category: 'messaging', match: /kafka/i, icon: 'kafka' },
  { id: 'postgres', label: 'PostgreSQL', category: 'database', match: /postgres|\bpg[_-]|^pg$|patroni|pgbouncer/i, icon: 'postgres' },
  { id: 'mariadb', label: 'MariaDB', category: 'database', match: /maria/i, icon: 'mariadb' },
  { id: 'mysql', label: 'MySQL', category: 'database', match: /mysql/i, icon: 'mysql' },
  { id: 'mongodb', label: 'MongoDB', category: 'database', match: /mongo/i, icon: 'mongodb' },
  { id: 'redis', label: 'Redis', category: 'database', match: /redis|valkey|sentinel/i, icon: 'redis' },
  { id: 'opensearch', label: 'OpenSearch', category: 'database', match: /opensearch/i, icon: 'opensearch' },
  { id: 'elasticsearch', label: 'Elasticsearch', category: 'database', match: /elastic|^es[_-]|[_-]es$/i, icon: 'elasticsearch' },
  { id: 'nginx', label: 'NGINX', category: 'web', match: /nginx/i, icon: 'nginx' },
  { id: 'haproxy', label: 'HAProxy', category: 'web', match: /haproxy/i, icon: 'haproxy' },
  { id: 'traefik', label: 'Traefik', category: 'web', match: /traefik/i, icon: 'traefik' },
  { id: 'apache', label: 'Apache HTTP', category: 'web', match: /apache|httpd/i, icon: 'apache' },
  { id: 'kubernetes', label: 'Kubernetes', category: 'containers', match: /kube|k8s|kubelet/i, icon: 'kubernetes' },
  { id: 'containers', label: 'Containers', category: 'containers', match: /cadvisor|docker|container/i, icon: <LogoDocker />, generic: true },
  { id: 'vmware', label: 'VMware', category: 'virtualization', match: /vmware|vsphere|esxi/i, icon: 'vmware' },
  { id: 'proxmox', label: 'Proxmox', category: 'virtualization', match: /proxmox|pve/i, icon: 'proxmox' },
  { id: 'ceph', label: 'Ceph', category: 'storage', match: /ceph/i, icon: 'ceph' },
  { id: 'minio', label: 'MinIO', category: 'storage', match: /minio/i, icon: 'minio' },
  { id: 'storage', label: 'Storage', category: 'storage', match: /nfs|smart|disk|zfs/i, icon: <HardDrive />, generic: true },
  { id: 'nvidia', label: 'NVIDIA GPU', category: 'gpu', match: /nvidia|gpu|dcgm/i, icon: 'nvidia' },
  { id: 'graylog', label: 'Graylog', category: 'logs', match: /graylog/i, icon: 'graylog' },
  { id: 'alertmanager', label: 'Alertmanager', category: 'monitoring', match: /alertmanager/i, icon: <Bell /> },
  { id: 'grafana', label: 'Grafana', category: 'monitoring', match: /grafana/i, icon: 'grafana' },
  { id: 'prometheus', label: 'Prometheus', category: 'monitoring', match: /prometheus|pushgateway|thanos|mimir|victoria/i, icon: 'prometheus' },
  { id: 'blackbox', label: 'Blackbox probes', category: 'probes', match: /blackbox|probe|icmp|ping/i, icon: <Pulse />, generic: true },
  { id: 'domain', label: 'Domains', category: 'probes', match: /domain|whois|ssl|cert/i, icon: <Globe />, generic: true },
  { id: 'voip', label: 'VoIP', category: 'voip', match: /freeswitch|opensips|kamailio|asterisk|sip/i, icon: <Handset />, generic: true },
  { id: 'linux', label: 'Linux', category: 'os', match: /node|linux|unix/i, icon: <LogoLinux /> },
]

const CATEGORY_ICON: Record<ServiceCategory, ReactNode> = {
  os: <Server />,
  database: <Database />,
  messaging: <Layers />,
  web: <Globe />,
  containers: <LogoDocker />,
  monitoring: <Pulse />,
  logs: <Layers />,
  probes: <Pulse />,
  voip: <Handset />,
  gpu: <Cpu />,
  storage: <HardDrive />,
  virtualization: <Server />,
  other: <Shapes4 />,
}

const cache = new Map<string, Known | null>()
const lookup = (name: string) => {
  if (!cache.has(name)) cache.set(name, KNOWN.find((k) => k.match.test(name)) ?? null)
  return cache.get(name)!
}

/**
 * What a Prometheus job, exporter or service name is: "pg_exporter" → PostgreSQL (database), "ingress-nginx" → NGINX,
 * "rabbitmq_prometheus" → RabbitMQ. Kinds rather than products (opensips → VoIP, blackbox → probes) keep the name as label;
 * unknown names keep it too, in the "other" group.
 */
export function serviceInfo(name: string): ServiceInfo {
  const k = lookup(name)
  return k ? { id: k.generic ? name : k.id, label: k.generic ? name : k.label, category: k.category, known: true } : { id: name, label: name, category: 'other', known: false }
}

const logo = tv({
  base: 'inline-flex shrink-0 items-center justify-center [&>svg]:size-full',
  variants: {
    size: { sm: 'size-4', md: 'size-5', lg: 'size-7' },
    tile: { true: 'rounded-lg bg-default p-1 text-foreground', false: '' },
  },
  compoundVariants: [
    { tile: true, size: 'sm', class: 'size-6 p-1' },
    { tile: true, size: 'md', class: 'size-8 p-1.5' },
    { tile: true, size: 'lg', class: 'size-10 p-2' },
  ],
  defaultVariants: { size: 'md', tile: false },
})

export interface ServiceLogoProps extends DomProps {
  /** A job, exporter or service name: "postgres", "node", "ingress-nginx", "rabbitmq_prometheus"… */
  name: string
  size?: 'sm' | 'md' | 'lg'
  /** Draw it on a small rounded tile (lists, cards); plain for inline text. */
  tile?: boolean
  /** Accessible name; leave it out when the service name is written next to the logo (the logo is then decorative). */
  label?: string
  className?: string
}

/**
 * The logo of a service (PostgreSQL, Redis, Kafka, NGINX, Kubernetes, Linux, Windows…) in one colour (currentColor), so it
 * follows the theme. Unknown names get their category's icon, or the first letters of the name.
 */
export function ServiceLogo({ name, size = 'md', tile = false, label, className, ...rest }: ServiceLogoProps) {
  const k = lookup(name)
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const }
  let mark: ReactNode
  if (k && typeof k.icon === 'string') {
    mark = (
      <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
        <path d={SIMPLE_ICONS[k.icon as SimpleIconKey]} />
      </svg>
    )
  } else if (k) {
    mark = k.icon
  } else {
    // Unknown: two letters, so "opensips" and "freeswitch" still look different from each other.
    const letters = name.replace(/[^a-z0-9]/gi, '').slice(0, 2)
    return (
      <span {...rest} {...a11y} className={logo({ size, tile: true, className: ['font-semibold uppercase leading-none', size === 'sm' ? 'text-[9px]' : size === 'md' ? 'text-[11px]' : 'text-sm', className].filter(Boolean).join(' ') })}>
        {letters || '?'}
      </span>
    )
  }
  return (
    <span {...rest} {...a11y} className={logo({ size, tile, className })}>
      {mark ?? CATEGORY_ICON.other}
    </span>
  )
}

/** The icon of a category, for group headings. */
export const categoryIcon = (c: ServiceCategory) => CATEGORY_ICON[c]

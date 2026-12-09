import type { CompositeDoc } from '../../../composites/types'
import { ServiceHealthList, type ServiceHealth } from './component'

const SERVICES: ServiceHealth[] = [
  { id: 'api', name: 'api-gateway', status: 'operational', uptime: 99.99, p95: 84, errorRate: 0.08, owner: 'Platform', trend: [0.1, 0.08, 0.09, 0.07, 0.08, 0.08] },
  { id: 'checkout', name: 'checkout', status: 'degraded', uptime: 99.71, p95: 612, errorRate: 2.4, owner: 'Payments', trend: [0.4, 0.6, 1.1, 1.8, 2.2, 2.4] },
  { id: 'billing', name: 'billing', status: 'outage', uptime: 98.42, p95: 0, errorRate: 100, owner: 'Payments', trend: [0.2, 0.3, 12, 64, 100, 100] },
  { id: 'auth', name: 'auth', status: 'operational', uptime: 99.97, p95: 63, errorRate: 0.05, owner: 'Platform', trend: [0.05, 0.06, 0.05, 0.04, 0.05, 0.05] },
]

export const doc: CompositeDoc = {
  slug: 'service-health-list',
  name: 'ServiceHealthList',
  group: 'Observability',
  description: 'Services at a glance, worst first: status badge, uptime, p95 and error rate, owner and a small trend. Compact rows for dashboard cards.',
  covers: ['Datadog service list', 'Statuspage components', 'Tabler list group'],
  builtFrom: ['ListBox', 'StatusDot', 'Sparkline'],
  props: [
    {
      component: 'ServiceHealthList',
      rows: [
        { name: 'services', type: '{ id, name, status, uptime, p95, errorRate, trend?, owner? }[]', description: 'Sorted outage → degraded → operational.' },
        { name: 'onOpen', type: '(id) => void', description: 'Enter or click on a row.' },
        { name: 'compact', type: 'boolean', default: 'false', description: 'Hide trend, error rate and owner.' },
      ],
    },
  ],
  a11y: ['Rows are ListBox options named with status, uptime and p95; the status badge has text.'],
  demos: [
    { title: 'Full', Demo: () => <ServiceHealthList services={SERVICES} /> },
    { title: 'Compact (dashboard card)', Demo: () => <ServiceHealthList services={SERVICES} compact /> },
  ],
}

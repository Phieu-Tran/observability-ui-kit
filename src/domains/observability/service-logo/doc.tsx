import type { CompositeDoc } from '../../../composites/types'
import { ServiceLogo, serviceInfo } from './component'

// Real job names from a Prometheus that watches a whole estate.
const JOBS = ['node', 'windows', 'postgres', 'mongodb', 'redis', 'elasticsearch', 'kafka', 'rabbitmq_prometheus', 'ingress-nginx', 'nginx-vts', 'kube-state-metrics', 'cadvisor', 'nvidia_gpu', 'prometheus', 'alertmanager', 'blackbox', 'domain', 'freeswitch', 'opensips', 'custom']

export const doc: CompositeDoc = {
  slug: 'service-logo',
  name: 'ServiceLogo',
  group: 'Observability',
  description: 'The logo of a service from its job or exporter name ("pg_exporter" → PostgreSQL, "ingress-nginx" → NGINX), in one colour so it follows the theme. Unknown names get two letters. serviceInfo() gives the service name and its kind for grouping.',
  covers: ['Grafana / Datadog integration icons', 'Prometheus job lists'],
  builtFrom: ['Simple Icons (CC0) marks', 'gravity-ui logos'],
  props: [
    {
      component: 'ServiceLogo',
      rows: [
        { name: 'name', type: 'string', description: 'A job, exporter or service name; matched by the usual words (postgres|pg_, redis|valkey, kube, nginx…), first match wins.' },
        { name: 'size', type: '"sm" | "md" | "lg"', default: '"md"', description: '16, 20 or 28 px.' },
        { name: 'tile', type: 'boolean', default: 'false', description: 'On a small rounded tile, for lists and cards.' },
        { name: 'label', type: 'string', description: 'Accessible name. Leave it out when the name is written next to the logo: it is then decorative.' },
      ],
    },
    {
      component: 'serviceInfo(name)',
      rows: [{ name: 'returns', type: '{ id, label, category, known }', description: 'category: os | database | messaging | web | containers | virtualization | storage | monitoring | logs | probes | voip | gpu | other.' }],
    },
  ],
  a11y: ['Decorative (aria-hidden) unless label is set; then role="img" with that name.', 'Marks are drawn in currentColor, so they keep the contrast of the text around them in light and dark.'],
  demos: [
    {
      title: 'Jobs of a real Prometheus',
      Demo: () => (
        <ul className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
          {JOBS.map((j) => (
            <li key={j} className="flex items-center gap-2 text-sm">
              <ServiceLogo name={j} tile />
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-mono text-[13px]">{j}</span>
                <span className="truncate text-xs text-muted">{serviceInfo(j).label}</span>
              </span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      title: 'Sizes, inline and on a tile',
      Demo: () => (
        <div className="flex items-center gap-4">
          <ServiceLogo name="postgres" size="sm" label="PostgreSQL" />
          <ServiceLogo name="postgres" label="PostgreSQL" />
          <ServiceLogo name="postgres" size="lg" label="PostgreSQL" />
          <ServiceLogo name="redis" size="sm" tile label="Redis" />
          <ServiceLogo name="redis" tile label="Redis" />
          <ServiceLogo name="redis" size="lg" tile label="Redis" />
        </div>
      ),
    },
  ],
}

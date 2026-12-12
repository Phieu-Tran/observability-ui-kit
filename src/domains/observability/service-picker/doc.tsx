import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { ServicePicker, type ServicePickerOption } from './component'

// 26 jobs, as in a Prometheus that watches a whole estate: a row of tabs would scroll sideways.
const JOBS: ServicePickerOption[] = [
  { id: 'node', count: 324 }, { id: 'cadvisor', count: 65 }, { id: 'elasticsearch', count: 36, problems: 1 }, { id: 'ingress-nginx', count: 33 },
  { id: 'mongodb', count: 32 }, { id: 'redis', count: 29 }, { id: 'windows', count: 27 }, { id: 'kafka', count: 23 }, { id: 'freeswitch', count: 22 },
  { id: 'rabbitmq_prometheus', count: 20 }, { id: 'rabbitmq', count: 19, problems: 2 }, { id: 'blackbox', count: 19, problems: 3 }, { id: 'postgres', count: 13, problems: 1 },
  { id: 'nvidia_gpu', count: 11 }, { id: 'opensips', count: 9 }, { id: 'nginx-vts', count: 8 }, { id: 'other', count: 5 }, { id: 'alertmanager', count: 1 },
  { id: 'custom', count: 1 }, { id: 'domain', count: 1 }, { id: 'kube-state-metrics', count: 1 }, { id: 'prometheus', count: 1 },
]

function Many() {
  const [job, setJob] = useState<string | null>(null)
  return (
    <div className="flex w-full flex-col gap-3">
      <ServicePicker aria-label="Job" options={JOBS} value={job} onChange={setJob} allCount={JOBS.reduce((a, j) => a + (j.count ?? 0), 0)} />
      <p className="text-sm text-muted" aria-live="polite">
        {job ? `Showing ${job}` : 'Showing every job'}
      </p>
    </div>
  )
}

function Few() {
  const [job, setJob] = useState<string | null>('postgres')
  return <ServicePicker aria-label="Service" options={JOBS.slice(0, 4).concat({ id: 'postgres', count: 13 })} value={job} onChange={setJob} maxVisible={6} sort="none" />
}

export const doc: CompositeDoc = {
  slug: 'service-picker',
  name: 'ServicePicker',
  group: 'Observability',
  description: 'Pick one service out of many (Prometheus jobs, exporters, technologies): the few that matter as buttons with their logo, the rest behind "N more" in a searchable list grouped by kind. Services with problems come first. Replaces a row of tabs that scrolls sideways.',
  covers: ['Prometheus Targets job filter', 'Datadog integration picker'],
  builtFrom: ['ToggleButtonGroup', 'Popover', 'SearchField', 'ListBox (sections)', 'ServiceLogo'],
  props: [
    {
      component: 'ServicePicker',
      rows: [
        { name: 'options', type: '{ id, label?, count?, problems? }[]', description: 'id is the job or service name; the logo and the group come from it. Two jobs of the same service (ingress-nginx, nginx-vts) keep their ids as labels.' },
        { name: 'value / onChange', type: 'string | null / (id | null) => void', description: 'null is every service.' },
        { name: 'maxVisible', type: 'number', default: '5', description: 'Services shown as buttons; the picked one is always shown.' },
        { name: 'sort', type: '"problems" | "none"', default: '"problems"', description: 'Problems first, then the biggest; or your order.' },
        { name: 'allLabel / allCount', type: 'string / number', description: 'The "every service" button.' },
      ],
    },
  ],
  a11y: [
    'The buttons are a single-select toggle group; the rest is a dialog with a search field and a list box grouped by kind.',
    'A service with problems carries a red dot and "N down" in words.',
  ],
  demos: [
    { title: '22 jobs', description: 'Open "more" and type "rabbit" or "nginx".', Demo: Many },
    { title: 'A few services, your order', Demo: Few },
  ],
}

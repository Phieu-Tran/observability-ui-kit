import type { CompositeDoc } from '../types'
import { FunnelChart } from './component'

export const doc: CompositeDoc = {
  slug: 'funnel-chart',
  name: 'FunnelChart',
  group: 'Charts',
  description: 'Steps people drop out of: sign-up, checkout, onboarding, a sales pipeline. Each stage shows its count and share of the first; between stages, the conversion and how many were lost, with the biggest drop marked.',
  covers: ['AntD Charts Funnel', 'Recharts FunnelChart', 'Mantine FunnelChart', 'Mixpanel / Amplitude funnels'],
  builtFrom: ['@gravity-ui/icons', 'chart frame (table view)', 'semantic tokens'],
  props: [
    {
      component: 'FunnelChart',
      rows: [
        { name: 'stages', type: '{ id, label, value, description? }[]', description: 'In order, from the widest step.' },
        { name: 'align', type: '"centered" | "start"', default: '"centered"', description: 'Funnel shape, or bars from the start (easier to compare).' },
        { name: 'slot', type: 'number', default: '0', description: 'Palette slot of the bars.' },
        { name: 'formatValue', type: '(v) => string', description: 'Count format.' },
      ],
    },
  ],
  a11y: ['An ordered list of stages with their numbers in text; the drop between stages is text, the worst one is named for screen readers.', 'Table view with share of first and conversion from previous.'],
  demos: [
    {
      title: 'Sign-up funnel',
      Demo: () => (
        <FunnelChart
          title="Trial sign-ups, last 30 days"
          stages={[
            { id: 'visit', label: 'Visited pricing', value: 48200 },
            { id: 'start', label: 'Started sign-up', value: 9620 },
            { id: 'verify', label: 'Verified email', value: 7110 },
            { id: 'project', label: 'Created a project', value: 3840 },
            { id: 'invite', label: 'Invited a teammate', value: 1290 },
          ]}
        />
      ),
    },
    {
      title: 'Sales pipeline, aligned to the start',
      Demo: () => (
        <FunnelChart
          title="Pipeline"
          align="start"
          slot={3}
          formatValue={(v) => `${v} deals`}
          stages={[
            { id: 'lead', label: 'Leads', value: 320, description: 'All sources' },
            { id: 'qual', label: 'Qualified', value: 148 },
            { id: 'demo', label: 'Demo', value: 92 },
            { id: 'won', label: 'Won', value: 31 },
          ]}
        />
      ),
    },
  ],
}

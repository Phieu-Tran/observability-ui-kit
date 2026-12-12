import type { BlockDoc } from '../types'
import { DEMO_AUDIT } from '../_demo/admin'
import { AuditLog } from './component'


export const doc: BlockDoc = {
  slug: 'audit-log',
  name: 'AuditLog',
  group: 'Data',
  description: 'Who did what, when and from where: entries grouped by day with the actor, the action as a sentence, IP and place, security-relevant actions marked, changed fields before → after, a search and an action filter, and CSV export.',
  covers: ['GitHub / Vercel / Stripe audit log', 'Clerk / WorkOS audit events', 'admin activity history'],
  builtFrom: ['Avatar', 'Chip', 'Disclosure', 'SearchField', 'Select', 'Button'],
  props: [
    {
      component: 'AuditLog',
      rows: [
        { name: 'entries', type: '{ id, at, actor, action, summary, target?, severity?, ip?, location?, changes? }[]', description: 'Newest first; action is "category.verb", used by the filter.' },
        { name: 'groupByDay / filters / exportable', type: 'boolean', default: 'true / true / false', description: 'Day headings, search and action filter, Export CSV.' },
        { name: 'footer', type: 'ReactNode', description: 'Load more or an InfiniteScroll under the list.' },
      ],
    },
  ],
  a11y: ['Days are labelled sections; each entry reads as a sentence with its time in a <time> element.', 'Entries with changes are disclosures that open a table of field, before and after.'],
  demos: [
    { title: 'Workspace log', Demo: () => <AuditLog entries={DEMO_AUDIT} exportable /> },
    { title: 'Without filters or days', Demo: () => <AuditLog entries={DEMO_AUDIT.slice(0, 3)} filters={false} groupByDay={false} /> },
  ],
}

import type { CompositeDoc } from '../types'
import { JsonViewer } from './component'

const PAYLOAD = {
  id: 'evt_1Q8f2c',
  type: 'invoice.paid',
  created: 1765497600,
  livemode: false,
  data: {
    object: {
      id: 'in_7Hq2',
      customer: { id: 'cus_91', email: 'mai@acme.io', name: 'Mai Tran' },
      amount_paid: 4900,
      currency: 'usd',
      lines: [
        { description: 'Team plan × 1', amount: 4900, period: { start: '2026-12-01', end: '2026-12-31' } },
        { description: 'Extra seats × 0', amount: 0, period: null },
      ],
      metadata: { workspace: 'acme', note: 'Paid by card ending 4242. This note is long so you can see how long strings are cut and opened again on request.' },
    },
  },
}

export const doc: CompositeDoc = {
  slug: 'json-viewer',
  name: 'JsonViewer',
  group: 'Data display',
  description: 'A collapsible JSON tree: values coloured by type, sizes on closed nodes, copy any node, expand / collapse all, and a search that opens and marks the matches. For API responses, webhook payloads, log fields and settings.',
  covers: ['react-json-view', 'Chrome DevTools JSON preview', 'Postman response viewer'],
  builtFrom: ['Button', 'SearchField', 'CopyButton', 'semantic tokens'],
  props: [
    {
      component: 'JsonViewer',
      rows: [
        { name: 'data', type: 'unknown', description: 'Any JSON value, or a JSON string with `parse`.' },
        { name: 'parse', type: 'boolean', default: 'false', description: 'Parse a string first; an error message replaces the tree.' },
        { name: 'defaultExpandDepth', type: 'number', default: '1', description: 'Levels open at first.' },
        { name: 'rootName', type: 'string', description: 'Name of the root.' },
        { name: 'searchable / copyable / sortKeys', type: 'boolean', default: 'false / true / false', description: 'Search box, copy buttons, alphabetical keys.' },
        { name: 'maxStringLength / maxHeight', type: 'number', default: '120 / none', description: 'Cut long strings; scroll past a height.' },
      ],
    },
  ],
  a11y: ['Each object and array has a disclosure button that says its name, its size and whether it is open.', 'Values keep their quotes and commas, so it reads like JSON; colour is never the only clue to a type.'],
  demos: [
    { title: 'Webhook payload', Demo: () => <JsonViewer data={PAYLOAD} rootName="event" defaultExpandDepth={2} searchable maxHeight={420} /> },
    { title: 'From a string, with an error', Demo: () => <JsonViewer parse data={'{ "ok": true, "items": [1, 2, ] }'} /> },
  ],
}

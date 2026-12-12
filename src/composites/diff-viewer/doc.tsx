import type { CompositeDoc } from '../types'
import { DiffViewer } from './component'

const OLD = `# Deployment settings
replicas: 2
image: acme/api:2.3.1
resources:
  cpu: 500m
  memory: 512Mi
env:
  LOG_LEVEL: info
  FEATURE_SEARCH: "false"
  REGION: eu-west-1
probes:
  path: /healthz
  period: 10s
timeout: 30s
retries: 3`

const NEW = `# Deployment settings
replicas: 3
image: acme/api:2.4.0
resources:
  cpu: 500m
  memory: 1Gi
env:
  LOG_LEVEL: info
  FEATURE_SEARCH: "true"
  REGION: eu-west-1
  SENTRY_DSN: https://sentry.acme.dev/12
probes:
  path: /healthz
  period: 10s
timeout: 30s`

export const doc: CompositeDoc = {
  slug: 'diff-viewer',
  name: 'DiffViewer',
  group: 'Data display',
  description: 'Compare two texts: side by side or unified, line numbers, changed words highlighted inside changed lines, unchanged stretches folded with “Show n lines”. `diffLines()` gives the raw diff for your own UI. For config history, document versions, audit logs and AI edits.',
  covers: ['react-diff-viewer', 'GitHub file diff', 'Monaco diff (read-only)'],
  builtFrom: ['ToggleButtonGroup', 'Button', 'semantic tokens'],
  props: [
    {
      component: 'DiffViewer',
      rows: [
        { name: 'oldText / newText', type: 'string', description: 'The two versions.' },
        { name: 'oldLabel / newLabel', type: 'string', description: 'Column titles ("v2.3", "v2.4").' },
        { name: 'view / viewToggle', type: '"split" | "unified" / boolean', default: 'switchable, split', description: 'Fix the layout, or let people switch.' },
        { name: 'context', type: 'number', default: '3', description: 'Unchanged lines kept around each change.' },
        { name: 'ignoreWhitespace / wordLevel', type: 'boolean', default: 'false / true', description: 'Treat spacing changes as equal; mark changed words.' },
        { name: 'diffLines(a, b, { ignoreWhitespace })', type: 'DiffLine[]', description: '{ op: same | add | del, text, oldNo, newNo }[].' },
      ],
    },
  ],
  a11y: ['A table of lines; added and removed lines say so in words for screen readers, not only with colour and the + / − signs.', 'Folded stretches are buttons; the summary of added and removed lines is read first.'],
  demos: [
    { title: 'Config change', Demo: () => <DiffViewer oldText={OLD} newText={NEW} oldLabel="deploy.yaml · v2.3" newLabel="deploy.yaml · v2.4" context={2} /> },
    { title: 'Unified, a sentence edit', Demo: () => <DiffViewer view="unified" oldText={'Refunds are processed within 14 days.\nContact support for help.'} newText={'Refunds are processed within 5 business days.\nContact support for help.'} /> },
  ],
}

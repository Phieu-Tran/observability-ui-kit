import type { CompositeDoc } from '../../../composites/types'
import { SpanDetail } from './component'

export const doc: CompositeDoc = {
  slug: 'span-detail',
  name: 'SpanDetail',
  group: 'Observability',
  description: 'Everything about one span: share of the trace, timing, status with the error text, attributes as monospace key/value rows, and in-span events on a mini timeline.',
  covers: ['Jaeger span details', 'OpenTelemetry span attributes / events'],
  builtFrom: ['DescriptionList', 'StatusDot', 'semantic tokens'],
  props: [
    {
      component: 'SpanDetail',
      rows: [
        { name: 'span', type: 'WaterfallSpan', description: 'The span (same shape as TraceWaterfall).' },
        { name: 'traceDuration', type: 'number', description: 'For the share bar.' },
        { name: 'attributes', type: 'Record<string, string | number | boolean>', description: 'Tags such as http.method.' },
        { name: 'events', type: '{ at, name }[]', description: 'Offsets in ms from the span start.' },
        { name: 'errorMessage / actions', type: 'string / ReactNode', description: 'Failure text; buttons in the header.' },
      ],
    },
  ],
  a11y: ['A labelled section with a heading; attributes are a description list.'],
  demos: [
    {
      title: 'Failed span',
      Demo: () => (
        <SpanDetail
          span={{ id: 's5', parent: 's3', service: 'billing', name: 'ChargeCard', start: 102, duration: 540, error: true }}
          traceDuration={742}
          errorMessage="502 from card processor"
          attributes={{ 'http.method': 'POST', 'http.status_code': 502, 'peer.service': 'card-processor', retry: true }}
          events={[
            { at: 0, name: 'start' },
            { at: 412, name: 'exception: upstream returned 502' },
            { at: 540, name: 'end' },
          ]}
        />
      ),
    },
    { title: 'Minimal', Demo: () => <SpanDetail span={{ id: 's2', parent: 's1', service: 'auth', name: 'VerifyToken', start: 4, duration: 38 }} traceDuration={742} /> },
  ],
}

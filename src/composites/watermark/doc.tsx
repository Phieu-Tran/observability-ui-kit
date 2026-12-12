import type { CompositeDoc } from '../types'
import { Watermark } from './component'

const LETTER = (
  <div className="flex flex-col gap-2 rounded-2xl border border-separator bg-surface p-6 text-sm">
    <h4 className="text-base font-semibold">Q4 board update</h4>
    <p>Revenue grew 18% quarter on quarter, led by the Team plan. Churn held at 2.1%. We hired four engineers and opened the Hanoi office.</p>
    <p className="text-muted">Next: pricing review in January, SOC 2 audit in February.</p>
  </div>
)

export const doc: CompositeDoc = {
  slug: 'watermark',
  name: 'Watermark',
  group: 'Data display',
  description: 'Repeats a faint text or logo over its content: “Confidential” on documents, “DRAFT” or “PAID” on invoices, the viewer’s email on shared screens. The mark is an SVG mask, so its colour is a theme token and it follows dark mode; it shows in prints.',
  covers: ['AntD Watermark', 'document “Confidential” stamps', 'invoice PAID / VOID'],
  builtFrom: ['semantic tokens', 'CSS mask'],
  props: [
    {
      component: 'Watermark',
      rows: [
        { name: 'text', type: 'string | string[]', description: 'One or more lines.' },
        { name: 'image', type: 'string', description: 'A logo URL instead of text.' },
        { name: 'tone', type: '"muted" | "danger" | "success" | "accent"', default: '"muted"', description: 'Token colour.' },
        { name: 'rotate / gap / fontSize / opacity', type: 'number / [x, y] / number / 0–1', default: '-22 / [120, 100] / 16 / 0.12', description: 'Layout of the repeated marks.' },
      ],
    },
  ],
  a11y: ['Decorative: hidden from screen readers and from the pointer, so the content stays readable and clickable.', 'It deters copying; it does not protect anything. Say “Confidential” in the text too when it matters.'],
  demos: [
    { title: 'Viewer and date', Demo: () => <Watermark text={['Mai Tran', 'Confidential · 12 Dec 2026']} className="w-full max-w-lg">{LETTER}</Watermark> },
    { title: 'PAID stamp', Demo: () => <Watermark text="PAID" tone="success" fontSize={28} opacity={0.16} gap={[80, 80]} className="w-full max-w-lg">{LETTER}</Watermark> },
  ],
}

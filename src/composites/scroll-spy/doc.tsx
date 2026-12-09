import type { CompositeDoc } from '../types'
import { ScrollSpy } from './component'

const SECTIONS = [
  { id: 'spy-overview', label: 'Overview', text: 'ScrollSpy watches the sections on the page and marks the one you are reading.' },
  { id: 'spy-install', label: 'Install', text: 'It needs only the section ids. Each link scrolls smoothly and moves focus to its section.' },
  { id: 'spy-config', label: 'Configure', level: 2 as const, text: 'Use offset for a sticky header so a section counts as current once it passes under it.' },
  { id: 'spy-usage', label: 'Usage', text: 'The current link gets aria-current="location". At the bottom of the page the last section wins.' },
  { id: 'spy-faq', label: 'FAQ', text: 'It follows window scrolling, which is how the demo app and most docs pages scroll.' },
]

export const doc: CompositeDoc = {
  slug: 'scroll-spy',
  name: 'ScrollSpy',
  group: 'Layout',
  description: '"On this page" navigation that follows the reader: the section under the header is highlighted, links scroll smoothly (or jump with reduced motion) and focus the section.',
  covers: ['AntD Anchor', 'Tabler docs "On this page"', 'Bootstrap scrollspy'],
  builtFrom: ['semantic tokens', 'native anchors'],
  props: [
    {
      component: 'ScrollSpy',
      rows: [
        { name: 'items', type: '{ id, label, level? }[]', description: 'Section ids on the page; level 2 indents.' },
        { name: 'offset', type: 'number', default: '96', description: 'Height of a sticky header in px.' },
        { name: 'aria-label', type: 'string', default: '"On this page"', description: 'Name of the nav and its heading.' },
        { name: 'onActiveChange', type: '(id) => void', description: 'Called when the current section changes.' },
      ],
    },
  ],
  a11y: ['A labelled nav of real links; the current one has aria-current="location".', 'Activating a link focuses the section so screen readers continue from there.'],
  demos: [
    {
      title: 'Short page (custom label, last section wins at the bottom)',
      Demo: () => (
        <div className="grid w-full gap-6 md:grid-cols-[1fr_12rem]">
          <div className="flex flex-col gap-4">
            {['Billing', 'Invoices', 'Tax'].map((t) => (
              <section key={t} id={`spy2-${t.toLowerCase()}`} className="flex min-h-40 flex-col gap-2 rounded-2xl bg-surface-secondary p-4 outline-none">
                <h3 className="font-semibold">{t}</h3>
              </section>
            ))}
          </div>
          <ScrollSpy aria-label="Sections" items={['Billing', 'Invoices', 'Tax'].map((t) => ({ id: `spy2-${t.toLowerCase()}`, label: t }))} className="top-24 self-start md:sticky" />
        </div>
      ),
    },
    {
      title: 'Docs page',
      Demo: () => (
        <div className="grid w-full gap-6 md:grid-cols-[1fr_12rem]">
          <div className="flex flex-col gap-6">
            {SECTIONS.map((s) => (
              <section key={s.id} id={s.id} className="flex min-h-56 flex-col gap-2 rounded-2xl border border-separator p-4 outline-none">
                <h3 className="font-semibold">{s.label}</h3>
                <p className="text-sm text-muted">{s.text}</p>
              </section>
            ))}
          </div>
          <ScrollSpy items={SECTIONS} className="top-24 self-start md:sticky" />
        </div>
      ),
    },
  ],
}

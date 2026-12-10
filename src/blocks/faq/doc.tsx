import type { BlockDoc } from '../types'
import { Faq, type FaqSection } from './component'

const SECTIONS: FaqSection[] = [
  {
    id: 'doc-faq-billing',
    title: 'Billing',
    items: [
      { question: 'How does per-seat pricing work?', answer: 'You pay for people who can sign in. Viewers on the public status page are free.' },
      { question: 'Can I switch between monthly and yearly?', answer: 'Yes, any time. We credit the unused part of the current period.' },
    ],
  },
  {
    id: 'doc-faq-data',
    title: 'Data and retention',
    items: [
      { question: 'How long do you keep logs?', answer: '7 days on Starter, 30 days on Team, 400 days on Business.' },
      { question: 'Where is my data stored?', answer: 'In the region you pick at sign-up: Singapore, Frankfurt or Virginia.' },
    ],
  },
]

export const doc: BlockDoc = {
  slug: 'faq',
  name: 'FAQ',
  group: 'Content',
  description: 'Questions and answers in titled sections: one accordion per section, an optional search across questions and answers with a live count, and an optional "On this page" rail on wide screens.',
  covers: ['Tailwind Plus FAQ sections', 'Tabler FAQ', 'AntD Collapse FAQ'],
  builtFrom: ['Accordion', 'SearchField', 'ScrollSpy'],
  props: [
    {
      component: 'Faq',
      rows: [
        { name: 'sections', type: '{ id; title; items: { question; answer; answerText? }[] }[]', description: 'Section ids become anchors (#billing); give `answerText` when an answer is not plain text so search finds it.' },
        { name: 'searchable / rail', type: 'boolean', description: 'Search field with a result count; ScrollSpy rail beside the sections.' },
        { name: 'headingLevel / variant', type: '2 | 3 / "default" | "surface"', default: '2 / "surface"', description: 'Use 3 inside a page that already has h2s; "default" inside a card.' },
      ],
    },
  ],
  a11y: ['Each question is a button inside a heading (React Aria Disclosure); sections are named by their headings.', 'The result count is a polite live region.'],
  demos: [
    { title: 'Searchable, two sections', Demo: () => <Faq searchable sections={SECTIONS} /> },
    { title: 'In a card', description: 'One untitled section, default accordion.', Demo: () => <Faq variant="default" headingLevel={3} sections={[{ ...SECTIONS[1], id: 'doc-faq-card', title: '' }]} /> },
  ],
}

import type { BlockDoc } from '../types'
import { Footer } from './component'

const COLUMNS = [
  { title: 'Product', links: [{ label: 'Overview', href: '#overview' }, { label: 'Pricing', href: '#pricing' }, { label: 'Changelog', href: '#changelog' }, { label: 'Status', href: '#status' }] },
  { title: 'Company', links: [{ label: 'About', href: '#about' }, { label: 'Careers', href: '#careers' }, { label: 'Contact', href: '#contact' }] },
  { title: 'Legal', links: [{ label: 'Terms', href: '#terms' }, { label: 'Privacy', href: '#privacy' }] },
]

export const doc: BlockDoc = {
  slug: 'footer',
  name: 'Footer',
  group: 'Page frame',
  description: 'Site footer: brand and a short blurb, link columns, and a bottom line for copyright and legal links. Columns stack on phones.',
  covers: ['Tailwind Plus footers', 'Tabler footer'],
  builtFrom: ['Link'],
  props: [
    {
      component: 'Footer',
      rows: [
        { name: 'brand', type: 'ReactNode', description: 'Product name or logo.' },
        { name: 'blurb', type: 'ReactNode', description: 'What the product is, in a sentence.' },
        { name: 'columns', type: '{ title: string; links: { label; href }[] }[]', description: 'Each column becomes a `nav` named by its title.' },
        { name: 'bottom', type: 'ReactNode', description: 'Copyright line.' },
      ],
    },
  ],
  a11y: ['A `footer` landmark; each column is a `nav` labelled by its title so screen readers can tell them apart.'],
  demos: [
    {
      title: 'Three columns',
      Demo: () => <Footer brand="Acme" blurb="Observability your whole team can read. Built with HeroUI v3." columns={COLUMNS} bottom="© 2026 Acme Inc." />,
    },
    {
      title: 'Minimal',
      Demo: () => <Footer brand="Acme Status" columns={[{ title: 'Links', links: [{ label: 'acme.io', href: '#home' }, { label: 'Support', href: '#support' }] }]} />,
    },
  ],
}

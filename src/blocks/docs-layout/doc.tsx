import { Button, Card, toast } from '@heroui/react'
import { Bell, CreditCard, Gear, PlugConnection, Rocket, ShieldCheck } from '@gravity-ui/icons'
import { MarkdownView, markdownHeadings } from '../../composites/markdown-view/component'
import { HELP_ARTICLES, HELP_BODY, HELP_CATEGORIES, HELP_NAV } from '../_demo/content'
import type { BlockDoc } from '../types'
import { DocsLayout, HelpCenter } from './component'

const ICONS = [<Rocket key="1" />, <Bell key="2" />, <CreditCard key="3" />, <ShieldCheck key="4" />, <PlugConnection key="5" />, <Gear key="6" />]

export const doc: BlockDoc = {
  slug: 'docs-layout',
  name: 'DocsLayout / HelpCenter',
  group: 'Content',
  description: 'Documentation and a help center. HelpCenter is the front page: a big search over the articles, topic cards and popular articles. DocsLayout is an article: section navigation (a menu on phones), breadcrumbs, the page with “On this page”, previous / next, last update, Edit this page and “Was this helpful?”.',
  covers: ['Docusaurus / Mintlify / Nextra layouts', 'Intercom / Zendesk help center'],
  builtFrom: ['Breadcrumbs', 'Disclosure', 'Link', 'Button', 'SearchField', 'Card', 'Shape', 'ScrollSpy'],
  props: [
    {
      component: 'DocsLayout',
      rows: [
        { name: 'nav / current', type: '{ title, items: { slug, label, href, badge? }[] }[] / string', description: 'Sections and the page shown (aria-current).' },
        { name: 'title / description / breadcrumbs', type: '…', description: 'Page h1 and its trail.' },
        { name: 'children / toc', type: 'ReactNode / { id, text, level }[]', description: 'Body and its headings.' },
        { name: 'updated / editHref / onFeedback', type: 'Date / string / (helpful) => void', description: 'Footer of the page.' },
      ],
    },
    {
      component: 'HelpCenter',
      rows: [
        { name: 'title / subtitle', type: 'ReactNode', description: 'Hero over the search; title is the page h1.' },
        { name: 'categories', type: '{ id, title, description, icon?, href, count? }[]', description: 'Topic cards.' },
        { name: 'articles / popular', type: '{ slug, title, excerpt?, href, category? }[] / string[]', description: 'Searched as people type; popular slugs listed below.' },
        { name: 'contact', type: 'ReactNode', description: 'A last card: talk to a person.' },
      ],
    },
  ],
  a11y: ['Navigation is a named <nav> with aria-current on the page; on phones it folds into a disclosure.', 'Search results are a polite live region; previous / next is its own named navigation.'],
  demos: [
    {
      title: 'Help center front page',
      Demo: () => (
        <HelpCenter
          title="How can we help?"
          subtitle="Search the docs, or browse by topic."
          categories={HELP_CATEGORIES.map((c, i) => ({ ...c, icon: ICONS[i] }))}
          articles={HELP_ARTICLES}
          popular={['escalation-policies', 'api-keys', 'two-step', 'change-plan']}
          contact={
            <Card>
              <Card.Content className="flex flex-wrap items-center justify-between gap-4">
                <span>
                  <span className="block font-semibold">Still stuck?</span>
                  <span className="text-sm text-muted">Our team answers in under 4 hours on weekdays.</span>
                </span>
                <Button>Contact support</Button>
              </Card.Content>
            </Card>
          }
        />
      ),
    },
    {
      title: 'Article',
      Demo: () => (
        <DocsLayout
          className="px-0"
          nav={HELP_NAV}
          current="escalation-policies"
          title="Set up an escalation policy"
          description="Decide who is paged, in which order, and when."
          breadcrumbs={[{ label: 'Help', href: '/help' }, { label: 'Alerts and on-call' }]}
          toc={markdownHeadings(HELP_BODY, 2)}
          updated={new Date(2026, 10, 30)}
          editHref="https://github.com"
          onFeedback={(h) => toast(h ? 'Glad it helped' : 'Thanks, we will improve it')}
        >
          <MarkdownView headingIds>{HELP_BODY}</MarkdownView>
        </DocsLayout>
      ),
    },
  ],
}

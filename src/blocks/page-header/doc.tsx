import { Button, Tabs } from '@heroui/react'
import { ArrowDownToLine, PersonPlus, Plus } from '@gravity-ui/icons'
import type { BlockDoc } from '../types'
import { PageHeader } from './component'

export const doc: BlockDoc = {
  slug: 'page-header',
  name: 'PageHeader',
  group: 'Page frame',
  description: 'The top of every page: optional breadcrumbs, a pretitle, the h1, a description and the page actions, with an optional row for tabs or filters.',
  covers: ['Tabler page header', 'Tailwind Plus page headings', 'AntD PageHeader'],
  builtFrom: ['Breadcrumbs', 'Button'],
  props: [
    {
      component: 'PageHeader',
      rows: [
        { name: 'title', type: 'ReactNode', description: 'Rendered as the page `h1`. One per page.' },
        { name: 'pretitle', type: 'ReactNode', description: 'Section or record type above the title.' },
        { name: 'description', type: 'ReactNode', description: 'One sentence about what the page shows.' },
        { name: 'actions', type: 'ReactNode', description: 'Buttons at the end of the title row; wraps under the title on phones.' },
        { name: 'breadcrumbs', type: '{ label: string; href?: string }[]', description: 'Only when the page frame has no breadcrumbs of its own.' },
        { name: 'children', type: 'ReactNode', description: 'A row under the title, e.g. Tabs or a FilterBar.' },
      ],
    },
  ],
  a11y: ['Renders the page `h1`; keep one per page so the heading outline starts here.', 'Breadcrumbs are a `nav` with the current page marked `aria-current`.'],
  demos: [
    {
      title: 'Title with actions',
      Demo: () => (
        <PageHeader
          pretitle="Admin"
          title="Users"
          description="48 people in the Acme workspace."
          actions={
            <>
              <Button variant="secondary">
                <ArrowDownToLine />
                Export
              </Button>
              <Button>
                <PersonPlus />
                Invite user
              </Button>
            </>
          }
        />
      ),
    },
    {
      title: 'Breadcrumbs and a tab row',
      description: 'For pages outside an app frame, or a record page with sections.',
      Demo: () => (
        <PageHeader
          breadcrumbs={[{ label: 'Projects', href: '#' }, { label: 'Checkout', href: '#' }, { label: 'Settings' }]}
          title="Project settings"
          actions={
            <Button size="sm">
              <Plus />
              New environment
            </Button>
          }
        >
          <Tabs defaultSelectedKey="general">
            <Tabs.ListContainer>
              <Tabs.List aria-label="Settings sections">
                {['General', 'Environments', 'Members', 'Danger zone'].map((t) => (
                  <Tabs.Tab key={t} id={t.toLowerCase()}>
                    {t}
                    <Tabs.Indicator />
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs.ListContainer>
            {['General', 'Environments', 'Members', 'Danger zone'].map((t) => (
              <Tabs.Panel key={t} id={t.toLowerCase()} className="pt-4 text-sm text-muted">
                {t} settings for the checkout project.
              </Tabs.Panel>
            ))}
          </Tabs>
        </PageHeader>
      ),
    },
  ],
}

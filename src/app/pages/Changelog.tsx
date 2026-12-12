import { Card } from '@heroui/react'
import { Changelog as ChangelogBlock } from '../../blocks/changelog/component'
import { Faq } from '../../blocks/faq/component'
import { artwork } from '../../composites/_demo/art'
import { Carousel } from '../../composites/carousel/component'
import { DiffViewer } from '../../composites/diff-viewer/component'
import { MarkdownView } from '../../composites/markdown-view/component'
import { Image } from '../../composites/image/component'
import { PageHeader } from '../../blocks/page-header/component'
import { AppLayout } from '../layout/AppLayout'

type Tag = 'upcoming' | 'latest' | 'feature' | 'fix'

const RELEASES: { v: string; date: string; tag: Tag; summary: string; notes: string[] }[] = [
  { v: '2.15.0', date: 'Dec 11, 2026', tag: 'upcoming', summary: 'Status page subscriptions and richer traces.', notes: ['Status page subscriptions by email', 'Trace waterfall shows span errors inline', 'Carousel, lightbox and masonry gallery in Files'] },
  { v: '2.14.0', date: 'Dec 9, 2026', tag: 'latest', summary: 'Time ranges, live logs and smarter pickers.', notes: ['Time range picker 15m – 14d with auto refresh', 'Logs live tail', 'Alert rule editor', 'Charts rebuilt on Recharts', 'Time picker, cascader, tree select, transfer and @mentions'] },
  { v: '2.13.2', date: 'Nov 28, 2026', tag: 'fix', summary: 'Small fixes after 2.13.', notes: ['Fixed CSV export of the users table', 'Dark mode contrast on charts'] },
  { v: '2.13.0', date: 'Nov 14, 2026', tag: 'feature', summary: 'Kanban and two-step verification.', notes: ['Kanban board for tasks', 'Two-step verification with authenticator apps', 'Keyboard shortcuts for the command palette'] },
  { v: '2.12.0', date: 'Oct 30, 2026', tag: 'feature', summary: 'Hosts and on-call.', notes: ['Hosts page with CPU, memory and disk per node', 'On-call rotation card on the dashboard', 'Invite teammates with a role and team'] },
  { v: '2.11.0', date: 'Oct 12, 2026', tag: 'feature', summary: 'The first public release of Acme Console.', notes: ['Dashboard, metrics, logs and traces', 'Alerts with email and Slack', 'Public status page'] },
]

const HIGHLIGHTS = [
  { title: 'Time ranges everywhere', text: '15 minutes to 14 days, custom ranges and auto refresh on every page.', art: 1 },
  { title: 'Charts that breathe', text: 'Smooth Recharts areas, soft grids and tooltip cards in HeroUI style.', art: 0 },
  { title: 'Roles in one view', text: 'Move permissions between Admin, Editor and Viewer.', art: 4 },
  { title: '@mentions in chat', text: 'Bring a teammate into the thread as you type.', art: 2 },
  { title: 'Plan a meeting in seconds', text: 'The new event form keeps the length when you move the start.', art: 3 },
]

const FAQ = [
  ['How long do you keep logs?', '30 days on Team, 400 days on Business. Older data is aggregated into metrics.'],
  ['Can I self-host Acme Console?', 'Not yet. A single-tenant option is planned for 2027.'],
  ['Which theme does the console use?', 'HeroUI v3’s default theme in light and dark, with an 8-color chart palette validated for color-vision deficiency.'],
]


const UPGRADE_NOTES = `Agents update on their own. If you pinned a version, change three lines in **acme-agent.yaml**:

- \`logs.tail\` turns on the new live tail
- \`traces.sample\` replaces \`traces.rate\` (same meaning, a fraction from 0 to 1)
- \`time_range.max\` raises the longest range to 14 days

> Old keys keep working until 2.16, with a warning in the agent log.`

const AGENT_OLD = `agent:
  version: 2.13.2
  region: ap-southeast-1
logs:
  enabled: true
traces:
  enabled: true
  rate: 0.2
time_range:
  max: 7d`

const AGENT_NEW = `agent:
  version: 2.14.0
  region: ap-southeast-1
logs:
  enabled: true
  tail: true
traces:
  enabled: true
  sample: 0.2
time_range:
  max: 14d`

/** Product changelog: highlight carousel, one section per release, FAQ, and an "On this page" rail that follows the reader. */
export function Changelog() {
  return (
    <AppLayout crumbs={[{ label: 'Pages' }, { label: 'Changelog' }]}>
      <PageHeader pretitle="Product" title="Changelog" description="What shipped in Acme Console." />
      <Carousel aria-label="Highlights" slidesPerView={3} autoplay={6000} className="mb-6">
        {HIGHLIGHTS.map((h) => (
          <Card key={h.title} className="h-full overflow-hidden p-0">
            <Image src={artwork(h.art, 800, 420)} alt="" ratio="16 / 7" radius="none" loading="eager" />
            <Card.Header className="px-4 pt-3">
              <Card.Title>{h.title}</Card.Title>
              <Card.Description>{h.text}</Card.Description>
            </Card.Header>
            <span className="pb-4" />
          </Card>
        ))}
      </Carousel>
      <ChangelogBlock
        rail
        releases={RELEASES.map((r) => ({ version: r.v, date: r.date, kind: r.tag, summary: r.summary, notes: r.notes }))}
        extra={[
          {
            id: 'upgrade',
            label: 'Upgrading to 2.14',
            content: (
              <Card>
                <Card.Header>
                  <h2 className="text-lg font-semibold">Upgrading to 2.14</h2>
                </Card.Header>
                <Card.Content className="flex flex-col gap-6">
                  <MarkdownView size="sm">{UPGRADE_NOTES}</MarkdownView>
                  <DiffViewer oldText={AGENT_OLD} newText={AGENT_NEW} oldLabel="acme-agent.yaml · 2.13" newLabel="acme-agent.yaml · 2.14" context={2} />
                </Card.Content>
              </Card>
            ),
          },
          {
            id: 'faq',
            label: 'FAQ',
            content: (
              <Card>
                <Card.Header>
                  <h2 className="text-lg font-semibold">FAQ</h2>
                </Card.Header>
                <Card.Content>
                  <Faq variant="default" sections={[{ id: 'changelog-faq', title: '', items: FAQ.map(([question, answer]) => ({ question, answer })) }]} />
                </Card.Content>
              </Card>
            ),
          },
        ]}
      />
    </AppLayout>
  )
}

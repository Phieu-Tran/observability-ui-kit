import { Accordion, Card, Chip } from '@heroui/react'
import { artwork } from '../../composites/_demo/art'
import { Carousel } from '../../composites/carousel/component'
import { Image } from '../../composites/image/component'
import { ScrollSpy } from '../../composites/scroll-spy/component'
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
const TAG_COLOR: Record<Tag, 'default' | 'success' | 'warning' | 'accent'> = { upcoming: 'default', latest: 'success', fix: 'warning', feature: 'accent' }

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

const slug = (v: string) => `v${v.replace(/\./g, '-')}`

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
      <div className="grid gap-6 xl:grid-cols-[1fr_14rem]">
        <div className="flex flex-col gap-4">
          {RELEASES.map((r) => (
            <section key={r.v} id={slug(r.v)} aria-labelledby={`${slug(r.v)}-h`} className="scroll-mt-24 outline-none">
              <Card>
                <Card.Header className="flex-row flex-wrap items-center gap-2">
                  <h2 id={`${slug(r.v)}-h`} className="text-lg font-semibold">
                    v{r.v}
                  </h2>
                  <Chip size="sm" variant="soft" color={TAG_COLOR[r.tag]}>
                    {r.tag}
                  </Chip>
                  <span className="ms-auto text-sm text-muted">{r.date}</span>
                </Card.Header>
                <Card.Content className="flex flex-col gap-2">
                  <p className="text-sm">{r.summary}</p>
                  <ul className="ms-4 list-disc text-sm text-muted">
                    {r.notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </Card.Content>
              </Card>
            </section>
          ))}
          <section id="faq" aria-labelledby="faq-h" className="scroll-mt-24 outline-none">
            <Card>
              <Card.Header>
                <h2 id="faq-h" className="text-lg font-semibold">
                  FAQ
                </h2>
              </Card.Header>
              <Card.Content>
                <Accordion>
                  {FAQ.map(([q, a], i) => (
                    <Accordion.Item key={i} id={`q${i}`}>
                      <Accordion.Heading>
                        <Accordion.Trigger>
                          {q}
                          <Accordion.Indicator />
                        </Accordion.Trigger>
                      </Accordion.Heading>
                      <Accordion.Panel>
                        <Accordion.Body className="text-sm text-muted">{a}</Accordion.Body>
                      </Accordion.Panel>
                    </Accordion.Item>
                  ))}
                </Accordion>
              </Card.Content>
            </Card>
          </section>
        </div>
        <ScrollSpy items={[...RELEASES.map((r) => ({ id: slug(r.v), label: `v${r.v}` })), { id: 'faq', label: 'FAQ' }]} offset={88} className="top-20 hidden self-start xl:sticky xl:block" />
      </div>
    </AppLayout>
  )
}

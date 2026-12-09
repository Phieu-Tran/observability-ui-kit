import { Accordion, Card, Chip } from '@heroui/react'
import { Timeline } from '../../composites/timeline/component'
import { PageHeader } from '../blocks/PageHeader'
import { AppLayout } from '../layout/AppLayout'

const RELEASES = [
  { v: '2.15.0', date: 'Dec 11, 2026', tag: 'upcoming', notes: ['Status page subscriptions by email', 'Trace waterfall shows span errors inline'] },
  { v: '2.14.0', date: 'Dec 9, 2026', tag: 'latest', notes: ['Time range picker 15m – 14d with auto refresh', 'Logs live tail', 'Alert rule editor'] },
  { v: '2.13.2', date: 'Nov 28, 2026', tag: 'fix', notes: ['Fixed CSV export of the users table', 'Dark mode contrast on charts'] },
  { v: '2.13.0', date: 'Nov 14, 2026', tag: 'feature', notes: ['Kanban board for tasks', 'Two-step verification with authenticator apps'] },
]
const FAQ = [
  ['How long do you keep logs?', '30 days on Team, 400 days on Business. Older data is aggregated into metrics.'],
  ['Can I self-host Acme Console?', 'Not yet. A single-tenant option is planned for 2027.'],
  ['Which theme does the console use?', 'HeroUI v3’s default theme in light and dark, with an 8-color chart palette validated for color-vision deficiency.'],
]

/** Product changelog (timeline) and FAQ (accordion). */
export function Changelog() {
  return (
    <AppLayout crumbs={[{ label: 'Pages' }, { label: 'Changelog' }]}>
      <PageHeader pretitle="Product" title="Changelog" description="What shipped in Acme Console." />
      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card>
          <Card.Content>
            <Timeline
              aria-label="Releases"
              items={RELEASES.map((r) => ({
                id: r.v,
                time: r.date,
                title: (
                  <span className="flex items-center gap-2">
                    v{r.v}
                    <Chip size="sm" variant="soft" color={r.tag === 'latest' ? 'success' : r.tag === 'fix' ? 'warning' : r.tag === 'upcoming' ? 'default' : 'accent'}>
                      {r.tag}
                    </Chip>
                  </span>
                ),
                color: r.tag === 'latest' ? 'success' : 'accent',
                extra: (
                  <ul className="ms-4 list-disc text-sm text-muted">
                    {r.notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                ),
              }))}
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>FAQ</Card.Title>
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
      </div>
    </AppLayout>
  )
}

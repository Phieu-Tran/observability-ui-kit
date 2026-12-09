import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Accordion, Avatar, Button, Card, Chip, SearchField, Switch, Table } from '@heroui/react'
import { Bell, ChartLine, Check, CircleCheck, Layers, ListCheck, Magnifier, Pulse, Timeline as TimelineIcon } from '@gravity-ui/icons'
import { Carousel } from '../../../composites/carousel/component'
import { MockupBrowser } from '../../../composites/mockup-affix/component'
import { Ribbon } from '../../../composites/ribbon/component'
import { ScrollSpy } from '../../../composites/scroll-spy/component'
import { Shape } from '../../../composites/shape/component'
import { Sparkline } from '../../../composites/sparkline/component'
import { plans } from '../../data/workspace'
import { daily } from '../../data/seed'
import { SiteLayout } from '../../layout/SiteLayout'

const FEATURES = [
  { icon: <ChartLine />, title: 'Metrics that read like a story', text: 'Smooth charts, thresholds and drag-to-zoom. Compare any period with the one before.' },
  { icon: <ListCheck />, title: 'Logs you can actually search', text: 'Query with service:billing level:error, follow a live tail, jump to the trace.' },
  { icon: <TimelineIcon />, title: 'Traces down to the span', text: 'A waterfall with every service in colour and the slow span in plain sight.' },
  { icon: <Bell />, title: 'Alerts with a calm pager', text: 'Thresholds, escalation order, quiet hours and one-click silences.' },
  { icon: <Pulse />, title: 'Incidents, start to finish', text: 'A shared timeline, @mentions and time to acknowledge, mitigate and resolve.' },
  { icon: <Layers />, title: 'A status page in minutes', text: '90 days of uptime per service, published from the same data.' },
]

const QUOTES = [
  { name: 'Linh Pham', role: 'SRE lead, Globex', text: 'We cut time to acknowledge from 14 minutes to 3. The incident timeline does the postmortem for us.' },
  { name: 'Huy Le', role: 'CTO, Initech', text: 'Our product managers read the dashboards now. That never happened with our old tools.' },
  { name: 'Chi Tran', role: 'Platform engineer, Umbrella', text: 'The query bar is the first log search our whole team learned in a day.' },
  { name: 'An Nguyen', role: 'Founder, Hooli', text: 'Status page, alerts and traces in one place, and the bill is predictable.' },
]

/** Marketing home: hero with a live product preview, feature grid, proof, testimonials and a call to action. */
export function Landing() {
  const navigate = useNavigate()
  return (
    <SiteLayout>
      <section className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 pt-16 pb-10 text-center">
        <Chip variant="soft" color="accent">
          New in 2.14: incidents and latency heatmaps
        </Chip>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">Know what broke, why, and who is on it.</h1>
        <p className="max-w-2xl text-lg text-muted">Metrics, logs, traces, alerts and incidents in one calm console your whole team can read.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button size="lg" onPress={() => navigate('/onboarding')}>
            Start free
          </Button>
          <Button size="lg" variant="secondary" onPress={() => navigate('/')}>
            Open the live demo
          </Button>
        </div>
        <p className="text-sm text-muted">Free for 3 dashboards. No credit card.</p>
      </section>

      <section aria-label="Product preview" className="mx-auto max-w-5xl px-4">
        <MockupBrowser url="app.acme.io/observability">
          <div className="grid gap-3 bg-background p-4 sm:grid-cols-3">
            {[
              { label: 'Requests / s', value: '754', data: daily(1, 24, 740, { weekend: 0.1 }), slot: 0 },
              { label: 'p95 latency', value: '209 ms', data: daily(2, 24, 210, { weekend: 0.05 }), slot: 6 },
              { label: 'Error rate', value: '0.9%', data: daily(3, 24, 1, { noise: 0.3, weekend: 0 }), slot: 7 },
            ].map((k) => (
              <Card key={k.label}>
                <Card.Content className="flex flex-row items-end justify-between gap-2">
                  <span className="flex flex-col">
                    <span className="text-xs text-muted">{k.label}</span>
                    <span className="text-xl font-semibold tabular-nums">{k.value}</span>
                  </span>
                  <Sparkline data={k.data} color={k.slot} type="area" width={96} height={36} aria-label={`${k.label} trend`} />
                </Card.Content>
              </Card>
            ))}
          </div>
        </MockupBrowser>
      </section>

      <section aria-label="Trusted by" className="mx-auto max-w-6xl px-4 py-12">
        <p className="mb-4 text-center text-sm text-muted">Teams that sleep better</p>
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-lg font-semibold text-muted">
          {['Globex', 'Initech', 'Umbrella', 'Hooli', 'Soylent', 'Vandelay'].map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="features" className="mx-auto max-w-6xl px-4 py-12">
        <h2 id="features" className="mb-2 text-center text-3xl font-semibold tracking-tight">
          Everything on call needs
        </h2>
        <p className="mb-10 text-center text-muted">One data model, so a log line links to its trace, its alert and its incident.</p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <li key={f.title}>
              <Card className="h-full">
                <Card.Header className="gap-3">
                  <Shape color={i}>{f.icon}</Shape>
                  <Card.Title>{f.title}</Card.Title>
                  <Card.Description>{f.text}</Card.Description>
                </Card.Header>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="quotes" className="mx-auto max-w-6xl px-4 py-12">
        <h2 id="quotes" className="mb-8 text-center text-3xl font-semibold tracking-tight">
          What on-call teams say
        </h2>
        <Carousel aria-label="Testimonials" slidesPerView={2} autoplay={7000}>
          {QUOTES.map((q) => (
            <Card key={q.name} className="h-full">
              <Card.Content className="flex h-full flex-col justify-between gap-4">
                <blockquote className="text-lg">“{q.text}”</blockquote>
                <span className="flex items-center gap-3">
                  <Avatar size="sm" aria-hidden>
                    <Avatar.Fallback>{q.name.split(' ').map((w) => w[0]).join('')}</Avatar.Fallback>
                  </Avatar>
                  <span className="flex flex-col text-sm">
                    <span className="font-medium">{q.name}</span>
                    <span className="text-muted">{q.role}</span>
                  </span>
                </span>
              </Card.Content>
            </Card>
          ))}
        </Carousel>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-col items-center gap-4 rounded-3xl bg-accent px-6 py-12 text-center text-accent-foreground">
          <h2 className="text-3xl font-semibold tracking-tight">Your next incident, handled calmly.</h2>
          <p className="max-w-xl opacity-90">Set up in ten minutes: connect a data source, invite your team, pick who gets paged.</p>
          <Button size="lg" variant="secondary" onPress={() => navigate('/onboarding')}>
            Start free
          </Button>
        </div>
      </section>
    </SiteLayout>
  )
}

const COMPARE: [string, (string | boolean)[]][] = [
  ['Dashboards', ['3', 'Unlimited', 'Unlimited']],
  ['Log retention', ['7 days', '30 days', '400 days']],
  ['Traces', [true, true, true]],
  ['Alerting and on-call', [false, true, true]],
  ['Incidents and status page', [false, true, true]],
  ['SSO (SAML / OIDC)', [false, true, true]],
  ['Audit log', [false, false, true]],
  ['Support', ['Community', 'Email, 1 business day', 'Priority, 1 hour']],
]

/** Pricing: monthly / yearly switch, three plans with a ribbon on the popular one, a comparison table and FAQ. */
export function Pricing() {
  const navigate = useNavigate()
  const [yearly, setYearly] = useState(true)
  return (
    <SiteLayout>
      <section className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 pt-16 pb-8 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">Simple, per-seat pricing</h1>
        <p className="max-w-xl text-lg text-muted">Start free. Upgrade when your team needs alerting, incidents and longer retention.</p>
        <Switch isSelected={yearly} onChange={setYearly}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            Bill yearly
            <Chip size="sm" variant="soft" color="success">
              save 20%
            </Chip>
          </Switch.Content>
        </Switch>
      </section>
      <section aria-label="Plans" className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-3">
        {plans.map((p) => {
          const price = yearly ? Math.round(p.monthly * 0.8) : p.monthly
          return (
            <Ribbon key={p.id} text={p.popular ? 'Most popular' : undefined} className="flex">
              <Card className={`flex-1 ${p.popular ? 'ring-2 ring-accent' : ''}`}>
                <Card.Header>
                  <Card.Title>{p.name}</Card.Title>
                  <Card.Description>{p.desc}</Card.Description>
                </Card.Header>
                <Card.Content className="flex flex-col gap-4">
                  <p>
                    <span className="text-4xl font-semibold tabular-nums">${price}</span>
                    <span className="text-sm text-muted"> / seat / month{yearly && p.monthly ? ', billed yearly' : ''}</span>
                  </p>
                  <ul className="flex flex-col gap-2 text-sm">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="size-4 text-success" aria-hidden />
                        {f}
                      </li>
                    ))}
                  </ul>
                </Card.Content>
                <Card.Footer>
                  <Button fullWidth variant={p.popular ? 'primary' : 'secondary'} onPress={() => navigate(p.monthly ? `/checkout?plan=${p.id}&yearly=${yearly}` : '/onboarding')}>
                    {p.monthly ? `Choose ${p.name}` : 'Start free'}
                  </Button>
                </Card.Footer>
              </Card>
            </Ribbon>
          )
        })}
      </section>
      <section aria-labelledby="compare" className="mx-auto max-w-6xl px-4 py-16">
        <h2 id="compare" className="mb-6 text-2xl font-semibold">
          Compare plans
        </h2>
        <Table variant="secondary">
          <Table.ScrollContainer>
            <Table.Content aria-label="Plan comparison" className="min-w-[640px]">
              <Table.Header>
                <Table.Column isRowHeader>Feature</Table.Column>
                {plans.map((p) => (
                  <Table.Column key={p.id} className="text-center">
                    {p.name}
                  </Table.Column>
                ))}
              </Table.Header>
              <Table.Body>
                {COMPARE.map(([f, vals]) => (
                  <Table.Row key={f} id={f}>
                    <Table.Cell className="text-sm">{f}</Table.Cell>
                    {vals.map((v, i) => (
                      <Table.Cell key={i} className="text-center text-sm">
                        {v === true ? (
                          <>
                            <CircleCheck className="inline size-4 text-success" aria-hidden />
                            <span className="sr-only">Included</span>
                          </>
                        ) : v === false ? (
                          <span className="text-muted">
                            —<span className="sr-only">Not included</span>
                          </span>
                        ) : (
                          v
                        )}
                      </Table.Cell>
                    ))}
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>
      </section>
    </SiteLayout>
  )
}

const FAQS: { id: string; title: string; items: [string, string][] }[] = [
  {
    id: 'faq-billing',
    title: 'Billing',
    items: [
      ['How does per-seat pricing work?', 'You pay for people who can sign in. Viewers on the public status page are free.'],
      ['Can I switch between monthly and yearly?', 'Yes, any time. We credit the unused part of the current period.'],
      ['Do you offer discounts for non-profits?', 'Yes: 50% off Team and Business. Write to us from your organisation’s address.'],
    ],
  },
  {
    id: 'faq-data',
    title: 'Data and retention',
    items: [
      ['How long do you keep logs?', '7 days on Starter, 30 days on Team, 400 days on Business. Older data is rolled up into metrics.'],
      ['Where is my data stored?', 'In the region you pick at sign-up: Singapore, Frankfurt or Virginia.'],
      ['Can I export everything?', 'Yes. Logs, traces and incidents export as JSON or CSV from any page.'],
    ],
  },
  {
    id: 'faq-security',
    title: 'Security',
    items: [
      ['Do you support SSO?', 'SAML and OIDC on Team and Business, with SCIM user provisioning on Business.'],
      ['Is there an audit log?', 'On Business: every sign-in, permission change and export, kept for a year.'],
    ],
  },
  {
    id: 'faq-product',
    title: 'Product',
    items: [
      ['Can I self-host Acme?', 'Not yet. A single-tenant option is planned for 2027.'],
      ['Which theme does the console use?', 'HeroUI v3’s default theme in light and dark, with a colour-vision-safe chart palette.'],
    ],
  },
]

/** FAQ: search across questions, sections with an "On this page" rail, accordions. */
export function Faq() {
  const [q, setQ] = useState('')
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase()
    return FAQS.map((s) => ({ ...s, items: t ? s.items.filter(([a, b]) => `${a} ${b}`.toLowerCase().includes(t)) : s.items })).filter((s) => s.items.length)
  }, [q])
  const count = shown.reduce((a, s) => a + s.items.length, 0)
  return (
    <SiteLayout>
      <section className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 pt-16 pb-8 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">Questions and answers</h1>
        <SearchField aria-label="Search questions" value={q} onChange={setQ} className="w-full max-w-md">
          <SearchField.Group>
            <SearchField.SearchIcon>
              <Magnifier />
            </SearchField.SearchIcon>
            <SearchField.Input placeholder="Search, e.g. retention" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
        <p className="text-sm text-muted" aria-live="polite">
          {q ? `${count} matching question${count === 1 ? '' : 's'}` : `${count} questions in ${FAQS.length} topics`}
        </p>
      </section>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 lg:grid-cols-[1fr_14rem]">
        <div className="flex flex-col gap-10">
          {shown.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-24 outline-none">
              <h2 id={`${s.id}-h`} className="mb-3 text-xl font-semibold">
                {s.title}
              </h2>
              <Accordion variant="surface">
                {s.items.map(([question, answer]) => (
                  <Accordion.Item key={question} id={question}>
                    <Accordion.Heading>
                      <Accordion.Trigger>
                        {question}
                        <Accordion.Indicator />
                      </Accordion.Trigger>
                    </Accordion.Heading>
                    <Accordion.Panel>
                      <Accordion.Body className="text-muted">{answer}</Accordion.Body>
                    </Accordion.Panel>
                  </Accordion.Item>
                ))}
              </Accordion>
            </section>
          ))}
          {!shown.length && <p className="text-center text-muted">No questions match “{q}”.</p>}
        </div>
        <ScrollSpy items={shown.map((s) => ({ id: s.id, label: s.title }))} offset={80} className="top-24 hidden self-start lg:sticky lg:block" />
      </div>
    </SiteLayout>
  )
}

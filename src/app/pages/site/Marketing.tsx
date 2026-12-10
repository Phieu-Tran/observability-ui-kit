import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card } from '@heroui/react'
import { Bell, ChartLine, Layers, ListCheck, Pulse, Timeline as TimelineIcon } from '@gravity-ui/icons'
import { MockupBrowser } from '../../../composites/mockup-affix/component'
import { Sparkline } from '../../../composites/sparkline/component'
import { plans } from '../../data/workspace'
import { daily } from '../../data/seed'
import { PricingTable } from '../../../blocks/pricing-table/component'
import { Faq as FaqBlock } from '../../../blocks/faq/component'
import { CallToAction, FeatureGrid, Hero, LogoCloud, Testimonials } from '../../../blocks/marketing-sections/component'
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
  { name: 'Linh Pham', role: 'SRE lead, Globex', quote: 'We cut time to acknowledge from 14 minutes to 3. The incident timeline does the postmortem for us.' },
  { name: 'Huy Le', role: 'CTO, Initech', quote: 'Our product managers read the dashboards now. That never happened with our old tools.' },
  { name: 'Chi Tran', role: 'Platform engineer, Umbrella', quote: 'The query bar is the first log search our whole team learned in a day.' },
  { name: 'An Nguyen', role: 'Founder, Hooli', quote: 'Status page, alerts and traces in one place, and the bill is predictable.' },
]

/** Marketing home: hero with a live product preview, feature grid, proof, testimonials and a call to action. */
export function Landing() {
  const navigate = useNavigate()
  return (
    <SiteLayout>
      <Hero
        eyebrow="New in 2.14: incidents and latency heatmaps"
        title="Know what broke, why, and who is on it."
        subtitle="Metrics, logs, traces, alerts and incidents in one calm console your whole team can read."
        actions={
          <>
            <Button size="lg" onPress={() => navigate('/onboarding')}>
              Start free
            </Button>
            <Button size="lg" variant="secondary" onPress={() => navigate('/')}>
              Open the live demo
            </Button>
          </>
        }
        note="Free for 3 dashboards. No credit card."
        media={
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
        }
      />
      <LogoCloud title="Teams that sleep better" logos={['Globex', 'Initech', 'Umbrella', 'Hooli', 'Soylent', 'Vandelay']} />
      <FeatureGrid title="Everything on call needs" subtitle="One data model, so a log line links to its trace, its alert and its incident." features={FEATURES} />
      <Testimonials title="What on-call teams say" items={QUOTES} autoplay={7000} />
      <CallToAction
        title="Your next incident, handled calmly."
        text="Set up in ten minutes: connect a data source, invite your team, pick who gets paged."
        actions={
          <Button size="lg" variant="secondary" onPress={() => navigate('/onboarding')}>
            Start free
          </Button>
        }
      />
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
      <section className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 pt-16 pb-6 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">Simple, per-seat pricing</h1>
        <p className="max-w-xl text-lg text-muted">Start free. Upgrade when your team needs alerting, incidents and longer retention.</p>
      </section>
      <div className="mx-auto max-w-6xl px-4 pb-16">
        <PricingTable
          plans={plans}
          billing={yearly ? 'yearly' : 'monthly'}
          onBillingChange={(b) => setYearly(b === 'yearly')}
          onChoose={(id) => navigate(plans.find((p) => p.id === id)?.monthly ? `/checkout?plan=${id}&yearly=${yearly}` : '/onboarding')}
          compare={COMPARE.map(([feature, values]) => ({ feature, values }))}
        />
      </div>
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

/** FAQ: the Faq block with search and an "On this page" rail. */
export function Faq() {
  return (
    <SiteLayout>
      <section className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 pt-16 pb-4 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">Questions and answers</h1>
      </section>
      <div className="mx-auto max-w-6xl px-4 pb-16">
        <FaqBlock searchable rail sections={FAQS.map((sec) => ({ id: sec.id, title: sec.title, items: sec.items.map(([question, answer]) => ({ question, answer })) }))} />
      </div>
    </SiteLayout>
  )
}

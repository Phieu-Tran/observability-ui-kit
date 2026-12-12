import { Button, Card, toast } from '@heroui/react'
import { Bell, ChartLine, ListCheck } from '@gravity-ui/icons'
import { MockupBrowser } from '../../composites/mockup-affix/component'
import type { BlockDoc } from '../types'
import { CallToAction, ContactSection, FeatureGrid, Hero, LogoCloud, NewsletterSignup, StatsSection, TeamSection, Testimonials } from './component'

export const doc: BlockDoc = {
  slug: 'marketing-sections',
  name: 'Hero / Features / Stats / Team / Newsletter / Contact / CTA',
  group: 'Marketing',
  description: 'The sections of a landing or company page, to stack in order: Hero (eyebrow, headline, actions, product shot), LogoCloud (trusted by), FeatureGrid (icon, title, sentence), StatsSection (big numbers that count up), Testimonials (quotes in a carousel), TeamSection (people), NewsletterSignup (email with thank-you state), ContactSection (ways to reach you and a form) and CallToAction (closing band on the accent color).',
  covers: ['Tailwind Plus hero, logo cloud, feature, testimonial and CTA sections', 'HeroUI Pro marketing blocks'],
  builtFrom: ['Card', 'Chip', 'Avatar', 'Shape', 'Carousel'],
  props: [
    { component: 'Hero', rows: [{ name: 'eyebrow / title / subtitle / actions / note / media', type: 'ReactNode', description: 'Title is the page `h1`; keep the subtitle to one sentence and the actions to two.' }] },
    { component: 'LogoCloud', rows: [{ name: 'title / logos', type: 'ReactNode / ReactNode[]', default: 'title: "Trusted by"', description: 'Names or logo images (with alt text).' }] },
    { component: 'FeatureGrid', rows: [{ name: 'title / subtitle / features / columns', type: 'ReactNode / { icon; title; text }[] / 2 | 3', default: 'columns: 3', description: 'Icon tiles take palette slots in order.' }] },
    { component: 'Testimonials', rows: [{ name: 'title / items / perView / autoplay', type: 'ReactNode / { name; role; quote; initials? }[] / 1 | 2 | 3 / number', default: 'perView: 2', description: 'Autoplay pauses on hover and focus.' }] },
    { component: 'CallToAction', rows: [{ name: 'title / text / actions', type: 'ReactNode', description: 'One action, on the accent background.' }] },
    { component: 'StatsSection', rows: [{ name: 'title / subtitle / stats / countUp', type: 'ReactNode / { label; value; prefix?; suffix?; format?; caption? }[] / boolean', default: 'countUp: true', description: 'Numbers count up when they come into view (not with reduced motion).' }] },
    { component: 'TeamSection', rows: [{ name: 'title / subtitle / members', type: 'ReactNode / { name; role; photo?; bio?; links? }[]', description: 'Initials when there is no photo.' }] },
    { component: 'NewsletterSignup', rows: [{ name: 'title / text / onSubscribe / note / variant', type: 'ReactNode / (email) => Promise / ReactNode / "card" | "inline"', default: 'variant: "card"', description: 'Throw from onSubscribe to show an error; a thank-you replaces the form.' }] },
    { component: 'ContactSection', rows: [{ name: 'title / subtitle / email / phone / address / topics / onSubmit', type: '… / (data) => Promise', description: 'The form sends { name, email, company?, topic?, message }.' }] },
  ],
  a11y: ['Each section is named by its heading; the Hero holds the page `h1`, the others `h2`.', 'The testimonial carousel has controls, pauses on focus, and announces the slide.'],
  demos: [
    {
      title: 'Hero with a product shot',
      Demo: () => (
        <Hero
          className="pt-6"
          eyebrow="New in 2.14: incidents and latency heatmaps"
          title="Know what broke, why, and who is on it."
          subtitle="Metrics, logs, traces, alerts and incidents in one calm console."
          actions={
            <>
              <Button size="lg">Start free</Button>
              <Button size="lg" variant="secondary">
                Open the live demo
              </Button>
            </>
          }
          note="Free for 3 dashboards. No credit card."
          media={
            <MockupBrowser url="app.acme.io">
              <div className="grid gap-3 bg-background p-4 sm:grid-cols-3">
                {['Requests / s', 'p95 latency', 'Error rate'].map((l) => (
                  <Card key={l}>
                    <Card.Content className="text-sm text-muted">{l}</Card.Content>
                  </Card>
                ))}
              </div>
            </MockupBrowser>
          }
        />
      ),
    },
    {
      title: 'Logos, features, quotes and a call to action',
      Demo: () => (
        <div className="w-full">
          <LogoCloud title="Teams that sleep better" logos={['Globex', 'Initech', 'Umbrella', 'Hooli']} />
          <FeatureGrid
            title="Everything on call needs"
            subtitle="One data model, so a log line links to its trace, its alert and its incident."
            features={[
              { icon: <ChartLine />, title: 'Metrics that read like a story', text: 'Smooth charts, thresholds and drag-to-zoom.' },
              { icon: <ListCheck />, title: 'Logs you can search', text: 'Query with service:billing level:error.' },
              { icon: <Bell />, title: 'Alerts with a calm pager', text: 'Escalation order, quiet hours and silences.' },
            ]}
          />
          <Testimonials
            title="What on-call teams say"
            items={[
              { name: 'Linh Pham', role: 'SRE lead, Globex', quote: 'We cut time to acknowledge from 14 minutes to 3.' },
              { name: 'Huy Le', role: 'CTO, Initech', quote: 'Our product managers read the dashboards now.' },
              { name: 'Chi Tran', role: 'Platform engineer, Umbrella', quote: 'The first log search our whole team learned in a day.' },
            ]}
          />
          <CallToAction title="Your next incident, handled calmly." text="Set up in ten minutes." actions={<Button size="lg" variant="secondary">Start free</Button>} />
        </div>
      ),
    },
    {
      title: 'Stats and team',
      Demo: () => (
        <div className="w-full">
          <StatsSection
            title="Acme in numbers"
            stats={[
              { label: 'Teams', value: 2400, format: { notation: 'compact' }, suffix: '+' },
              { label: 'Events a day', value: 18_000_000_000, format: { notation: 'compact' } },
              { label: 'Uptime last year', value: 99.99, suffix: '%' },
              { label: 'Countries', value: 64 },
            ]}
          />
          <TeamSection
            title="The people behind Acme"
            subtitle="Twelve engineers and designers in Ho Chi Minh City, Hanoi and Berlin."
            members={[
              { name: 'Mai Tran', role: 'CEO', bio: 'Ran on-call for eight years.', links: [{ label: 'LinkedIn', href: 'https://www.linkedin.com' }] },
              { name: 'Duc Nguyen', role: 'CTO', bio: 'Builds the query engine.' },
              { name: 'Linh Pham', role: 'Design', bio: 'Makes charts calm.' },
              { name: 'Lena Weber', role: 'Customer success', bio: 'Answers in your timezone.' },
            ]}
          />
        </div>
      ),
    },
    {
      title: 'Newsletter and contact',
      Demo: () => (
        <div className="w-full">
          <NewsletterSignup
            title="Get the monthly reliability letter"
            text="Incident write-ups, new features and one good chart."
            note="One email a month. Unsubscribe any time."
            onSubscribe={async (email) => {
              await new Promise((r) => setTimeout(r, 500))
              if (email.endsWith('@example.com')) throw new Error('That address cannot receive mail.')
            }}
          />
          <ContactSection
            title="Talk to us"
            subtitle="Questions about plans, security or a migration? A real person answers."
            email="hello@acme.dev"
            phone="+84 28 3812 0000"
            address={
              <>
                12 Ton Duc Thang, District 1
                <br />
                Ho Chi Minh City, Vietnam
              </>
            }
            topics={[
              { id: 'sales', label: 'Sales' },
              { id: 'support', label: 'Support' },
              { id: 'press', label: 'Press' },
            ]}
            onSubmit={async () => {
              await new Promise((r) => setTimeout(r, 500))
              toast.success('Sent')
            }}
          />
        </div>
      ),
    },
  ],
}

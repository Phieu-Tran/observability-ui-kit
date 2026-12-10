import { Button, Card } from '@heroui/react'
import { Bell, ChartLine, ListCheck } from '@gravity-ui/icons'
import { MockupBrowser } from '../../composites/mockup-affix/component'
import type { BlockDoc } from '../types'
import { CallToAction, FeatureGrid, Hero, LogoCloud, Testimonials } from './component'

export const doc: BlockDoc = {
  slug: 'marketing-sections',
  name: 'Hero / FeatureGrid / Testimonials / CTA',
  group: 'Marketing',
  description: 'The sections of a landing page, to stack in order: Hero (eyebrow, headline, actions, product shot), LogoCloud (trusted by), FeatureGrid (icon, title, sentence), Testimonials (quotes in a carousel) and CallToAction (closing band on the accent color).',
  covers: ['Tailwind Plus hero, logo cloud, feature, testimonial and CTA sections', 'HeroUI Pro marketing blocks'],
  builtFrom: ['Card', 'Chip', 'Avatar', 'Shape', 'Carousel'],
  props: [
    { component: 'Hero', rows: [{ name: 'eyebrow / title / subtitle / actions / note / media', type: 'ReactNode', description: 'Title is the page `h1`; keep the subtitle to one sentence and the actions to two.' }] },
    { component: 'LogoCloud', rows: [{ name: 'title / logos', type: 'ReactNode / ReactNode[]', default: 'title: "Trusted by"', description: 'Names or logo images (with alt text).' }] },
    { component: 'FeatureGrid', rows: [{ name: 'title / subtitle / features / columns', type: 'ReactNode / { icon; title; text }[] / 2 | 3', default: 'columns: 3', description: 'Icon tiles take palette slots in order.' }] },
    { component: 'Testimonials', rows: [{ name: 'title / items / perView / autoplay', type: 'ReactNode / { name; role; quote; initials? }[] / 1 | 2 | 3 / number', default: 'perView: 2', description: 'Autoplay pauses on hover and focus.' }] },
    { component: 'CallToAction', rows: [{ name: 'title / text / actions', type: 'ReactNode', description: 'One action, on the accent background.' }] },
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
  ],
}

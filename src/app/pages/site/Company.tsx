import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Chip, Link, toast } from '@heroui/react'
import { ArrowDownToLine, Eye, Heart, Magnifier, Shield } from '@gravity-ui/icons'
import { EmptyBlock } from '../../../blocks/empty-block/component'
import { FilterBar } from '../../../blocks/filter-bar/component'
import { CallToAction, ContactSection, FeatureGrid, Hero } from '../../../blocks/marketing-sections/component'
import { UserGrid } from '../../../blocks/user-grid/component'
import { BackTop, FloatButton, FloatButtonGroup } from '../../../composites/float-button/component'
import { Rating } from '../../../composites/rating/component'
import { ScrollSpy } from '../../../composites/scroll-spy/component'
import { Grid, Stack } from '../../../composites/stack-grid/component'
import { Statistic } from '../../../composites/statistic/component'
import { users } from '../../data/people'
import { SiteLayout } from '../../layout/SiteLayout'

const VALUES = [
  { icon: <Eye />, title: 'Say what you see', text: 'Status is a word, not a colour. Numbers carry units. Nobody has to guess.' },
  { icon: <Heart />, title: 'Be kind to on-call', text: 'Every alert we send could wake someone up. We treat that as a cost.' },
  { icon: <Shield />, title: 'Your data stays yours', text: 'Region of your choice, export everything, delete on request within 30 days.' },
]

/** About: the company story, numbers, values, team and a call to action. */
export function About() {
  const navigate = useNavigate()
  const team = users.slice(0, 8).map((u) => ({ id: u.id, name: u.name, initials: u.initials, title: `${u.title}, ${u.team}`, tags: [u.location], href: `/users/${u.id}` }))
  return (
    <SiteLayout>
      <Hero
        eyebrow="About Acme"
        title="We build the console we wanted at 3 a.m."
        subtitle="Acme started in 2021 when four engineers got tired of switching between six tools during every incident. Today 2,400 teams use it to see what broke and fix it calmly."
        actions={
          <>
            <Button size="lg" onPress={() => navigate('/careers')}>
              See open roles
            </Button>
            <Button size="lg" variant="secondary" onPress={() => navigate('/landing')}>
              Product tour
            </Button>
          </>
        }
      />
      <section aria-labelledby="numbers" className="mx-auto max-w-6xl px-4 py-12">
        <h2 id="numbers" className="sr-only">
          Acme in numbers
        </h2>
        <Grid cols={{ base: 2, lg: 4 }} gap="lg">
          <Statistic label="Teams on Acme" value={2400} format={{ notation: 'compact' }} />
          <Statistic label="Events a day" value={18_000_000_000} format={{ notation: 'compact' }} />
          <Statistic label="Uptime, last 12 months" value={99.98} suffix="%" precision={2} />
          <Statistic label="People, 9 countries" value={64} />
        </Grid>
        <Card className="mt-8">
          <Card.Content>
            <Stack direction="row" gap="md" align="center" justify="between" wrap>
              <Stack gap="xs">
                <span className="font-medium">Rated by on-call teams</span>
                <span className="text-sm text-muted">312 reviews on independent review sites</span>
              </Stack>
              <Rating value={4.8} readOnly showValue label="Average rating" />
            </Stack>
          </Card.Content>
        </Card>
      </section>
      <FeatureGrid title="What we care about" subtitle="Three rules we use to decide what to build, and what not to." features={VALUES} columns={3} />
      <section aria-labelledby="team" className="mx-auto max-w-6xl px-4 py-16">
        <Stack gap="lg">
          <Stack gap="xs">
            <h2 id="team" className="text-3xl font-semibold tracking-tight">
              The people behind Acme
            </h2>
            <p className="text-muted">Engineers, designers and support people, most of whom have carried a pager.</p>
          </Stack>
          <div className="hidden sm:block">
            <UserGrid users={team} columns={4} aria-label="Team" />
          </div>
          {/* Compact rows on phones: eight tall cards would be a long scroll. */}
          <div className="sm:hidden">
            <UserGrid users={team} compact aria-label="Team" />
          </div>
        </Stack>
      </section>
      <ContactSection
        title="Talk to us"
        subtitle="Questions about plans, security reviews or a migration? A real person answers within one working day."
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
          { id: 'security', label: 'Security review' },
          { id: 'press', label: 'Press' },
        ]}
        onSubmit={async () => {
          await new Promise((r) => setTimeout(r, 500))
        }}
      />
      <CallToAction
        title="Come build it with us."
        text="We hire across engineering, design and support, remote within four hours of UTC+7."
        actions={
          <Button size="lg" variant="secondary" onPress={() => navigate('/careers')}>
            Open roles
          </Button>
        }
      />
    </SiteLayout>
  )
}

interface Job {
  id: string
  title: string
  team: string
  location: string
  type: 'Full-time' | 'Contract'
  remote: boolean
  posted: string
}

const JOBS: Job[] = [
  { id: 'j1', title: 'Senior Site Reliability Engineer', team: 'Platform', location: 'Ho Chi Minh City', type: 'Full-time', remote: true, posted: '2 days ago' },
  { id: 'j2', title: 'Frontend Engineer, Charts', team: 'Product', location: 'Hanoi', type: 'Full-time', remote: true, posted: '5 days ago' },
  { id: 'j3', title: 'Product Designer', team: 'Design', location: 'Singapore', type: 'Full-time', remote: false, posted: '1 week ago' },
  { id: 'j4', title: 'Data Engineer, Ingestion', team: 'Data', location: 'Berlin', type: 'Full-time', remote: true, posted: '1 week ago' },
  { id: 'j5', title: 'Support Engineer (APAC hours)', team: 'Support', location: 'Da Nang', type: 'Full-time', remote: true, posted: '2 weeks ago' },
  { id: 'j6', title: 'Technical Writer', team: 'Product', location: 'Remote', type: 'Contract', remote: true, posted: '3 weeks ago' },
  { id: 'j7', title: 'Engineering Manager, Payments', team: 'Platform', location: 'Ho Chi Minh City', type: 'Full-time', remote: false, posted: '1 month ago' },
]

/** Job listing: search, team and type filters, remote switch, and a list of roles with an apply action. */
export function Careers() {
  const [q, setQ] = useState('')
  const [team, setTeam] = useState('')
  const [type, setType] = useState('')
  const [where, setWhere] = useState('all')
  const list = useMemo(
    () =>
      JOBS.filter(
        (j) =>
          (!q || `${j.title} ${j.team} ${j.location}`.toLowerCase().includes(q.toLowerCase())) &&
          (!team || j.team === team) &&
          (!type || j.type === type) &&
          (where === 'all' || (where === 'remote') === j.remote),
      ),
    [q, team, type, where],
  )
  const isFiltered = Boolean(q || team || type || where !== 'all')
  const clear = () => {
    setQ('')
    setTeam('')
    setType('')
    setWhere('all')
  }
  const teams = [...new Set(JOBS.map((j) => j.team))]
  return (
    <SiteLayout>
      <section className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 pt-16 pb-8 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">Work at Acme</h1>
        <p className="text-lg text-muted">{JOBS.length} open roles. Most can be done from anywhere within four hours of UTC+7.</p>
      </section>
      <div className="mx-auto max-w-4xl px-4 pb-16">
        <Stack gap="lg">
          <FilterBar
            search={{ value: q, onChange: setQ, placeholder: 'Search roles', 'aria-label': 'Search roles' }}
            segments={{
              'aria-label': 'Where',
              value: where,
              onChange: setWhere,
              options: [
                { id: 'all', label: 'All', count: JOBS.length },
                { id: 'remote', label: 'Remote', count: JOBS.filter((j) => j.remote).length },
                { id: 'office', label: 'In office', count: JOBS.filter((j) => !j.remote).length },
              ],
            }}
            filters={[
              { id: 'team', label: 'Team', anyLabel: 'Any team', value: team, onChange: setTeam, options: teams.map((t) => ({ id: t, label: t })) },
              { id: 'type', label: 'Type', anyLabel: 'Any type', value: type, onChange: setType, options: ['Full-time', 'Contract'].map((t) => ({ id: t, label: t })) },
            ]}
            isFiltered={isFiltered}
            onClear={clear}
          />
          {list.length ? (
            <ul className="flex flex-col gap-3" aria-label="Open roles">
              {list.map((j) => (
                <li key={j.id}>
                  <Card>
                    <Card.Content>
                      {/* Apply sits under the role on phones, at the end of the row from sm up. */}
                      <Stack gap="md" className="sm:flex-row sm:items-center sm:justify-between">
                        <Stack gap="xs" className="min-w-0">
                          <h2 className="font-medium">{j.title}</h2>
                          <span className="text-sm text-muted">
                            {j.team} · {j.location} · posted {j.posted}
                          </span>
                          <Stack direction="row" gap="xs" wrap>
                            <Chip size="sm" variant="soft">
                              {j.type}
                            </Chip>
                            {j.remote && (
                              <Chip size="sm" variant="soft" color="success">
                                Remote
                              </Chip>
                            )}
                          </Stack>
                        </Stack>
                        <Button variant="secondary" className="self-start sm:self-center" aria-label={`Apply for ${j.title}`} onPress={() => toast.success(`Application started: ${j.title}`)}>
                          Apply
                        </Button>
                      </Stack>
                    </Card.Content>
                  </Card>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyBlock
              icon={<Magnifier />}
              title="No roles match"
              description="Try another team, or clear the filters. New roles open every month."
              actions={
                <Button variant="secondary" onPress={clear}>
                  Clear filters
                </Button>
              }
            />
          )}
          <p className="text-center text-sm text-muted">
            Nothing fits? Write to <Link href="mailto:jobs@acme.io">jobs@acme.io</Link> and tell us what you would build.
          </p>
        </Stack>
      </div>
    </SiteLayout>
  )
}

const TERMS: { id: string; title: string; body: string[] }[] = [
  { id: 'terms-agreement', title: '1. Agreement', body: ['These terms are an agreement between Acme Inc. ("Acme", "we") and the organisation that signs up ("you"). By creating a workspace you accept them on behalf of that organisation.', 'If you do not have the authority to accept them for your organisation, do not create the workspace.'] },
  { id: 'terms-service', title: '2. The service', body: ['Acme Console collects metrics, logs and traces you send to it, evaluates alert rules and keeps an incident record. We may change features; we tell you 30 days ahead before removing one you pay for.'] },
  { id: 'terms-accounts', title: '3. Accounts and seats', body: ['A seat is one named person who can sign in. Seats cannot be shared. Viewers of your public status page do not need a seat.', 'You are responsible for what happens under your workspace, including keeping sign-in methods safe.'] },
  { id: 'terms-data', title: '4. Your data', body: ['You own the data you send. We process it only to run the service, as described in the data processing addendum.', 'You can export everything at any time. After you close the workspace we delete your data within 30 days, except backups, which expire within 90 days.'] },
  { id: 'terms-use', title: '5. Acceptable use', body: ['Do not use Acme to store data you have no right to process, to attack other systems, or to overload the service on purpose. We may suspend a workspace that does, after telling you why when we can.'] },
  { id: 'terms-fees', title: '6. Fees and billing', body: ['Paid plans are billed per seat, monthly or yearly, in advance. Fees exclude taxes. If a payment fails we retry for 14 days before limiting the workspace to read-only.'] },
  { id: 'terms-availability', title: '7. Availability', body: ['We aim for 99.95% monthly availability on paid plans. If we miss it, you get service credits as set out in the service level agreement.'] },
  { id: 'terms-liability', title: '8. Liability', body: ['Neither party is liable for indirect losses. Each party’s total liability is limited to the fees paid in the 12 months before the claim.'] },
  { id: 'terms-changes', title: '9. Changes to these terms', body: ['We publish changes on this page and email workspace owners 30 days before they take effect. The version and date at the top tell you which text applies.'] },
]

/** Terms of service: long legal text with an "On this page" rail, back-to-top and download buttons, and a clarity rating. */
export function Terms() {
  const [rating, setRating] = useState(0)
  return (
    <SiteLayout>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[1fr_14rem]">
        <article className="flex min-w-0 flex-col gap-8">
          <header className="flex flex-col gap-2">
            <h1 className="text-4xl font-semibold tracking-tight">Terms of service</h1>
            <p className="text-muted">Version 3.1 · effective 1 November 2026</p>
          </header>
          {TERMS.map((t) => (
            <section key={t.id} id={t.id} tabIndex={-1} aria-labelledby={`${t.id}-h`} className="flex scroll-mt-24 flex-col gap-3 outline-none">
              <h2 id={`${t.id}-h`} className="text-xl font-semibold">
                {t.title}
              </h2>
              {t.body.map((p) => (
                <p key={p} className="leading-relaxed">
                  {p}
                </p>
              ))}
            </section>
          ))}
          <Card>
            <Card.Content>
              <Rating
                value={rating}
                label="How clear were these terms?"
                onChange={(v) => {
                  setRating(v)
                  toast.success('Thanks for the feedback')
                }}
              />
            </Card.Content>
          </Card>
        </article>
        <aside className="hidden lg:block">
          <ScrollSpy items={TERMS.map((t) => ({ id: t.id, label: t.title }))} className="sticky top-24" />
        </aside>
      </div>
      <FloatButtonGroup>
        <FloatButton icon={<ArrowDownToLine />} label="Download as PDF" variant="secondary" onPress={() => toast('The PDF is generated in the real product')} />
        <BackTop />
      </FloatButtonGroup>
    </SiteLayout>
  )
}

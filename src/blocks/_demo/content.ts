// Demo posts and help articles for the content blocks and the Blog / Help pages. Covers are generated artwork.
import { artwork } from '../../composites/_demo/art'
import type { BlogPost } from '../blog-list/component'

const AUTHORS = {
  mai: { name: 'Mai Tran', initials: 'MT', role: 'CEO, Acme' },
  duc: { name: 'Duc Nguyen', initials: 'DN', role: 'CTO, Acme' },
  linh: { name: 'Linh Pham', initials: 'LP', role: 'Design lead' },
}

export const POSTS: (BlogPost & { body: string; tags: string[] })[] = [
  {
    slug: 'calmer-on-call',
    title: 'Five changes that made our on-call calmer',
    excerpt: 'We cut pages by 70% in a quarter without missing a real incident. Here is what we changed, in the order we would do it again.',
    cover: artwork(0, 1600, 800),
    author: AUTHORS.mai,
    date: new Date(2026, 11, 8),
    readingMinutes: 7,
    category: 'Engineering',
    tags: ['on-call', 'alerts', 'sre'],
    body: `Most pages we got last year were not incidents. They were thresholds someone set once and never looked at again.

## 1. Page on symptoms, not causes

A full disk is a cause. Slow checkouts are a symptom. We moved every page to **user-facing symptoms** and turned the rest into tickets.

## 2. Give every alert an owner

An alert without an owner is noise with a timestamp. Each rule now names a team, and the team reviews its rules every month.

## 3. Quiet hours for everything that can wait

- Critical pages still ring at night
- Everything else waits until 08:00
- Weekends route to the secondary only when the primary does not answer

## 4. Silence during deploys

> Most of our false pages came from the five minutes after a deploy.

We now silence latency alerts of a service for ten minutes after it deploys, and page only if errors keep rising.

## 5. Write the runbook first

If nobody can say what to do when an alert fires, the alert should not exist yet.

\`\`\`yaml
alert: CheckoutLatencyHigh
expr: histogram_quantile(0.95, rate(http_duration_bucket{service="checkout"}[5m])) > 0.8
for: 10m
labels: { severity: page, team: payments }
annotations: { runbook: https://wiki.acme.dev/runbooks/checkout-latency }
\`\`\`

## What we would do differently

Start with step 5. Every other change was easier once each alert had a runbook.`,
  },
  {
    slug: 'designing-charts-people-read',
    title: 'Designing charts people actually read',
    excerpt: 'Fixed colour slots, one axis, a table behind every chart: the rules our dashboards follow.',
    cover: artwork(1, 1200, 700),
    author: AUTHORS.linh,
    date: new Date(2026, 10, 27),
    readingMinutes: 5,
    category: 'Design',
    tags: ['charts', 'design'],
    body: `## Colours belong to series, not to ranks

When a series keeps its colour, people learn it.

## Every chart has a table

A chart is a summary. The table is for checking.`,
  },
  {
    slug: 'query-engine-rewrite',
    title: 'Why we rewrote the query engine in Rust',
    excerpt: 'Queries over 30 days now return in under a second. The rewrite took nine months; most of it was testing.',
    cover: artwork(2, 1200, 700),
    author: AUTHORS.duc,
    date: new Date(2026, 10, 12),
    readingMinutes: 11,
    category: 'Engineering',
    tags: ['performance', 'rust'],
    body: '## The old engine\n\nIt was fast until it was not.\n\n## The new one\n\nColumnar, vectorised, and tested against a year of real queries.',
  },
  {
    slug: 'incidents-in-two-clicks',
    title: 'Incidents in two clicks',
    excerpt: 'Turn an alert into an incident with its timeline, owners and status page update already filled in.',
    cover: artwork(3, 1200, 700),
    author: AUTHORS.mai,
    date: new Date(2026, 9, 30),
    readingMinutes: 4,
    category: 'Product',
    tags: ['incidents', 'release'],
    body: '## What is new\n\nOpen an incident from any alert.',
  },
  {
    slug: 'hanoi-office',
    title: 'We opened an office in Hanoi',
    excerpt: 'Twelve people, one very good coffee machine, and a support team in your timezone.',
    cover: artwork(4, 1200, 700),
    author: AUTHORS.mai,
    date: new Date(2026, 9, 2),
    readingMinutes: 3,
    category: 'Company',
    tags: ['company'],
    body: '## Hello, Hanoi\n\nWe are hiring.',
  },
]

export const HELP_CATEGORIES = [
  { id: 'start', title: 'Getting started', description: 'Create a workspace, invite your team and send your first data.', href: '/help/send-first-metrics', count: 12 },
  { id: 'alerts', title: 'Alerts and on-call', description: 'Rules, escalation, quiet hours and silences.', href: '/help/escalation-policies', count: 18 },
  { id: 'billing', title: 'Billing and plans', description: 'Invoices, seats, upgrades and refunds.', href: '/help/change-plan', count: 9 },
  { id: 'security', title: 'Security and access', description: 'Roles, SSO, two-step verification and audit log.', href: '/help/two-step', count: 14 },
  { id: 'api', title: 'API and integrations', description: 'Keys, webhooks, Slack, PagerDuty and Terraform.', href: '/help/api-keys', count: 21 },
  { id: 'data', title: 'Data and retention', description: 'What we store, for how long, and how to export it.', href: '/help/retention', count: 7 },
]

export const HELP_ARTICLES = [
  { slug: 'send-first-metrics', title: 'Send your first metrics', category: 'Getting started', excerpt: 'Install the agent or point Prometheus at Acme.' },
  { slug: 'invite-team', title: 'Invite your team', category: 'Getting started', excerpt: 'Invite by email or with a link, and choose their role.' },
  { slug: 'escalation-policies', title: 'Set up an escalation policy', category: 'Alerts and on-call', excerpt: 'Decide who is paged, in which order, and when.' },
  { slug: 'quiet-hours', title: 'Quiet hours', category: 'Alerts and on-call', excerpt: 'Hold non-critical notifications at night.' },
  { slug: 'change-plan', title: 'Change your plan', category: 'Billing and plans', excerpt: 'Upgrade, downgrade or switch to yearly billing.' },
  { slug: 'two-step', title: 'Turn on two-step verification', category: 'Security and access', excerpt: 'Use an authenticator app for every sign-in.' },
  { slug: 'api-keys', title: 'Create and rotate API keys', category: 'API and integrations', excerpt: 'Scopes, expiry and what to do when a key leaks.' },
  { slug: 'retention', title: 'How long we keep your data', category: 'Data and retention', excerpt: 'Retention per plan, and exporting before it ends.' },
].map((a) => ({ ...a, href: `/help/${a.slug}` }))

export const HELP_NAV = [
  { title: 'Getting started', items: HELP_ARTICLES.filter((a) => a.category === 'Getting started') },
  { title: 'Alerts and on-call', items: HELP_ARTICLES.filter((a) => a.category === 'Alerts and on-call') },
  { title: 'Account', items: HELP_ARTICLES.filter((a) => ['Billing and plans', 'Security and access', 'API and integrations', 'Data and retention'].includes(a.category)) },
].map((s) => ({ title: s.title, items: s.items.map((a) => ({ slug: a.slug, label: a.title, href: a.href })) }))

export const HELP_BODY = `Escalation policies decide who gets paged when an alert fires, and who is next when nobody answers.

## Before you start

You need the **Admin** role, and at least one on-call schedule.

## Create a policy

1. Open **Settings › Escalation**.
2. Press **New policy** and give it a name, like *Payments primary*.
3. Add steps. Each step pages a schedule or a person, and waits before the next one.

| Step | Who | Wait |
| --- | --- | ---: |
| 1 | Primary on-call | 0 min |
| 2 | Secondary on-call | 10 min |
| 3 | Team lead | 20 min |

## Attach it to alerts

Alert rules use the policy of the team that owns them. You can override it per rule.

> Tip: test a policy with **Send test page** before you rely on it.

## Related

- [Quiet hours](/help/quiet-hours)
- [Invite your team](/help/invite-team)`

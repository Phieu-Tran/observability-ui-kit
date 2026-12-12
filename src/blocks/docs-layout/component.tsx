'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { Breadcrumbs, Button, Card, Disclosure, Link, SearchField } from '@heroui/react'
import { ArrowLeft, ArrowRight, BookOpen, ThumbsDown, ThumbsUp } from '@gravity-ui/icons'
import { ScrollSpy } from '../../composites/scroll-spy/component'
import { Shape } from '../../composites/shape/component'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface DocsNavItem {
  slug: string
  label: string
  href: string
  badge?: ReactNode
}

export interface DocsNavSection {
  title: string
  items: DocsNavItem[]
}

export interface DocsLayoutProps extends DomProps {
  nav: DocsNavSection[]
  /** Slug of the page shown. */
  current: string
  title: string
  description?: ReactNode
  breadcrumbs?: { label: string; href?: string }[]
  /** The page body. */
  children: ReactNode
  /** "On this page", from `markdownHeadings()`. */
  toc?: { id: string; text: string; level: number }[]
  updated?: Date
  /** "Edit this page" link. */
  editHref?: string
  /** "Was this helpful?" buttons. */
  onFeedback?: (helpful: boolean) => void
  className?: string
}

/** Documentation and help articles: section navigation, breadcrumbs, the page with its table of contents, previous / next, last update and “Was this helpful?” (Docusaurus, Mintlify, Intercom articles). */
export function DocsLayout({ nav, current, title, description, breadcrumbs, children, toc = [], updated, editHref, onFeedback, className, ...rest }: DocsLayoutProps) {
  const { t, date } = useKitI18n()
  const [voted, setVoted] = useState<boolean | null>(null)
  const flat = nav.flatMap((s) => s.items)
  const at = flat.findIndex((i) => i.slug === current)
  const prev = at > 0 ? flat[at - 1] : undefined
  const next = at >= 0 && at < flat.length - 1 ? flat[at + 1] : undefined

  const navList = (
    <nav aria-label={t('docs.nav')} className="flex flex-col gap-5">
      {nav.map((s) => (
        <div key={s.title} className="flex flex-col gap-1">
          <p className="px-2 text-xs font-semibold tracking-wide text-muted uppercase">{s.title}</p>
          <ul className="flex flex-col">
            {s.items.map((i) => (
              <li key={i.slug}>
                <Link
                  href={i.href}
                  aria-current={i.slug === current ? 'page' : undefined}
                  className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm no-underline ${i.slug === current ? 'bg-accent-soft font-medium text-accent-soft-foreground' : 'text-foreground hover:bg-default'}`}
                >
                  {i.label}
                  {i.badge}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )

  return (
    <div {...rest} className={`mx-auto grid w-full max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[15rem_1fr] xl:grid-cols-[15rem_1fr_13rem] ${className ?? ''}`}>
      <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto">
        <div className="hidden lg:block">{navList}</div>
        <Disclosure className="rounded-2xl border border-separator lg:hidden">
          <Disclosure.Heading>
            <Button slot="trigger" variant="ghost" className="w-full justify-between">
              {t('docs.menu')}
              <Disclosure.Indicator />
            </Button>
          </Disclosure.Heading>
          <Disclosure.Content>
            <Disclosure.Body className="p-3">{navList}</Disclosure.Body>
          </Disclosure.Content>
        </Disclosure>
      </aside>
      <main className="flex min-w-0 flex-col gap-6">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumbs>
            {breadcrumbs.map((b, i) => (
              <Breadcrumbs.Item key={i} href={b.href}>
                {b.label}
              </Breadcrumbs.Item>
            ))}
          </Breadcrumbs>
        )}
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          {description && <p className="text-lg text-muted">{description}</p>}
        </header>
        <div className="min-w-0">{children}</div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-separator pt-6 text-sm text-muted">
          {onFeedback ? (
            voted === null ? (
              <div className="flex items-center gap-2" role="group" aria-label={t('docs.helpful')}>
                <span>{t('docs.helpful')}</span>
                <Button
                  size="sm"
                  variant="secondary"
                  onPress={() => {
                    setVoted(true)
                    onFeedback(true)
                  }}
                >
                  <ThumbsUp />
                  {t('docs.yes')}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onPress={() => {
                    setVoted(false)
                    onFeedback(false)
                  }}
                >
                  <ThumbsDown />
                  {t('docs.no')}
                </Button>
              </div>
            ) : (
              <p role="status">{t('docs.thanks')}</p>
            )
          ) : (
            <span />
          )}
          <span className="flex flex-wrap gap-3">
            {updated && <span>{t('docs.updated', { date: date(updated) })}</span>}
            {editHref && <Link href={editHref}>{t('docs.edit')}</Link>}
          </span>
        </div>
        {(prev || next) && (
          <nav aria-label={t('docs.pager')} className="grid gap-3 sm:grid-cols-2">
            {prev ? (
              <Link href={prev.href} className="flex w-full flex-col items-start gap-1 rounded-2xl border border-separator p-4 no-underline hover:border-accent">
                <span className="flex items-center gap-1 text-xs text-muted">
                  <ArrowLeft className="size-3 rtl:rotate-180" aria-hidden />
                  {t('docs.previous')}
                </span>
                <span className="font-medium text-foreground">{prev.label}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={next.href} className="flex w-full flex-col items-end gap-1 rounded-2xl border border-separator p-4 text-end no-underline hover:border-accent">
                <span className="flex items-center gap-1 text-xs text-muted">
                  {t('docs.next')}
                  <ArrowRight className="size-3 rtl:rotate-180" aria-hidden />
                </span>
                <span className="font-medium text-foreground">{next.label}</span>
              </Link>
            )}
          </nav>
        )}
      </main>
      {toc.length > 0 && (
        <aside className="hidden xl:block">
          <div className="sticky top-20">
            <ScrollSpy aria-label={t('blog.onThisPage')} items={toc.map((h) => ({ id: h.id, label: h.text, level: h.level > 2 ? 2 : 1 }))} />
          </div>
        </aside>
      )}
    </div>
  )
}

export interface HelpArticle {
  slug: string
  title: string
  excerpt?: string
  href: string
  category?: string
}

export interface HelpCategory {
  id: string
  title: string
  description: string
  icon?: ReactNode
  href: string
  count?: number
}

export interface HelpCenterProps extends DomProps {
  title: ReactNode
  subtitle?: ReactNode
  categories: HelpCategory[]
  /** Searched as people type (title, excerpt, category). */
  articles: HelpArticle[]
  /** Slugs shown under "Popular articles". */
  popular?: string[]
  /** Under everything: a contact card. */
  contact?: ReactNode
  className?: string
}

/** The front page of a help center: a big search over the articles, categories as cards, popular articles and a way to reach a person (Intercom, Zendesk, Notion help). */
export function HelpCenter({ title, subtitle, categories, articles, popular = [], contact, className, ...rest }: HelpCenterProps) {
  const { t, number } = useKitI18n()
  const [q, setQ] = useState('')
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return []
    return articles.filter((a) => [a.title, a.excerpt, a.category].some((v) => v?.toLowerCase().includes(s))).slice(0, 8)
  }, [q, articles])
  const top = popular.map((s) => articles.find((a) => a.slug === s)).filter(Boolean) as HelpArticle[]
  return (
    <div {...rest} className={`flex w-full flex-col gap-10 ${className ?? ''}`}>
      <section className="flex flex-col items-center gap-4 rounded-3xl bg-surface-secondary px-6 py-12 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="max-w-xl text-muted">{subtitle}</p>}
        <SearchField aria-label={t('help.search')} value={q} onChange={setQ} className="w-full max-w-xl">
          <SearchField.Group className="h-12">
            <SearchField.SearchIcon />
            <SearchField.Input placeholder={t('help.placeholder')} />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
        {q.trim() && (
          <div className="w-full max-w-xl text-start" aria-live="polite">
            {hits.length ? (
              <ul className="flex flex-col divide-y divide-separator rounded-2xl border border-separator bg-surface">
                {hits.map((a) => (
                  <li key={a.slug}>
                    <Link href={a.href} className="flex flex-col gap-0.5 px-4 py-3 no-underline hover:bg-default">
                      <span className="text-sm font-medium text-foreground">{a.title}</span>
                      {a.category && <span className="text-xs text-muted">{a.category}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-sm text-muted">{t('help.noMatch', { query: q.trim() })}</p>
            )}
          </div>
        )}
      </section>
      <section aria-labelledby="help-categories">
        <h2 id="help-categories" className="sr-only">
          {t('help.categories')}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <li key={c.id} className="flex">
              <Card className="relative w-full">
                <Card.Header className="gap-3">
                  <Shape color={i}>{c.icon ?? <BookOpen />}</Shape>
                  <Card.Title>
                    <Link href={c.href} className="text-foreground no-underline after:absolute after:inset-0 hover:underline">
                      {c.title}
                    </Link>
                  </Card.Title>
                  <Card.Description>{c.description}</Card.Description>
                  {c.count !== undefined && <span className="text-xs text-muted">{t('help.articles', { count: number(c.count) })}</span>}
                </Card.Header>
              </Card>
            </li>
          ))}
        </ul>
      </section>
      {top.length > 0 && (
        <section aria-labelledby="help-popular" className="flex flex-col gap-3">
          <h2 id="help-popular" className="text-xl font-semibold">
            {t('help.popular')}
          </h2>
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {top.map((a) => (
              <li key={a.slug} className="border-b border-separator">
                <Link href={a.href} className="flex items-center justify-between gap-3 py-3 text-sm text-foreground no-underline hover:text-accent">
                  {a.title}
                  <ArrowRight className="size-4 shrink-0 text-muted rtl:rotate-180" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {contact}
    </div>
  )
}

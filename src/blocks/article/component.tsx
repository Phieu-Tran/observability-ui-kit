'use client'

import type { ReactNode } from 'react'
import { Avatar, Chip } from '@heroui/react'
import { CopyButton } from '../../composites/copy-button/component'
import { ScrollSpy } from '../../composites/scroll-spy/component'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'
import { BlogCard, PostMeta, type BlogAuthor, type BlogPost } from '../blog-list/component'

export interface ArticleProps extends DomProps {
  title: string
  subtitle?: ReactNode
  author: BlogAuthor
  date: Date
  readingMinutes?: number
  category?: string
  cover?: string
  coverAlt?: string
  /** The body (a MarkdownView with headingIds, or your own rich text). */
  children: ReactNode
  /** "On this page" links; take them from `markdownHeadings()`. */
  toc?: { id: string; text: string; level: number }[]
  tags?: string[]
  /** Link people copy to share the post. */
  shareUrl?: string
  /** "More posts" under the article. */
  related?: BlogPost[]
  /** A line about the author at the end. */
  authorBio?: ReactNode
  /** Above the title: a back link or breadcrumbs. */
  back?: ReactNode
  className?: string
}

/** A long read: title, author and reading time, cover, the body with a sticky table of contents, tags, a copyable share link, the author and related posts (Medium, Vercel blog post layout). */
export function Article({ title, subtitle, author, date, readingMinutes, category, cover, coverAlt = '', children, toc = [], tags = [], shareUrl, related = [], authorBio, back, className, ...rest }: ArticleProps) {
  const { t } = useKitI18n()
  const post = { slug: '', title, excerpt: '', author, date, readingMinutes } as BlogPost
  return (
    <article {...rest} className={`mx-auto w-full max-w-6xl px-4 py-10 ${className ?? ''}`}>
      <header className="mx-auto flex max-w-3xl flex-col gap-4">
        {back}
        {category && (
          <Chip size="sm" variant="soft" color="accent" className="self-start">
            {category}
          </Chip>
        )}
        <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="text-lg text-muted">{subtitle}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PostMeta post={post} size="md" />
          {shareUrl && (
            <CopyButton value={shareUrl} variant="secondary">
              {t('blog.copyLink')}
            </CopyButton>
          )}
        </div>
      </header>
      {cover && <img src={cover} alt={coverAlt} className="mx-auto mt-8 aspect-[2/1] w-full max-w-5xl rounded-3xl object-cover" />}
      <div className={`mx-auto mt-10 grid gap-10 ${toc.length ? 'max-w-5xl lg:grid-cols-[1fr_14rem]' : 'max-w-3xl'}`}>
        <div className="min-w-0">{children}</div>
        {toc.length > 0 && (
          <aside className="order-first lg:order-none">
            <div className="lg:sticky lg:top-24">
              <ScrollSpy aria-label={t('blog.onThisPage')} items={toc.map((h) => ({ id: h.id, label: h.text, level: h.level > 2 ? 2 : 1 }))} />
            </div>
          </aside>
        )}
      </div>
      {(tags.length > 0 || authorBio) && (
        <footer className="mx-auto mt-10 flex max-w-3xl flex-col gap-6 border-t border-separator pt-6">
          {tags.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label={t('blog.tags')}>
              {tags.map((tag) => (
                <li key={tag}>
                  <Chip size="sm" variant="soft">
                    #{tag}
                  </Chip>
                </li>
              ))}
            </ul>
          )}
          {authorBio && (
            <div className="flex items-start gap-4 rounded-2xl bg-surface-secondary p-5">
              <Avatar className="size-12 shrink-0">
                {author.avatarUrl && <Avatar.Image src={author.avatarUrl} alt="" />}
                <Avatar.Fallback>{author.initials ?? author.name.slice(0, 2)}</Avatar.Fallback>
              </Avatar>
              <div className="flex flex-col gap-1">
                <span className="font-semibold">{author.name}</span>
                {author.role && <span className="text-xs text-muted">{author.role}</span>}
                <p className="text-sm text-muted">{authorBio}</p>
              </div>
            </div>
          )}
        </footer>
      )}
      {related.length > 0 && (
        <section aria-labelledby="related-posts" className="mx-auto mt-14 max-w-5xl">
          <h2 id="related-posts" className="mb-4 text-xl font-semibold">
            {t('blog.related')}
          </h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <li key={p.slug} className="flex">
                <BlogCard post={p} className="w-full" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}

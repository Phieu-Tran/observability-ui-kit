'use client'

import { useState } from 'react'
import { Avatar, Card, Chip, Link, Tabs } from '@heroui/react'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface BlogAuthor {
  name: string
  initials?: string
  avatarUrl?: string
  role?: string
}

export interface BlogPost {
  slug: string
  title: string
  excerpt: string
  cover?: string
  author: BlogAuthor
  date: Date
  readingMinutes?: number
  category?: string
  /** Link to the post; default `/blog/{slug}`. */
  href?: string
}

export function PostMeta({ post, size = 'sm' }: { post: BlogPost; size?: 'sm' | 'md' }) {
  const { t, date } = useKitI18n()
  return (
    <span className="flex items-center gap-2 text-xs text-muted">
      <Avatar size="sm" className={size === 'md' ? 'size-9' : 'size-6 text-[10px]'}>
        {post.author.avatarUrl && <Avatar.Image src={post.author.avatarUrl} alt="" />}
        <Avatar.Fallback>{post.author.initials ?? post.author.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</Avatar.Fallback>
      </Avatar>
      <span className="flex flex-wrap items-center gap-x-1.5">
        <span className="font-medium text-foreground">{post.author.name}</span>
        <span aria-hidden>·</span>
        <time dateTime={post.date.toISOString()}>{date(post.date)}</time>
        {post.readingMinutes !== undefined && (
          <>
            <span aria-hidden>·</span>
            <span>{t('blog.minutes', { count: post.readingMinutes })}</span>
          </>
        )}
      </span>
    </span>
  )
}

export interface BlogCardProps extends DomProps {
  post: BlogPost
  /** vertical: cover on top · horizontal: cover beside · featured: big, cover beside on wide screens. */
  layout?: 'vertical' | 'horizontal' | 'featured'
  /** Heading level of the title (2 on a list page, 3 inside a section). */
  headingLevel?: 2 | 3
  className?: string
}

/** One post in a list: cover, category, title linking to the post, excerpt, author, date and reading time (Tailwind Plus blog sections). */
export function BlogCard({ post, layout = 'vertical', headingLevel = 3, className, ...rest }: BlogCardProps) {
  const H = `h${headingLevel}` as 'h3'
  const side = layout !== 'vertical'
  return (
    <Card {...rest} className={`group/post relative overflow-hidden p-0 ${side ? 'md:flex-row' : ''} ${className ?? ''}`}>
      {post.cover && (
        <div className={`overflow-hidden bg-default ${layout === 'featured' ? 'aspect-[16/9] md:aspect-auto md:w-3/5' : side ? 'aspect-[16/9] md:aspect-auto md:w-56 md:shrink-0' : 'aspect-[16/9]'}`}>
          <img src={post.cover} alt="" loading="lazy" className="size-full object-cover transition-transform duration-300 motion-safe:group-hover/post:scale-105" />
        </div>
      )}
      <Card.Content className={`flex flex-1 flex-col gap-2 p-5 ${layout === 'featured' ? 'justify-center md:p-8' : ''}`}>
        {post.category && (
          <Chip size="sm" variant="soft" color="accent" className="self-start">
            {post.category}
          </Chip>
        )}
        <H className={layout === 'featured' ? 'text-2xl font-semibold tracking-tight md:text-3xl' : 'text-lg font-semibold'}>
          <Link href={post.href ?? `/blog/${post.slug}`} className="text-foreground no-underline after:absolute after:inset-0 hover:underline">
            {post.title}
          </Link>
        </H>
        <p className={`text-sm text-muted ${layout === 'featured' ? '' : 'line-clamp-3'}`}>{post.excerpt}</p>
        <div className="mt-auto pt-2">
          <PostMeta post={post} />
        </div>
      </Card.Content>
    </Card>
  )
}

export interface BlogListProps extends DomProps {
  posts: BlogPost[]
  /** The first post as a big featured card. Default true. */
  featured?: boolean
  /** Category tabs over the list (All plus each category). */
  categoryTabs?: boolean
  /** Heading level of the card titles. */
  headingLevel?: 2 | 3
  className?: string
}

/** A blog index: an optional featured post, category tabs, then a grid of posts. */
export function BlogList({ posts, featured = true, categoryTabs = true, headingLevel = 2, className, ...rest }: BlogListProps) {
  const { t } = useKitI18n()
  const [cat, setCat] = useState('all')
  const cats = [...new Set(posts.map((p) => p.category).filter(Boolean) as string[])]
  const shown = cat === 'all' ? posts : posts.filter((p) => p.category === cat)
  const [first, ...others] = shown
  const allCats = [{ id: 'all', label: t('blog.all') }, ...cats.map((c) => ({ id: c, label: c }))]
  const body = (
    <div className="flex flex-col gap-6">
      {shown.length === 0 && <p className="py-10 text-center text-sm text-muted">{t('blog.empty')}</p>}
      {first && featured && <BlogCard post={first} layout="featured" headingLevel={headingLevel} />}
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {(featured ? others : shown).map((p) => (
          <li key={p.slug} className="flex">
            <BlogCard post={p} headingLevel={headingLevel} className="w-full" />
          </li>
        ))}
      </ul>
    </div>
  )
  return (
    <div {...rest} className={`flex w-full flex-col gap-6 ${className ?? ''}`}>
      {categoryTabs && cats.length > 1 ? (
        <Tabs selectedKey={cat} onSelectionChange={(k) => setCat(String(k))}>
          <Tabs.ListContainer>
            <Tabs.List aria-label={t('blog.categories')}>
              {allCats.map((c) => (
                <Tabs.Tab key={c.id} id={c.id}>
                  {c.label}
                  <Tabs.Indicator />
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Tabs.ListContainer>
          {/* Every tab controls a panel; only the chosen one is rendered. */}
          {allCats.map((c) => (
            <Tabs.Panel key={c.id} id={c.id} className="pt-6">
              {body}
            </Tabs.Panel>
          ))}
        </Tabs>
      ) : (
        body
      )}
    </div>
  )
}

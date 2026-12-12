import { POSTS } from '../_demo/content'
import type { BlockDoc } from '../types'
import { BlogCard, BlogList } from './component'

export const doc: BlockDoc = {
  slug: 'blog-list',
  name: 'BlogList / BlogCard',
  group: 'Content',
  description: 'A blog index: the latest post as a big featured card, category tabs, then a grid of posts with cover, category, title, excerpt, author, date and reading time. BlogCard alone works in a “From the blog” section.',
  covers: ['Tailwind Plus blog sections', 'Medium / Ghost post lists', 'company news pages'],
  builtFrom: ['Card', 'Chip', 'Avatar', 'Link', 'Tabs'],
  props: [
    { component: 'BlogList', rows: [{ name: 'posts / featured / categoryTabs / headingLevel', type: 'BlogPost[] / boolean / boolean / 2 | 3', default: 'true / true / 2', description: 'Posts newest first.' }] },
    {
      component: 'BlogCard',
      rows: [
        { name: 'post', type: '{ slug, title, excerpt, cover?, author, date, readingMinutes?, category?, href? }', description: 'href defaults to /blog/{slug}.' },
        { name: 'layout / headingLevel', type: '"vertical" | "horizontal" | "featured" / 2 | 3', default: '"vertical" / 3', description: 'Cover on top, beside, or big.' },
      ],
    },
  ],
  a11y: ['The title is the link and covers the card; covers are decorative (alt="").', 'Dates are <time> elements; reading time is text.'],
  demos: [
    { title: 'Blog index', Demo: () => <BlogList posts={POSTS} /> },
    { title: 'Horizontal cards', Demo: () => <div className="flex w-full max-w-3xl flex-col gap-4">{POSTS.slice(1, 3).map((p) => <BlogCard key={p.slug} post={p} layout="horizontal" />)}</div> },
  ],
}

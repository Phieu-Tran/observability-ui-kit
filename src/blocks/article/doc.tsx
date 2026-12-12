import { MarkdownView, markdownHeadings } from '../../composites/markdown-view/component'
import { POSTS } from '../_demo/content'
import type { BlockDoc } from '../types'
import { Article } from './component'

const POST = POSTS[0]

export const doc: BlockDoc = {
  slug: 'article',
  name: 'Article',
  group: 'Content',
  description: 'A long read: category, title, author with reading time, a copyable share link, the cover, the body with a sticky “On this page” table of contents that follows the scroll, tags, the author’s bio and related posts. The body is yours: MarkdownView with headingIds fits.',
  covers: ['Medium / Vercel / Stripe blog post', 'Tailwind Plus content sections'],
  builtFrom: ['Avatar', 'Chip', 'CopyButton', 'ScrollSpy', 'BlogCard'],
  props: [
    {
      component: 'Article',
      rows: [
        { name: 'title / subtitle / author / date / readingMinutes / category', type: '…', description: 'The header; title is the page h1.' },
        { name: 'cover / coverAlt', type: 'string', description: 'Wide picture under the header.' },
        { name: 'children', type: 'ReactNode', description: 'The body.' },
        { name: 'toc', type: '{ id, text, level }[]', description: 'From markdownHeadings(); ids must match the body headings.' },
        { name: 'tags / shareUrl / authorBio / related / back', type: '…', description: 'Footer pieces and a back link over the title.' },
      ],
    },
  ],
  a11y: ['An <article> with one h1; the table of contents is a named navigation that marks the current section.', 'Related posts are a labelled section with their own headings.'],
  demos: [
    {
      title: 'Blog post',
      Demo: () => (
        <Article
          title={POST.title}
          subtitle={POST.excerpt}
          author={POST.author}
          date={POST.date}
          readingMinutes={POST.readingMinutes}
          category={POST.category}
          cover={POST.cover}
          toc={markdownHeadings(POST.body, 2)}
          tags={POST.tags}
          shareUrl="https://acme.dev/blog/calmer-on-call"
          authorBio="Mai ran on-call at three companies before starting Acme."
          related={POSTS.slice(1, 4)}
        >
          <MarkdownView headingIds headingOffset={0}>
            {POST.body}
          </MarkdownView>
        </Article>
      ),
    },
    {
      title: 'Short note without a table of contents',
      Demo: () => (
        <Article title={POSTS[4].title} author={POSTS[4].author} date={POSTS[4].date} readingMinutes={3}>
          <MarkdownView>{POSTS[4].body}</MarkdownView>
        </Article>
      ),
    },
  ],
}

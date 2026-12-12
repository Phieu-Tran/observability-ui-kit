import { useParams } from 'react-router-dom'
import { Button, Card, Link, toast } from '@heroui/react'
import { ArrowLeft, Bell, CreditCard, Gear, PlugConnection, Rocket, ShieldCheck } from '@gravity-ui/icons'
import { HELP_ARTICLES, HELP_BODY, HELP_CATEGORIES, HELP_NAV, POSTS } from '../../../blocks/_demo/content'
import { Article } from '../../../blocks/article/component'
import { BlogList } from '../../../blocks/blog-list/component'
import { DocsLayout, HelpCenter } from '../../../blocks/docs-layout/component'
import { EmptyBlock } from '../../../blocks/empty-block/component'
import { NewsletterSignup } from '../../../blocks/marketing-sections/component'
import { MarkdownView, markdownHeadings } from '../../../composites/markdown-view/component'
import { SiteLayout } from '../../layout/SiteLayout'

const subscribe = async () => {
  await new Promise((r) => setTimeout(r, 400))
}

/** Blog index: featured post, category tabs, the posts, and the newsletter. */
export function Blog() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <header className="mb-8">
          <h1 className="text-4xl font-semibold tracking-tight">Blog</h1>
          <p className="text-muted">Notes on reliability, design and building Acme.</p>
        </header>
        <BlogList posts={POSTS} />
      </div>
      <NewsletterSignup title="Get new posts by email" text="One email a month with the best of the blog." note="Unsubscribe any time." onSubscribe={subscribe} />
    </SiteLayout>
  )
}

/** One post: header, cover, Markdown body with its table of contents, tags, author and related posts. */
export function BlogPostPage() {
  const { slug } = useParams()
  const post = POSTS.find((p) => p.slug === slug)
  if (!post) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-3xl px-4 py-16">
          <EmptyBlock title="Post not found" description="It may have moved." actions={<Link href="/blog">All posts</Link>} />
        </div>
      </SiteLayout>
    )
  }
  return (
    <SiteLayout>
      <Article
        back={
          <Link href="/blog" className="flex items-center gap-1 self-start text-sm">
            <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
            All posts
          </Link>
        }
        title={post.title}
        subtitle={post.excerpt}
        author={post.author}
        date={post.date}
        readingMinutes={post.readingMinutes}
        category={post.category}
        cover={post.cover}
        toc={markdownHeadings(post.body, 2)}
        tags={post.tags}
        shareUrl={`${window.location.origin}/blog/${post.slug}`}
        authorBio={`${post.author.name} writes about what we learn building Acme.`}
        related={POSTS.filter((p) => p.slug !== post.slug).slice(0, 3)}
      >
        <MarkdownView headingIds>{post.body}</MarkdownView>
      </Article>
    </SiteLayout>
  )
}

const ICONS = [<Rocket key="1" />, <Bell key="2" />, <CreditCard key="3" />, <ShieldCheck key="4" />, <PlugConnection key="5" />, <Gear key="6" />]

/** Help center front page: search, topics, popular articles, contact. */
export function HelpCenterPage() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <HelpCenter
          title="How can we help?"
          subtitle="Search the help center, or browse by topic."
          categories={HELP_CATEGORIES.map((c, i) => ({ ...c, icon: ICONS[i] }))}
          articles={HELP_ARTICLES}
          popular={['escalation-policies', 'api-keys', 'two-step', 'change-plan', 'send-first-metrics', 'retention']}
          contact={
            <Card>
              <Card.Content className="flex flex-row flex-wrap items-center justify-between gap-4">
                <span className="flex flex-col">
                  <span className="font-semibold">Still stuck?</span>
                  <span className="text-sm text-muted">Our support team answers in under 4 hours on weekdays.</span>
                </span>
                <Button onPress={() => toast('Opening a support chat…')}>Contact support</Button>
              </Card.Content>
            </Card>
          }
        />
      </div>
    </SiteLayout>
  )
}

/** One help article in the docs layout. */
export function HelpArticlePage() {
  const { slug = '' } = useParams()
  const article = HELP_ARTICLES.find((a) => a.slug === slug) ?? HELP_ARTICLES[2]
  // Every demo article shares one body; the title and description are the article's own.
  return (
    <SiteLayout>
      <DocsLayout
        nav={HELP_NAV}
        current={article.slug}
        title={article.title}
        description={article.excerpt}
        breadcrumbs={[{ label: 'Help center', href: '/help' }, { label: article.category }]}
        toc={markdownHeadings(HELP_BODY, 2)}
        updated={new Date(2026, 10, 30)}
        onFeedback={(yes) => toast(yes ? 'Glad it helped' : 'Thanks — we will improve this page')}
      >
        <MarkdownView headingIds>{HELP_BODY}</MarkdownView>
      </DocsLayout>
    </SiteLayout>
  )
}

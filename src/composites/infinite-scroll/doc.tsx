import { useRef } from 'react'
import type { CompositeDoc } from '../types'
import { InfiniteScroll, usePaged } from './component'

const TOTAL = 64
/** A pretend API: 12 rows a page, about 600 ms a request. */
const fetchEvents = (page: number) =>
  new Promise<{ items: { id: number; text: string }[]; hasMore: boolean }>((resolve) =>
    setTimeout(() => {
      const start = (page - 1) * 12
      const items = Array.from({ length: Math.max(0, Math.min(12, TOTAL - start)) }, (_, i) => ({ id: start + i + 1, text: `Deploy #${4120 - start - i} finished` }))
      resolve({ items, hasMore: start + 12 < TOTAL })
    }, 600),
  )

function Feed({ mode }: { mode: 'auto' | 'button' }) {
  const box = useRef<HTMLDivElement>(null)
  const list = usePaged(fetchEvents)
  return (
    // The scroll box is focusable so keyboard users can scroll it too.
    <div ref={box} tabIndex={0} role="region" aria-label={`Deploys, ${mode === 'auto' ? 'loads as you scroll' : 'load more with the button'}`} className="h-72 w-full overflow-y-auto rounded-2xl border border-separator outline-none focus-visible:ring-2 focus-visible:ring-focus">
      <InfiniteScroll
        root={box}
        mode={mode}
        hasMore={list.hasMore}
        loading={list.loading}
        error={list.error}
        onLoadMore={list.loadMore}
        itemCount={list.items.length}
        endMessage={<span>That’s everything: {list.items.length} events.</span>}
      >
        <ul className="divide-y divide-separator">
          {list.items.map((e) => (
            <li key={e.id} className="px-3 py-2 text-sm">
              {e.text}
            </li>
          ))}
        </ul>
      </InfiniteScroll>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'infinite-scroll',
  name: 'InfiniteScroll',
  group: 'Data display',
  description:
    'Loads the next page as the end of a list comes into view, in the page or inside a scrolling panel. After a few pages it switches to a Load more button so the footer stays reachable; errors show Retry. `usePaged(load)` keeps the pages in order and starts over when filters change.',
  covers: ['AntD List load more', 'Mantine useIntersection feed', 'react-infinite-scroll-component', 'TanStack useInfiniteQuery UI'],
  builtFrom: ['Button', 'Spinner'],
  props: [
    {
      component: 'InfiniteScroll',
      rows: [
        { name: 'hasMore / loading / onLoadMore', type: 'boolean / boolean / () => void', description: 'Paging state and the call for the next page.' },
        { name: 'mode', type: '"auto" | "button"', default: '"auto"', description: 'Load on scroll, or only with the button.' },
        { name: 'autoLoads', type: 'number', default: '3', description: 'Pages loaded by scrolling before the button takes over.' },
        { name: 'root / rootMargin', type: 'RefObject / string', default: 'page / "240px"', description: 'The scroll box, and how early to load.' },
        { name: 'itemCount', type: 'number', description: 'Announced after each page.' },
        { name: 'error / endMessage / loadMoreLabel', type: 'ReactNode / ReactNode / string', description: 'Failure with Retry, end of list, button text.' },
      ],
    },
    {
      component: 'usePaged(load, deps?)',
      rows: [
        { name: 'load', type: '(page) => Promise<{ items, hasMore }>', description: 'Fetch one page; pages count from 1.' },
        { name: 'deps', type: 'unknown[]', description: 'Start over from page 1 when these change (a search, a filter).' },
        { name: 'returns', type: '{ items, page, hasMore, loading, error, loadMore, reset, setItems }', description: 'Late answers from an old search are ignored.' },
      ],
    },
  ],
  a11y: [
    'Keyboard and screen-reader users always get a Load more button after the first pages, so they are never stuck before the footer.',
    'The list is aria-busy while loading; the spinner has a name and the item count is announced.',
  ],
  demos: [
    { title: 'Scrolls inside a panel', description: 'Three pages load by scrolling, then a button.', Demo: () => <Feed mode="auto" /> },
    { title: 'Button only', Demo: () => <Feed mode="button" /> },
  ],
}

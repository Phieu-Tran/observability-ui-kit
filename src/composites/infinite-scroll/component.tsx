'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Button, Spinner } from '@heroui/react'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface InfiniteScrollProps extends DomProps {
  /** The list. */
  children: ReactNode
  hasMore: boolean
  /** A page is on its way: shows a spinner and stops further calls. */
  loading?: boolean
  onLoadMore: () => void
  /**
   * auto: load when the end comes near, then after `autoLoads` pages show a button so the footer stays reachable ·
   * button: only the Load more button (the accessible default for long feeds).
   */
  mode?: 'auto' | 'button'
  /** Pages loaded by scrolling before the button takes over (default 3). */
  autoLoads?: number
  /** The scroll box, when the list scrolls inside a panel rather than the page. */
  root?: RefObject<Element | null>
  /** How early to load, as a CSS margin (default "240px"). */
  rootMargin?: string
  /** Items shown so far: announced after each page ("40 items"). */
  itemCount?: number
  /** Last page failed: shows the message and Retry (which calls onLoadMore). */
  error?: ReactNode
  /** Shown when there is nothing more. */
  endMessage?: ReactNode
  loadMoreLabel?: string
  className?: string
}

/** Loads the next page as the end of a list comes into view, with a Load more button for keyboards and after a few pages (Mantine / AntD List infinite load). */
export function InfiniteScroll({
  children,
  hasMore,
  loading = false,
  onLoadMore,
  mode = 'auto',
  autoLoads = 3,
  root,
  rootMargin = '240px',
  itemCount,
  error,
  endMessage,
  loadMoreLabel,
  className,
  ...rest
}: InfiniteScrollProps) {
  const { t, number } = useKitI18n()
  const sentinel = useRef<HTMLDivElement>(null)
  const autoCount = useRef(0)
  const latest = useRef({ onLoadMore, loading, hasMore, error })
  latest.current = { onLoadMore, loading, hasMore, error }
  const [canAuto, setCanAuto] = useState(mode === 'auto')

  useEffect(() => setCanAuto(mode === 'auto'), [mode])

  useEffect(() => {
    const el = sentinel.current
    if (!el || !canAuto || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        const l = latest.current
        if (!entries.some((e) => e.isIntersecting) || l.loading || !l.hasMore || l.error) return
        autoCount.current++
        if (autoCount.current >= autoLoads) setCanAuto(false)
        l.onLoadMore()
      },
      { root: root?.current ?? null, rootMargin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [canAuto, root, rootMargin, autoLoads, hasMore, loading])

  const showButton = hasMore && !loading && !error && !canAuto

  return (
    <div {...rest} className={className} aria-busy={loading || undefined}>
      {children}
      <div ref={sentinel} aria-hidden className="h-px" />
      <div className="flex flex-col items-center gap-2 py-4 text-sm text-muted">
        {loading && <Spinner size="sm" aria-label={t('more.loading')} />}
        {error && (
          <div className="flex flex-col items-center gap-2" role="alert">
            <span className="text-danger">{error}</span>
            <Button size="sm" variant="secondary" onPress={onLoadMore}>
              {t('more.retry')}
            </Button>
          </div>
        )}
        {showButton && (
          <Button
            size="sm"
            variant="secondary"
            onPress={() => {
              autoCount.current = 0
              if (mode === 'auto') setCanAuto(true)
              onLoadMore()
            }}
          >
            {loadMoreLabel ?? t('more.load')}
          </Button>
        )}
        {!hasMore && !loading && endMessage}
      </div>
      <span className="sr-only" aria-live="polite">
        {loading ? t('more.loading') : itemCount !== undefined ? t('more.count', { count: number(itemCount) }) : ''}
      </span>
    </div>
  )
}

export interface PagedResult<T> {
  items: T[]
  hasMore: boolean
}

/**
 * Pages of a list kept in order: `load(page)` fetches one (pages count from 1), `loadMore()` asks for the next, `reset()`
 * starts over (new filters). Feed it to InfiniteScroll or to DataTable's server mode.
 */
export function usePaged<T>(load: (page: number) => Promise<PagedResult<T>>, deps: unknown[] = []) {
  const [items, setItems] = useState<T[]>([])
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const generation = useRef(0)
  const loadRef = useRef(load)
  loadRef.current = load
  const busy = useRef(false)

  const fetchPage = useCallback(async (p: number, gen: number) => {
    busy.current = true
    setLoading(true)
    setError(null)
    try {
      const r = await loadRef.current(p)
      if (gen !== generation.current) return
      setItems((list) => (p === 1 ? r.items : [...list, ...r.items]))
      setHasMore(r.hasMore)
      setPage(p)
    } catch (e) {
      if (gen === generation.current) setError(e instanceof Error ? e.message : String(e))
    } finally {
      if (gen === generation.current) {
        busy.current = false
        setLoading(false)
      }
    }
  }, [])

  const reset = useCallback(() => {
    generation.current++
    setItems([])
    setHasMore(true)
    setPage(0)
    void fetchPage(1, generation.current)
  }, [fetchPage])

  // First page, and again whenever `deps` change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reset, deps)

  const loadMore = useCallback(() => {
    if (busy.current) return
    void fetchPage(page + 1, generation.current)
  }, [fetchPage, page])

  return { items, page, hasMore, loading, error, loadMore, reset, setItems }
}

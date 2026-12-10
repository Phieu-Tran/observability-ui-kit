'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Button, Modal, Skeleton } from '@heroui/react'
import { ArrowDownToLine, ChevronLeft, ChevronRight, Picture } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface ImageProps extends DomProps {
  src: string
  alt: string
  /** CSS aspect ratio, e.g. "4 / 3". Without it the image keeps its own height. */
  ratio?: string
  fit?: 'cover' | 'contain'
  radius?: 'none' | 'md' | 'xl' | '2xl'
  caption?: ReactNode
  /** Shown when the image fails to load. */
  fallback?: ReactNode
  zoomOnHover?: boolean
  /** Makes the image a button (e.g. to open a Lightbox). */
  onPress?: () => void
  /** Accessible name of the button when onPress is set; defaults to "Open {alt}". */
  pressLabel?: string
  loading?: 'lazy' | 'eager'
  className?: string
}

const RADIUS = { none: 'rounded-none', md: 'rounded-md', xl: 'rounded-xl', '2xl': 'rounded-2xl' }

/**
 * An image with a HeroUI Skeleton while it loads, a fallback when it fails, optional fixed ratio,
 * hover zoom, caption, and a press action (AntD Image). Pair it with Lightbox for previews.
 */
export function Image({ src, alt, ratio, fit = 'cover', radius = 'xl', caption, fallback, zoomOnHover, onPress, pressLabel, loading = 'lazy', className, ...rest }: ImageProps) {
  const { t } = useKitI18n()
  // State is keyed by src, so a new src starts loading again and a cached image that finished
  // before React attached its handlers (data URLs, memory cache) still counts as loaded.
  const [done, setDone] = useState<{ src: string; ok: boolean } | null>(null)
  const state = done?.src === src ? (done.ok ? 'loaded' : 'error') : 'loading'

  const frame = (
    <span className={`group relative block overflow-hidden bg-default ${RADIUS[radius]}`} style={ratio ? { aspectRatio: ratio } : undefined}>
      {state === 'loading' && <Skeleton className={`absolute inset-0 ${RADIUS[radius]}`} />}
      {state === 'error' ? (
        <span className="flex h-full min-h-32 flex-col items-center justify-center gap-2 p-4 text-center text-sm text-muted">
          {fallback ?? (
            <>
              <Picture className="size-6" aria-hidden />
              <span>{t('image.unavailable')}</span>
            </>
          )}
        </span>
      ) : (
        <img
          src={src}
          alt={onPress ? '' : alt}
          loading={loading}
          decoding="async"
          ref={(el) => {
            if (el?.complete && el.naturalWidth > 0 && done?.src !== src) setDone({ src, ok: true })
          }}
          onLoad={() => setDone({ src, ok: true })}
          onError={() => setDone({ src, ok: false })}
          className={`block w-full transition-[opacity,scale] duration-300 motion-reduce:transition-none ${ratio ? 'h-full' : 'h-auto'} ${fit === 'cover' ? 'object-cover' : 'object-contain'} ${state === 'loaded' ? 'opacity-100' : 'opacity-0'} ${zoomOnHover ? 'group-hover:scale-105' : ''}`}
        />
      )}
    </span>
  )

  return (
    <figure {...rest} className={`flex flex-col gap-2 ${className ?? ''}`}>
      {onPress ? (
        <button type="button" onClick={onPress} aria-label={pressLabel ?? `Open ${alt}`} className={`block w-full cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background ${RADIUS[radius]}`}>
          {frame}
        </button>
      ) : (
        frame
      )}
      {caption && <figcaption className="text-sm text-muted">{caption}</figcaption>}
    </figure>
  )
}

export interface LightboxItem {
  src: string
  alt: string
  caption?: ReactNode
  /** Offer a download link for the full image. */
  download?: boolean
}

export interface LightboxProps extends DomProps {
  items: LightboxItem[]
  /** Index of the open item, or null when closed. */
  index: number | null
  onIndexChange: (index: number | null) => void
  /** Thumbnails under the image. */
  showThumbnails?: boolean
}

/** Full-screen preview in a HeroUI Modal: ← / → to browse, thumbnails, counter, caption, download. */
export function Lightbox({ items, index, onIndexChange, showThumbnails = true, ...rest }: LightboxProps) {
  const { t: say } = useKitI18n()
  const open = index !== null && items.length > 0
  const i = Math.min(Math.max(index ?? 0, 0), Math.max(items.length - 1, 0))
  const item = items[i]
  const go = (d: number) => onIndexChange((i + d + items.length) % items.length)

  // ← / → browse while the viewer is open (mirrored in RTL); Home / End jump to the ends.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      const rtl = document.dir === 'rtl'
      if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) go(1)
      else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) go(-1)
      else if (e.key === 'Home') onIndexChange(0)
      else if (e.key === 'End') onIndexChange(items.length - 1)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return (
    <Modal>
      <Modal.Backdrop isOpen={open} onOpenChange={(o) => !o && onIndexChange(null)}>
        <Modal.Container size="full">
          <Modal.Dialog {...rest} aria-label={item ? say('image.position', { alt: item.alt, n: i + 1, total: items.length }) : say('image.preview')} className="flex h-full max-h-none flex-col p-0">
            <Modal.CloseTrigger className="z-10" />
            {item && (
              <>
                <div className="flex shrink-0 items-center gap-3 px-4 pt-3 pe-14 text-sm">
                  <span className="text-muted tabular-nums" aria-live="polite">
                    {i + 1} / {items.length}
                  </span>
                  {item.download && (
                    <a href={item.src} download className="ms-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium text-accent hover:bg-default focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none">
                      <ArrowDownToLine className="size-4" aria-hidden />
                      {say('image.download')}
                    </a>
                  )}
                </div>
                <div className="relative mx-4 flex min-h-0 flex-1 items-center justify-center rounded-2xl bg-default px-14 py-4">
                  <img key={item.src} src={item.src} alt={item.alt} className="max-h-full max-w-full rounded-xl object-contain" />
                  {items.length > 1 && (
                    <>
                      <Button isIconOnly variant="secondary" aria-label={say('image.previous')} onPress={() => go(-1)} className="absolute start-3 top-1/2 -translate-y-1/2">
                        <ChevronLeft className="rtl:-scale-x-100" />
                      </Button>
                      <Button isIconOnly variant="secondary" aria-label={say('image.next')} onPress={() => go(1)} className="absolute end-3 top-1/2 -translate-y-1/2">
                        <ChevronRight className="rtl:-scale-x-100" />
                      </Button>
                    </>
                  )}
                </div>
                {item.caption && <p className="shrink-0 px-4 pt-3 text-center text-sm text-muted">{item.caption}</p>}
                {showThumbnails && items.length > 1 && (
                  <div className="flex shrink-0 justify-center gap-2 overflow-x-auto px-4 py-3" role="group" aria-label={say('image.thumbnails')}>
                    {items.map((t, n) => (
                      <button
                        key={t.src}
                        type="button"
                        aria-label={say('image.show', { alt: t.alt })}
                        aria-current={n === i || undefined}
                        onClick={() => onIndexChange(n)}
                        className={`size-14 shrink-0 overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-focus ${n === i ? 'ring-2 ring-accent' : 'opacity-60 hover:opacity-100'}`}
                      >
                        <img src={t.src} alt="" className="size-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

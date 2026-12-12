'use client'

import { useMemo, type ReactNode } from 'react'
import type { DomProps } from '../_dom/dom'

export interface WatermarkProps extends DomProps {
  children: ReactNode
  /** One line, or several lines ("Confidential", "mai@acme.io · 12 Dec"). */
  text?: string | string[]
  /** An image URL instead of text (a logo). */
  image?: string
  /** Degrees; default -22. */
  rotate?: number
  /** Space between marks, in px. */
  gap?: [number, number]
  fontSize?: number
  /** 0–1. */
  opacity?: number
  /** Token colour of the marks: muted (default), danger ("DRAFT", "VOID"), success ("PAID"). */
  tone?: 'muted' | 'danger' | 'success' | 'accent'
  className?: string
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** The SVG tile of one mark, as a data URL: used as a CSS mask so its colour comes from a theme token. */
export function watermarkTile({ text, image, rotate = -22, gap = [120, 100], fontSize = 16 }: Pick<WatermarkProps, 'text' | 'image' | 'rotate' | 'gap' | 'fontSize'>) {
  const lines = (Array.isArray(text) ? text : text ? [text] : []).filter(Boolean)
  const textW = Math.max(40, ...lines.map((l) => l.length * fontSize * 0.6))
  const textH = lines.length * fontSize * 1.3
  const w = (image ? 120 : textW) + gap[0]
  const h = (image ? 60 : textH) + gap[1]
  const body = image
    ? `<image href="${esc(image)}" x="${(w - 120) / 2}" y="${(h - 60) / 2}" width="120" height="60" preserveAspectRatio="xMidYMid meet"/>`
    : lines.map((l, i) => `<text x="${w / 2}" y="${h / 2 - textH / 2 + fontSize * (i + 1)}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="${fontSize}" font-weight="600" fill="black">${esc(l)}</text>`).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><g transform="rotate(${rotate} ${w / 2} ${h / 2})">${body}</g></svg>`
  return { url: `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`, width: w, height: h }
}

/**
 * Repeats a faint text or logo over its content (AntD Watermark): "Confidential" on documents, "DRAFT" or "PAID" on
 * invoices, the viewer's email on screenshots. A deterrent shown on screen and in prints, not a security control.
 */
export function Watermark({ children, text, image, rotate, gap, fontSize, opacity = 0.12, tone = 'muted', className, ...rest }: WatermarkProps) {
  const tile = useMemo(() => watermarkTile({ text, image, rotate, gap, fontSize }), [text, image, rotate, gap, fontSize])
  return (
    <div {...rest} className={`relative ${className ?? ''}`}>
      {children}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] select-none print:[print-color-adjust:exact]"
        style={{
          background: `var(--${tone === 'muted' ? 'muted' : tone})`,
          opacity,
          maskImage: tile.url,
          WebkitMaskImage: tile.url,
          maskSize: `${tile.width}px ${tile.height}px`,
          WebkitMaskSize: `${tile.width}px ${tile.height}px`,
          maskRepeat: 'repeat',
          WebkitMaskRepeat: 'repeat',
        }}
      />
    </div>
  )
}

'use client'

import type { ReactNode } from 'react'
import { Card, Chip } from '@heroui/react'
import { ScrollSpy } from '../../composites/scroll-spy/component'
import type { DomProps } from '../../composites/_dom/dom'

export type ReleaseKind = 'upcoming' | 'latest' | 'feature' | 'fix' | 'breaking'

export interface Release {
  version: string
  /** Formatted date. */
  date: string
  kind?: ReleaseKind
  summary?: ReactNode
  notes: ReactNode[]
}

export interface ChangelogProps extends DomProps {
  releases: Release[]
  /** An "On this page" rail listing versions on wide screens. */
  rail?: boolean
  /** Prefix for the anchors of each release ("v2-14-0"); avoid clashes when there are several on a page. */
  idPrefix?: string
  /** Extra sections after the releases (FAQ), included in the rail as `{ id, label }`. */
  extra?: { id: string; label: string; content: ReactNode }[]
  className?: string
}

const KIND_COLOR: Record<ReleaseKind, 'default' | 'success' | 'warning' | 'accent' | 'danger'> = { upcoming: 'default', latest: 'success', fix: 'warning', feature: 'accent', breaking: 'danger' }

/** Product releases, newest first: version, date, a kind chip, a summary and notes, each with its own anchor and an optional rail (Tailwind Plus changelog, Tabler changelog). */
export function Changelog({ releases, rail, idPrefix = 'v', extra = [], className, ...rest }: ChangelogProps) {
  const anchor = (v: string) => `${idPrefix}${v.replace(/\./g, '-')}`
  const body = (
    <div className="flex min-w-0 flex-col gap-4">
      {releases.map((r) => (
        <section key={r.version} id={anchor(r.version)} aria-labelledby={`${anchor(r.version)}-h`} className="scroll-mt-24 outline-none">
          <Card>
            <Card.Header className="flex-row flex-wrap items-center gap-2">
              <h2 id={`${anchor(r.version)}-h`} className="text-lg font-semibold">
                v{r.version}
              </h2>
              {r.kind && (
                <Chip size="sm" variant="soft" color={KIND_COLOR[r.kind]}>
                  {r.kind}
                </Chip>
              )}
              <span className="ms-auto text-sm text-muted">{r.date}</span>
            </Card.Header>
            <Card.Content className="flex flex-col gap-2">
              {r.summary && <p className="text-sm">{r.summary}</p>}
              <ul className="ms-4 list-disc text-sm text-muted">
                {r.notes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </Card.Content>
          </Card>
        </section>
      ))}
      {extra.map((x) => (
        <section key={x.id} id={x.id} aria-label={x.label} className="scroll-mt-24 outline-none">
          {x.content}
        </section>
      ))}
    </div>
  )
  if (!rail) return <div className={['w-full', className].filter(Boolean).join(' ')}>{body}</div>
  return (
    <div {...rest} className={['grid w-full gap-6 xl:grid-cols-[1fr_14rem]', className].filter(Boolean).join(' ')}>
      {body}
      <ScrollSpy items={[...releases.map((r) => ({ id: anchor(r.version), label: `v${r.version}` })), ...extra.map((x) => ({ id: x.id, label: x.label }))]} offset={88} className="top-20 hidden self-start xl:sticky xl:block" />
    </div>
  )
}

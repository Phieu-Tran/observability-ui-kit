'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { Accordion, SearchField } from '@heroui/react'
import { ScrollSpy } from '../../composites/scroll-spy/component'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface FaqItem {
  question: string
  answer: ReactNode
  /** Plain text of the answer for search when `answer` is not a string. */
  answerText?: string
}

export interface FaqSection {
  id: string
  title: string
  items: FaqItem[]
}

export interface FaqProps extends DomProps {
  sections: FaqSection[]
  /** A search field above the questions. */
  searchable?: boolean
  /** An "On this page" rail beside the sections on wide screens. */
  rail?: boolean
  /** Heading level of the section titles. */
  headingLevel?: 2 | 3
  /** Accordion look: "surface" for pages, "default" inside cards. */
  variant?: 'default' | 'surface'
  className?: string
}

const text = (i: FaqItem) => `${i.question} ${typeof i.answer === 'string' ? i.answer : (i.answerText ?? '')}`.toLowerCase()

/** Questions and answers in sections: search across them, expand one at a time, jump with an "On this page" rail (Tailwind Plus FAQ sections, Tabler FAQ). */
export function Faq({ sections, searchable, rail, headingLevel = 2, variant = 'surface', className, ...rest }: FaqProps) {
  const { t } = useKitI18n()
  const [q, setQ] = useState('')
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase()
    return sections.map((s) => ({ ...s, items: t ? s.items.filter((i) => text(i).includes(t)) : s.items })).filter((s) => s.items.length)
  }, [q, sections])
  const count = shown.reduce((a, s) => a + s.items.length, 0)
  const H = headingLevel === 2 ? 'h2' : 'h3'
  const list = (
    <div className="flex min-w-0 flex-col gap-10">
      {shown.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={s.title ? `${s.id}-h` : undefined} className="scroll-mt-24 outline-none">
          {s.title && (
            <H id={`${s.id}-h`} className="mb-3 text-xl font-semibold">
              {s.title}
            </H>
          )}
          <Accordion variant={variant}>
            {s.items.map((it) => (
              <Accordion.Item key={it.question} id={`${s.id}:${it.question}`}>
                <Accordion.Heading>
                  <Accordion.Trigger>
                    {it.question}
                    <Accordion.Indicator />
                  </Accordion.Trigger>
                </Accordion.Heading>
                <Accordion.Panel>
                  <Accordion.Body className="text-muted">{it.answer}</Accordion.Body>
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion>
        </section>
      ))}
      {!shown.length && <p className="text-center text-muted">{t('faq.noMatch', { query: q })}</p>}
    </div>
  )
  return (
    <div {...rest} className={['flex w-full flex-col gap-8', className].filter(Boolean).join(' ')}>
      {searchable && (
        <div className="flex flex-col items-center gap-2">
          <SearchField aria-label={t('faq.search')} value={q} onChange={setQ} className="w-full max-w-md">
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder={t('faq.placeholder')} />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          <p className="text-sm text-muted" aria-live="polite">
            {q ? `${count} matching question${count === 1 ? '' : 's'}` : `${count} questions in ${sections.length} topic${sections.length === 1 ? '' : 's'}`}
          </p>
        </div>
      )}
      {rail ? (
        <div className="grid gap-10 lg:grid-cols-[1fr_14rem]">
          {list}
          <ScrollSpy items={shown.map((s) => ({ id: s.id, label: s.title }))} offset={80} className="top-24 hidden self-start lg:sticky lg:block" />
        </div>
      ) : (
        list
      )}
    </div>
  )
}

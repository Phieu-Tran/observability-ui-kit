'use client'

import type { ReactNode } from 'react'
import { Avatar, ListBox, ScrollShadow, SearchField, Separator } from '@heroui/react'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface MailItem {
  id: string
  from: string
  initials: string
  subject: string
  preview?: string
  /** Formatted time. */
  time: string
  unread?: boolean
  /** Small markers after the subject: a star, a paperclip. */
  badges?: ReactNode
}

export interface MailListProps extends DomProps {
  items: MailItem[]
  selectedId?: string | null
  onSelect: (id: string) => void
  'aria-label'?: string
  /** A search field above the list. */
  search?: { value: string; onChange: (v: string) => void; placeholder?: string }
  emptyText?: ReactNode
  className?: string
}

/** A list of messages: sender, subject, preview and time, unread in bold with a dot, one selected; with search above (Tailwind Plus stacked lists, Gmail-style list). */
export function MailList({ items, selectedId, onSelect, 'aria-label': ariaLabelIn, search, emptyText: emptyTextIn, className, ...rest }: MailListProps) {
  const { t } = useKitI18n()
  const ariaLabel = ariaLabelIn ?? t('mail.label')
  const emptyText = emptyTextIn ?? t('mail.empty')
  return (
    <div {...rest} className={['flex h-full min-w-0 flex-col', className].filter(Boolean).join(' ')}>
      {search && (
        <>
          <div className="p-3">
            <SearchField aria-label={t('mail.search', { name: ariaLabel.toLowerCase() })} value={search.value} onChange={search.onChange}>
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder={search.placeholder ?? t('common.search')} />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
          </div>
          <Separator />
        </>
      )}
      <ScrollShadow className="min-h-0 flex-1 overflow-y-auto">
        {items.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted">{emptyText}</p>
        ) : (
          <ListBox
            aria-label={ariaLabel}
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={selectedId ? [selectedId] : []}
            onSelectionChange={(k) => {
              const id = [...(k as Set<string>)][0]
              if (id) onSelect(String(id))
            }}
            className="p-2"
          >
            {items.map((m) => (
              <ListBox.Item key={m.id} id={m.id} textValue={`${m.from}: ${m.subject}`} aria-label={`${m.unread ? 'Unread, ' : ''}${m.from}: ${m.subject}, ${m.time}`} className="items-start gap-3 rounded-xl px-3 py-3 data-[selected=true]:bg-accent-soft">
                <Avatar size="sm" aria-hidden>
                  <Avatar.Fallback>{m.initials}</Avatar.Fallback>
                </Avatar>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-center justify-between gap-2">
                    <span className={`truncate text-sm ${m.unread ? 'font-semibold' : ''}`}>{m.from}</span>
                    <span className="shrink-0 text-xs text-muted">{m.time}</span>
                  </span>
                  <span className={`flex items-center gap-1 truncate text-sm ${m.unread ? 'font-medium' : ''}`}>
                    <span className="truncate">{m.subject}</span>
                    {m.badges}
                  </span>
                  {m.preview && <span className="truncate text-xs text-muted">{m.preview}</span>}
                </span>
                {m.unread && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-accent" aria-hidden />}
              </ListBox.Item>
            ))}
          </ListBox>
        )}
      </ScrollShadow>
    </div>
  )
}

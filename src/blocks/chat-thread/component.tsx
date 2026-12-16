'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { Avatar, Badge, ListBox, ScrollShadow } from '@heroui/react'
import { PaperPlane, SquareFill } from '@gravity-ui/icons'
import { ChatDivider, ChatMessage, ChatTyping, type Reaction } from '../../composites/chat-message/component'
import { EmojiButton } from '../../composites/emoji-picker/component'
import type { MentionOption } from '../../composites/mentions/component'
import { StatusDot } from '../../composites/status-dot/component'
import { CommentBox } from '../comment-box/component'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface Conversation {
  id: string
  name: string
  initials: string
  online?: boolean
  /** Last message, already shortened. */
  preview?: string
  /** Formatted time of the last message. */
  time?: string
  unread?: number
}

export interface ConversationListProps extends DomProps {
  items: Conversation[]
  activeId: string
  onSelect: (id: string) => void
  'aria-label'?: string
  className?: string
}

/** The list of conversations beside a thread: avatar with presence, name, last message, time and unread count. */
export function ConversationList({ items, activeId, onSelect, 'aria-label': ariaLabel, className, ...rest }: ConversationListProps) {
  const { t } = useKitI18n()
  return (
    <ListBox {...rest}
      aria-label={ariaLabel ?? t('chat.conversations')}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[activeId]}
      onSelectionChange={(k) => {
        const id = [...(k as Set<string>)][0]
        if (id) onSelect(String(id))
      }}
      className={['flex flex-col overflow-y-auto p-2', className].filter(Boolean).join(' ')}
    >
      {items.map((c) => (
        <ListBox.Item key={c.id} id={c.id} textValue={c.name} aria-label={[c.name, c.online ? 'online' : null, c.unread ? `${c.unread} unread` : null, c.preview].filter(Boolean).join(', ')} className="gap-3 rounded-xl px-3 py-3 data-[selected=true]:bg-accent-soft">
          <Badge.Anchor>
            <Avatar size="sm">
              <Avatar.Fallback>{c.initials}</Avatar.Fallback>
            </Avatar>
            {c.online && <Badge color="success" placement="bottom-right" size="sm" />}
          </Badge.Anchor>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex justify-between gap-2 text-sm font-medium">
              {c.name}
              {c.time && <span className="text-xs font-normal text-muted">{c.time}</span>}
            </span>
            {c.preview && <span className="truncate text-xs text-muted">{c.preview}</span>}
          </span>
          {Boolean(c.unread) && (
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground tabular-nums" aria-hidden>
              {c.unread}
            </span>
          )}
        </ListBox.Item>
      ))}
    </ListBox>
  )
}

export interface ThreadMessage {
  id: string
  mine?: boolean
  /** The other person by default; set it in group chats. */
  author?: { name: string; initials: string }
  body: ReactNode
  /** Leave out for saved turns that have no time. */
  time?: Date
  status?: 'sending' | 'sent' | 'delivered' | 'read'
}

export interface ChatThreadProps extends DomProps {
  /** The other person or the channel. */
  title: string
  initials: string
  online?: boolean
  /** Header actions: call, details. */
  actions?: ReactNode
  me: { name: string; initials: string }
  messages: ThreadMessage[]
  reactions?: Record<string, Reaction[]>
  onReact?: (messageId: string, emoji: string) => void
  /** Name of the person typing now. */
  typing?: string
  /** Divider shown above the messages. */
  dayLabel?: string
  /** Group chats show names above other people's bubbles. */
  showNames?: boolean
  draft: string
  onDraftChange: (text: string) => void
  onSend: (text: string, mentioned: string[]) => void
  mentionOptions?: MentionOption[]
  placeholder?: string
  /**
   * A reply is being written (an assistant streaming its answer): the composer is locked and, with `onStop`, the send
   * button becomes Stop. The thread is marked busy for screen readers.
   */
  busy?: boolean
  /** Stops the reply in progress; shown as a Stop button while `busy`. */
  onStop?: () => void
  /** Locks the composer for another reason (archived chat, no permission, offline). */
  composerDisabled?: boolean
  /** Said in the composer while it is locked, instead of the placeholder ("Waiting for the answer…"). */
  lockedPlaceholder?: string
  /** An emoji button beside Send: the picked emoji is added to the end of the draft. */
  emoji?: boolean
  className?: string
}

/** One conversation: header with presence, messages grouped by author with reactions and delivery state, typing indicator, and a composer that sends on Enter (Tabler chat, Slack-style thread). */
export function ChatThread({ title, initials, online, actions, me, messages, reactions = {}, onReact, typing, dayLabel, showNames, draft, onDraftChange, onSend, mentionOptions, placeholder, busy, onStop, composerDisabled, lockedPlaceholder, emoji, className, ...rest }: ChatThreadProps) {
  const { t } = useKitI18n()
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [title, messages.length])
  const locked = Boolean(busy || composerDisabled)
  return (
    <section {...rest} className={['flex min-h-0 flex-col', className].filter(Boolean).join(' ')} aria-label={t('chat.with', { name: title })}>
      <header className="flex items-center gap-3 border-b border-separator px-4 py-3">
        <Avatar size="sm" aria-hidden>
          <Avatar.Fallback>{initials}</Avatar.Fallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm font-medium">{title}</span>
          {online !== undefined && <StatusDot status={online ? 'online' : 'offline'} size="sm" />}
        </div>
        {actions}
      </header>
      {/* Focusable so keyboard users can scroll the history (axe scrollable-region-focusable). */}
      <ScrollShadow className="flex-1 overflow-y-auto p-4 outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset" tabIndex={0} role="region" aria-label={t('chat.with', { name: title })}>
        <ol className="flex flex-col gap-3" aria-live="polite" aria-busy={busy || undefined} aria-label={t('chat.messagesWith', { name: title })}>
          {dayLabel !== '' && <ChatDivider>{dayLabel ?? t('chat.today')}</ChatDivider>}
          {messages.map((m, i) => {
            const prev = messages[i - 1]
            const author = m.mine ? me : (m.author ?? { name: title, initials })
            const sameAuthor = prev && prev.mine === m.mine && (m.mine || (prev.author?.name ?? title) === author.name)
            return (
              <ChatMessage key={m.id} author={author} mine={m.mine} time={m.time} grouped={Boolean(sameAuthor)} showName={showNames} status={m.status} reactions={reactions[m.id] ?? []} onReact={onReact ? (e) => onReact(m.id, e) : undefined}>
                {m.body}
              </ChatMessage>
            )
          })}
          {typing && (
            <li>
              <ChatTyping name={typing} />
            </li>
          )}
        </ol>
        <div ref={end} />
      </ScrollShadow>
      <CommentBox
        className="border-t border-separator p-3"
        aria-label={t('chat.message', { name: title })}
        mentionOptions={mentionOptions}
        value={draft}
        onChange={onDraftChange}
        rows={1}
        placement="top"
        placeholder={locked ? (lockedPlaceholder ?? (busy ? t('chat.replying', { name: title }) : placeholder ?? t('chat.messagePlaceholder', { name: title }))) : (placeholder ?? t('chat.messagePlaceholder', { name: title }))}
        hint={t('chat.hint')}
        submitOnEnter
        submitLabel={t('chat.send')}
        submitIcon={<PaperPlane />}
        isDisabled={locked}
        tools={emoji ? <EmojiButton variant="ghost" size="md" placement="top end" isDisabled={locked} onSelect={(e) => onDraftChange(`${draft}${e}`)} /> : undefined}
        onStop={busy && onStop ? onStop : undefined}
        stopLabel={t('chat.stop')}
        stopIcon={<SquareFill />}
        onSubmit={onSend}
      />
    </section>
  )
}

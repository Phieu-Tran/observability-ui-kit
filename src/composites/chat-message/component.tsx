'use client'

import { useState, type ReactNode } from 'react'
import { Avatar, Button, Popover } from '@heroui/react'
import { Check, CheckDouble, Clock, FaceSmile, Plus } from '@gravity-ui/icons'
import { EmojiPicker, ReactionButton } from '../emoji-picker/component'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface Reaction {
  emoji: string
  count: number
  /** The current user reacted with this emoji. */
  mine?: boolean
}

export interface ChatMessageProps extends DomProps {
  author: { name: string; initials: string }
  /** Sent by the current user: right-aligned, accent bubble. */
  mine?: boolean
  /** When it was sent; leave out for saved turns that have no time (the time line then shows only the delivery state). */
  time?: Date
  children: ReactNode
  /** Delivery state of the user's own messages. */
  status?: 'sending' | 'sent' | 'delivered' | 'read'
  reactions?: Reaction[]
  /** Toggle a reaction; shows the reaction picker when set. */
  onReact?: (emoji: string) => void
  /** Same author as the previous message: no avatar or name. */
  grouped?: boolean
  /** Show the author's name above the bubble (group chats). */
  showName?: boolean
  quickReactions?: string[]
}

const STATUS = {
  sending: { icon: Clock, text: 'Sending' },
  sent: { icon: Check, text: 'Sent' },
  delivered: { icon: CheckDouble, text: 'Delivered' },
  read: { icon: CheckDouble, text: 'Read' },
}

/**
 * One chat message (Tabler chat, Slack-style reactions): avatar, bubble, time, delivery ticks, emoji reactions
 * as toggle buttons, and a reaction picker. Consecutive messages from one author can be grouped.
 */
export function ChatMessage({ author, mine, time, children, status, reactions = [], onReact, grouped, showName, quickReactions = ['👍', '❤️', '🎉', '😄', '👀', '🙏'], ...rest }: ChatMessageProps) {
  const { time: fmt, t } = useKitI18n()
  const S = status ? STATUS[status] : null
  // The reaction popover shows the quick reactions first; "More" swaps in the full emoji picker.
  const [open, setOpen] = useState(false)
  const [full, setFull] = useState(false)
  return (
    <li {...rest} className={`group/msg flex items-end gap-2 ${mine ? 'flex-row-reverse' : ''} ${grouped ? '-mt-1.5' : ''}`}>
      {grouped ? (
        <span className="w-7 shrink-0" aria-hidden />
      ) : (
        <Avatar size="sm" className="size-7 shrink-0" aria-hidden>
          <Avatar.Fallback className="text-[10px]">{author.initials}</Avatar.Fallback>
        </Avatar>
      )}
      <div className={`flex max-w-[75%] flex-col gap-1 ${mine ? 'items-end' : 'items-start'}`}>
        {showName && !grouped && !mine && <span className="px-1 text-xs font-medium text-muted">{author.name}</span>}
        <div className={`flex items-center gap-1 ${mine ? 'flex-row-reverse' : ''}`}>
          <div className={`rounded-2xl px-3 py-2 text-sm ${mine ? 'rounded-ee-sm bg-accent text-accent-foreground' : 'rounded-es-sm bg-surface-secondary'}`}>
            <span className="sr-only">{mine ? t('chat.you') : author.name}: </span>
            <div className="break-words">{children}</div>
            {(time || (mine && S)) && (
            <p className={`mt-1 flex items-center gap-1 text-[11px] ${mine ? 'justify-end opacity-80' : 'text-muted'}`}>
              {time && <time dateTime={time.toISOString()}>{fmt(time)}</time>}
              {mine && S && (
                <>
                  <S.icon className={`size-3.5 ${status === 'read' ? 'opacity-100' : 'opacity-70'}`} aria-hidden />
                  <span className="sr-only">{t(`chat.${status!}`)}</span>
                </>
              )}
            </p>
            )}
          </div>
          {onReact && (
            <Popover
              isOpen={open}
              onOpenChange={(o) => {
                setOpen(o)
                if (!o) setFull(false)
              }}
            >
              <Button isIconOnly size="sm" variant="ghost" aria-label={mine ? t('chat.reactToMine') : t('chat.reactTo', { name: author.name })} className="size-7 min-w-7 opacity-0 group-hover/msg:opacity-100 focus-visible:opacity-100 data-[pressed=true]:opacity-100">
                <FaceSmile className="size-4" />
              </Button>
              <Popover.Content placement="top" className="max-w-none">
                <Popover.Dialog aria-label={t('chat.reactions')} className={full ? 'p-0' : 'flex gap-1 p-1.5'}>
                  {full ? (
                    <EmojiPicker
                      autoFocus
                      onSelect={(e) => {
                        onReact(e)
                        setOpen(false)
                      }}
                    />
                  ) : (
                    <>
                      {quickReactions.map((e) => (
                        <Button
                          key={e}
                          isIconOnly
                          size="sm"
                          variant="ghost"
                          aria-label={t('chat.react', { emoji: e })}
                          onPress={() => {
                            onReact(e)
                            setOpen(false)
                          }}
                          className="text-base"
                        >
                          {e}
                        </Button>
                      ))}
                      <Button isIconOnly size="sm" variant="ghost" aria-label={t('emoji.more')} onPress={() => setFull(true)}>
                        <Plus />
                      </Button>
                    </>
                  )}
                </Popover.Dialog>
              </Popover.Content>
            </Popover>
          )}
        </div>
        {reactions.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {reactions.map((r) => (
              <ReactionButton key={r.emoji} emoji={r.emoji} count={r.count} isSelected={Boolean(r.mine)} isReadOnly={!onReact} onChange={() => onReact?.(r.emoji)} />
            ))}
          </div>
        )}
      </div>
    </li>
  )
}

/** A centred label between groups of messages, e.g. "Today". */
export function ChatDivider({ children }: { children: ReactNode }) {
  return (
    // A plain list item (a list may only hold list items); the rules either side are decoration.
    <li className="flex items-center gap-3 py-1 text-xs text-muted">
      <span className="h-px flex-1 bg-separator" aria-hidden />
      <span>{children}</span>
      <span className="h-px flex-1 bg-separator" aria-hidden />
    </li>
  )
}

/** "Linh is typing…" with three bouncing dots (static with reduced motion). */
export function ChatTyping({ name }: { name: string }) {
  return (
    <p className="flex items-center gap-2 px-1 text-xs text-muted" aria-live="polite">
      <span className="flex gap-0.5" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1.5 animate-bounce rounded-full bg-muted motion-reduce:animate-none" style={{ animationDelay: `${i * 120}ms` }} />
        ))}
      </span>
      {name} is typing…
    </p>
  )
}

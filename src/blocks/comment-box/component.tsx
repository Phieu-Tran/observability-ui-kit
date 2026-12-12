'use client'

import { useState, type ReactNode } from 'react'
import { Avatar, Button, Form } from '@heroui/react'
import { Mentions, type MentionOption } from '../../composites/mentions/component'
import { isComposing, type DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface CommentBoxProps extends DomProps {
  /** People (or anything) that can be @mentioned. */
  mentionOptions?: MentionOption[]
  /** Controlled text; leave out to let the box keep its own draft. */
  value?: string
  onChange?: (text: string) => void
  /** Called with the trimmed text and the ids mentioned; the box clears itself when uncontrolled. */
  onSubmit: (text: string, mentioned: string[]) => void
  'aria-label': string
  /** Keep it short: it must fit a phone-width box. Put keyboard help in `hint`. */
  placeholder?: string
  /** Small help under the box from sm up, e.g. "@ to mention · Ctrl+Enter posts". */
  hint?: ReactNode
  submitLabel?: string
  /** Icon-only submit (chat); the label becomes its accessible name. */
  submitIcon?: ReactNode
  /**
   * Enter sends, Shift+Enter adds a line (chat). Otherwise Ctrl/⌘+Enter sends. Never while an input method is still
   * composing a word (Vietnamese Telex / VNI, Japanese…): that Enter only confirms the word.
   */
  submitOnEnter?: boolean
  /** Who is writing. */
  author?: { name: string; initials: string }
  /** Buttons before submit: attach, emoji. */
  tools?: ReactNode
  rows?: number
  /** Opens mention suggestions upward, for a box at the bottom of a screen. */
  placement?: 'top' | 'bottom'
  isDisabled?: boolean
  /**
   * While set, the send button becomes a Stop button that calls it (an answer is streaming, an upload is running).
   * It stays pressable when the box is disabled.
   */
  onStop?: () => void
  stopLabel?: string
  stopIcon?: ReactNode
  className?: string
}

/** Write a comment, update or message: avatar, @mentions, tools, and a send button that stays disabled until there is text (GitHub / Linear comment box, chat composer). */
export function CommentBox({
  mentionOptions = [],
  value,
  onChange,
  onSubmit,
  'aria-label': ariaLabel,
  placeholder,
  hint,
  submitLabel: submitLabelIn,
  submitIcon,
  submitOnEnter,
  author,
  tools,
  rows = 2,
  placement = 'bottom',
  isDisabled,
  onStop,
  stopLabel: stopLabelIn,
  stopIcon,
  className,
  ...rest
}: CommentBoxProps) {
  const { t } = useKitI18n()
  const submitLabel = submitLabelIn ?? t('comment.submit')
  const stopLabel = stopLabelIn ?? t('comment.stop')
  const [own, setOwn] = useState('')
  const [mentioned, setMentioned] = useState<string[]>([])
  const text = value ?? own
  const set = (t: string) => (onChange ? onChange(t) : setOwn(t))
  const send = () => {
    const t = text.trim()
    if (!t || isDisabled || onStop) return
    onSubmit(t, mentioned)
    if (value === undefined) setOwn('')
  }
  return (
    <Form {...rest}
      className={['flex w-full items-start gap-2', className].filter(Boolean).join(' ')}
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
    >
      {author && (
        <span className="mb-1 shrink-0" aria-hidden>
          <Avatar size="sm">
            <Avatar.Fallback>{author.initials}</Avatar.Fallback>
          </Avatar>
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
      <Mentions
        aria-label={ariaLabel}
        options={mentionOptions}
        value={text}
        onChange={set}
        onMentionsChange={setMentioned}
        rows={rows}
        placement={placement}
        placeholder={placeholder}
        isDisabled={isDisabled}
        className="min-w-0"
        onKeyDown={(e) => {
          // The Enter that ends an IME composition confirms the word; it must not send a half-typed message.
          if (isComposing(e)) return
          const enter = e.key === 'Enter'
          if (enter && (submitOnEnter ? !e.shiftKey : e.ctrlKey || e.metaKey)) {
            e.preventDefault()
            send()
          }
        }}
      />
      {hint && <span className="hidden text-xs text-muted sm:block">{hint}</span>}
      </div>
      {tools}
      {onStop ? (
        <Button type="button" variant="secondary" isIconOnly={Boolean(stopIcon)} aria-label={stopIcon ? stopLabel : undefined} onPress={onStop}>
          {stopIcon ?? stopLabel}
        </Button>
      ) : (
        <Button type="submit" isIconOnly={Boolean(submitIcon)} aria-label={submitIcon ? submitLabel : undefined} isDisabled={isDisabled || !text.trim()}>
          {submitIcon ?? submitLabel}
        </Button>
      )}
    </Form>
  )
}

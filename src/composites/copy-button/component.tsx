'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Description, InputGroup, Label, TextField, Tooltip } from '@heroui/react'
import { Check, Copy, Eye, EyeSlash } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

/** Copies text with the Clipboard API, falling back to a hidden textarea where the API is missing (http pages). */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through to the old way */
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  } catch {
    return false
  }
}

/** `copied` turns true for `timeout` ms after `copy()` succeeds. */
export function useCopy(timeout = 1600) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async (text: string) => {
    const ok = await copyText(text)
    if (ok) {
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), timeout)
    }
    return ok
  }
  return { copied, copy }
}

export interface CopyButtonProps extends DomProps {
  /** What to copy; a function is called on press (copy a value that is built late). */
  value: string | (() => string)
  /** Visible text; leave out for an icon-only button. */
  children?: ReactNode
  /** Name of the icon-only button and its tooltip ("Copy link"). */
  label?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'outline'
  isDisabled?: boolean
  onCopy?: (text: string) => void
  className?: string
}

/** A button that copies a value and confirms with a check mark and a spoken "Copied" (Mantine CopyButton, AntD Typography copyable). */
export function CopyButton({ value, children, label, size = 'sm', variant = 'ghost', isDisabled, onCopy, className, ...rest }: CopyButtonProps) {
  const { t } = useKitI18n()
  const { copied, copy } = useCopy()
  const name = label ?? t('copy.copy')
  const press = async () => {
    const text = typeof value === 'function' ? value() : value
    if (await copy(text)) onCopy?.(text)
  }
  const icon = copied ? <Check className="text-success" /> : <Copy />
  const button = (
    <Button {...rest} size={size} variant={variant} isIconOnly={!children} aria-label={children ? undefined : name} isDisabled={isDisabled} onPress={press} className={className}>
      {icon}
      {children && (copied ? t('copy.copied') : children)}
    </Button>
  )
  return (
    <>
      {children ? (
        button
      ) : (
        <Tooltip delay={300}>
          {button}
          <Tooltip.Content>{copied ? t('copy.copied') : name}</Tooltip.Content>
        </Tooltip>
      )}
      <span className="sr-only" role="status">
        {copied ? t('copy.copied') : ''}
      </span>
    </>
  )
}

export interface CopyFieldProps extends DomProps {
  value: string
  label?: ReactNode
  'aria-label'?: string
  description?: ReactNode
  /** Mask the value (API keys, tokens) with a Show button; copying still copies the real value. */
  secret?: boolean
  /** Characters left visible at the end of a masked value (default 4): "••••••••a1b2". */
  revealEnd?: number
  /** Monospace text (keys, ids, commands). Default true. */
  mono?: boolean
  onCopy?: (text: string) => void
  className?: string
}

/** A read-only field with a Copy button, and a Show / Hide toggle for secrets: API keys, webhook URLs, invite links, ids. */
export function CopyField({ value, label, 'aria-label': ariaLabel, description, secret, revealEnd = 4, mono = true, onCopy, className, ...rest }: CopyFieldProps) {
  const { t } = useKitI18n()
  const [shown, setShown] = useState(false)
  const masked = secret && !shown ? `${'•'.repeat(Math.max(8, Math.min(24, value.length - revealEnd)))}${revealEnd ? value.slice(-revealEnd) : ''}` : value
  return (
    <TextField {...rest} value={masked} isReadOnly aria-label={label ? undefined : (ariaLabel ?? t('copy.value'))} className={className}>
      {label && <Label>{label}</Label>}
      <InputGroup>
        <InputGroup.Input className={mono ? 'font-mono text-sm' : undefined} onFocus={(e) => (!secret || shown) && e.currentTarget.select()} />
        <InputGroup.Suffix className="gap-0.5 pe-1">
          {secret && (
            <Button size="sm" variant="ghost" isIconOnly aria-label={shown ? t('copy.hide') : t('copy.show')} aria-pressed={shown} onPress={() => setShown((v) => !v)}>
              {shown ? <EyeSlash /> : <Eye />}
            </Button>
          )}
          <CopyButton value={value} onCopy={onCopy} label={t('copy.copy')} />
        </InputGroup.Suffix>
      </InputGroup>
      {description && <Description>{description}</Description>}
    </TextField>
  )
}


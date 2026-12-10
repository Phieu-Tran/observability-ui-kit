'use client'

import { useState } from 'react'
import { Button, ScrollShadow, Tooltip } from '@heroui/react'
import { Check, Copy } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface CodeBlockProps extends DomProps {
  code: string
  /** Shown in the header bar. */
  language?: string
  title?: string
  showLineNumbers?: boolean
  /** Lines to highlight (1-based). */
  highlight?: number[]
  maxHeight?: number
  className?: string
}

/** Read-only code with copy button, optional header, line numbers and highlighted lines (Tabler code block). */
export function CodeBlock({ code, language, title, showLineNumbers, highlight = [], maxHeight = 480, className, ...rest }: CodeBlockProps) {
  const { t } = useKitI18n()
  const [copied, setCopied] = useState(false)
  const lines = code.replace(/\n$/, '').split('\n')
  const copy = (
    <Tooltip delay={300}>
      <Button
        isIconOnly
        size="sm"
        variant="ghost"
        aria-label={copied ? t('code.copied') : t('code.copyCode')}
        onPress={() => {
          void navigator.clipboard?.writeText(code)
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        }}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
      <Tooltip.Content>
        <p>{copied ? t('code.copied') : t('code.copy')}</p>
      </Tooltip.Content>
    </Tooltip>
  )
  return (
    <div {...rest} className={`overflow-hidden rounded-xl border border-separator bg-surface-secondary ${className ?? ''}`}>
      {(title || language) && (
        <div className="flex items-center justify-between gap-2 border-b border-separator px-3 py-1.5">
          <span className="text-xs font-medium text-foreground">{title}</span>
          <span className="flex items-center gap-1">
            {language && <span className="font-mono text-xs text-muted">{language}</span>}
            {copy}
          </span>
        </div>
      )}
      <div className="relative">
        {!(title || language) && <div className="absolute end-2 top-2 z-10">{copy}</div>}
        <ScrollShadow orientation="horizontal" className="overflow-auto" style={{ maxHeight }}>
          <pre className="py-3 font-mono text-xs leading-5" tabIndex={0} aria-label={title ?? `${language ?? ''} code`.trim()}>
            <code className="block min-w-max">
              {lines.map((l, i) => (
                <span key={i} className={`flex px-4 ${highlight.includes(i + 1) ? 'bg-accent-soft' : ''}`}>
                  {showLineNumbers && (
                    <span className="me-4 inline-block w-6 shrink-0 text-end text-muted select-none" aria-hidden>
                      {i + 1}
                    </span>
                  )}
                  <span>{l || ' '}</span>
                </span>
              ))}
            </code>
          </pre>
        </ScrollShadow>
      </div>
    </div>
  )
}

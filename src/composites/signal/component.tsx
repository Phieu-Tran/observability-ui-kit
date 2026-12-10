'use client'

import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'
export interface SignalProps extends DomProps {
  /** Number of lit bars, 0 to max. */
  value: number
  max?: number
  /** auto: success at 75%+, warning at 40%+, danger below. */
  tone?: 'auto' | 'accent' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  /** Spoken label, e.g. "Network"; the level and bars are added. */
  label?: string
  /** Show the label text next to the bars. */
  showLabel?: boolean
  className?: string
}

const H = { sm: 12, md: 16, lg: 22 }
const W = { sm: 3, md: 4, lg: 5 }

/** Signal-strength bars (Tabler signal / connection quality): rising bars, lit by level and coloured by meaning. */
export function Signal({ value, max = 4, tone = 'auto', size = 'md', label: labelIn, showLabel, className, ...rest }: SignalProps) {
  const { t: say } = useKitI18n()
  const label = labelIn ?? say('signal.label')
  const v = Math.max(0, Math.min(max, Math.round(value)))
  const ratio = max ? v / max : 0
  const t = tone === 'auto' ? (ratio >= 0.75 ? 'success' : ratio >= 0.4 ? 'warning' : 'danger') : tone
  const word = max === 4 ? say(`signal.${v as 0 | 1 | 2 | 3 | 4}`) : say('signal.of', { v, max })
  const h = H[size]
  return (
    <span {...rest} className={`inline-flex items-center gap-2 ${className ?? ''}`}>
      <span role="img" aria-label={`${label}: ${word} (${v} of ${max} bars)`} className="inline-flex items-end" style={{ gap: W[size] / 2, height: h }}>
        {Array.from({ length: max }, (_, i) => (
          <span
            key={i}
            className="rounded-[2px]"
            style={{ width: W[size], height: `${((i + 1) / max) * 100}%`, background: i < v ? `var(--${t})` : 'var(--default)' }}
          />
        ))}
      </span>
      {showLabel && <span className="text-sm text-muted capitalize">{word}</span>}
    </span>
  )
}

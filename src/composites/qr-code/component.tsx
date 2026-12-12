'use client'

import { useMemo, type ReactNode } from 'react'
import QRCodeLib from 'qrcode'
import { tv } from 'tailwind-variants'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

const plate = tv({
  base: 'relative inline-flex shrink-0 items-center justify-center overflow-hidden',
  variants: {
    bordered: { true: 'rounded-2xl border border-separator p-2', false: '' },
  },
  defaultVariants: { bordered: true },
})

export interface QRCodeProps extends DomProps {
  /** Text or URL to encode. */
  value: string
  /** Side in px. */
  size?: number
  /** How much damage it survives: L 7 %, M 15 %, Q 25 %, H 30 % (use H with a logo). */
  level?: 'L' | 'M' | 'Q' | 'H'
  /** A logo in the middle (an <img> or an icon); keep it under ~20 % of the code. */
  icon?: ReactNode
  /** Light frame around the code. */
  bordered?: boolean
  /** expired / loading: dims the code with a message and an action ("Refresh"). */
  status?: 'active' | 'expired' | 'loading' | 'scanned'
  /** Content over a dimmed code (a Refresh button when expired). */
  statusContent?: ReactNode
  /** Names the image; default "QR code: {value}". */
  label?: string
  className?: string
}

/** The dark modules of a QR code as one SVG path, in module units (1 = one square). */
export function qrPath(value: string, level: QRCodeProps['level'] = 'M') {
  const qr = QRCodeLib.create(value || ' ', { errorCorrectionLevel: level })
  const n = qr.modules.size
  const data = qr.modules.data
  let d = ''
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) if (data[y * n + x]) d += `M${x} ${y}h1v1h-1z`
  }
  return { d, size: n }
}

/**
 * A QR code drawn as SVG on a light plate (scanners need dark on light, also in dark mode), with an optional logo and
 * expired / scanned states (AntD QRCode): sign-in on a phone, 2FA setup, payment and share links.
 */
export function QRCode({ value, size = 160, level, icon, bordered, status = 'active', statusContent, label, className, ...rest }: QRCodeProps) {
  const { t } = useKitI18n()
  const lvl = level ?? (icon ? 'H' : 'M')
  const { d, size: n } = useMemo(() => qrPath(value, lvl), [value, lvl])
  const quiet = 2
  const box = n + quiet * 2
  const dim = status !== 'active'
  return (
    <div {...rest} className={plate({ bordered, className })} style={{ background: 'var(--white)', ...rest.style }}>
      <svg role="img" aria-label={label ?? t('qr.label', { value })} width={size} height={size} viewBox={`${-quiet} ${-quiet} ${box} ${box}`} shapeRendering="crispEdges" className={dim ? 'opacity-15' : undefined}>
        <rect x={-quiet} y={-quiet} width={box} height={box} fill="var(--white)" />
        <path d={d} fill="var(--black)" />
      </svg>
      {icon && !dim && (
        <span className="absolute flex items-center justify-center rounded-lg p-1 [&>*]:size-full" style={{ width: size * 0.22, height: size * 0.22, background: 'var(--white)', color: 'var(--black)' }}>
          {icon}
        </span>
      )}
      {dim && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center text-sm" style={{ color: 'var(--black)' }} role="status">
          {status === 'loading' ? <span className="size-6 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" aria-label={t('common.loading')} /> : <span className="font-medium">{status === 'expired' ? t('qr.expired') : t('qr.scanned')}</span>}
          {statusContent}
        </div>
      )}
    </div>
  )
}

/** PNG data URL of a QR code, for a download button or an email. */
export function qrToDataUrl(value: string, { size = 512, level = 'M' }: { size?: number; level?: QRCodeProps['level'] } = {}) {
  return QRCodeLib.toDataURL(value, { errorCorrectionLevel: level, width: size, margin: 2 })
}

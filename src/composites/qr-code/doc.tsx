import { useState } from 'react'
import { Button } from '@heroui/react'
import { Thunderbolt } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { QRCode, qrToDataUrl } from './component'

function Expiring() {
  const [status, setStatus] = useState<'active' | 'expired' | 'loading'>('expired')
  return (
    <QRCode
      value="https://acme.dev/login/device?code=WDJB-MJHT"
      status={status}
      statusContent={
        status === 'expired' && (
          <Button
            size="sm"
            onPress={() => {
              setStatus('loading')
              setTimeout(() => setStatus('active'), 900)
            }}
          >
            Refresh
          </Button>
        )
      }
    />
  )
}

export const doc: CompositeDoc = {
  slug: 'qr-code',
  name: 'QRCode',
  group: 'Data display',
  description: 'A QR code as crisp SVG on a light plate (scanners need dark on light, in dark mode too), with a logo in the middle, error-correction level and expired / loading / scanned states. `qrToDataUrl()` makes a PNG for downloads.',
  covers: ['AntD QRCode', 'qrcode.react', 'Mantine QR code examples', '2FA setup, device sign-in, payment links'],
  builtFrom: ['qrcode (encoder)', 'Button (in demos)', 'theme --white / --black'],
  props: [
    {
      component: 'QRCode',
      rows: [
        { name: 'value', type: 'string', description: 'Text or URL to encode.' },
        { name: 'size', type: 'number', default: '160', description: 'Side in px.' },
        { name: 'level', type: '"L" | "M" | "Q" | "H"', default: '"M" ("H" with icon)', description: 'Error correction: more survives damage and logos.' },
        { name: 'icon', type: 'ReactNode', description: 'Logo in the middle.' },
        { name: 'bordered', type: 'boolean', default: 'true', description: 'Rounded frame.' },
        { name: 'status / statusContent', type: '"active" | "expired" | "loading" | "scanned" / ReactNode', default: '"active"', description: 'Dims the code with a message and an action.' },
        { name: 'label', type: 'string', description: 'Image name; default "QR code: {value}".' },
        { name: 'qrToDataUrl(value, { size, level })', type: 'Promise<string>', description: 'PNG data URL.' },
      ],
    },
  ],
  a11y: ['An image named with what it encodes; always show the link or code as text next to it for people who cannot scan.', 'Status changes are announced (role="status").'],
  demos: [
    {
      title: 'Link with a logo',
      Demo: () => (
        <div className="flex items-center gap-4">
          <QRCode value="https://acme.dev/invite/7Hq2" icon={<Thunderbolt />} />
          <div className="flex flex-col gap-2 text-sm">
            <span>Scan to join the workspace, or open</span>
            <code className="text-xs">acme.dev/invite/7Hq2</code>
            <Button size="sm" variant="secondary" onPress={async () => window.open(await qrToDataUrl('https://acme.dev/invite/7Hq2'), '_blank')}>
              Open PNG
            </Button>
          </div>
        </div>
      ),
    },
    { title: 'Device sign-in that expires', Demo: Expiring },
    {
      title: 'Sizes and levels',
      Demo: () => (
        <div className="flex flex-wrap items-end gap-4">
          <QRCode value="otpauth://totp/Acme:mai@acme.io?secret=JBSWY3DPEHPK3PXP&issuer=Acme" size={120} level="L" />
          <QRCode value="otpauth://totp/Acme:mai@acme.io?secret=JBSWY3DPEHPK3PXP&issuer=Acme" size={120} level="H" bordered={false} />
          <QRCode value="https://acme.dev" size={80} status="scanned" />
        </div>
      ),
    },
  ],
}

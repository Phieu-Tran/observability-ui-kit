import { useState } from 'react'
import { Button, ScrollShadow, Tooltip } from '@heroui/react'
import { Check, Copy } from '@gravity-ui/icons'

export function CodeBlock({ code, label = 'Code' }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="relative rounded-xl bg-default/60">
      <Tooltip delay={300}>
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label={copied ? 'Copied' : `Copy ${label.toLowerCase()}`}
          className="absolute end-2 top-2 z-10"
          onPress={() => {
            void navigator.clipboard?.writeText(code)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          }}
        >
          {copied ? <Check /> : <Copy />}
        </Button>
        <Tooltip.Content>
          <p>{copied ? 'Copied' : 'Copy'}</p>
        </Tooltip.Content>
      </Tooltip>
      <ScrollShadow orientation="horizontal" className="max-h-[480px] overflow-auto">
        <pre className="p-4 pe-12 font-mono text-xs leading-5">
          <code>{code}</code>
        </pre>
      </ScrollShadow>
    </div>
  )
}

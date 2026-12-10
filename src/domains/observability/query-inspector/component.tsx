'use client'

import { Button, Chip, Popover } from '@heroui/react'
import { Code } from '@gravity-ui/icons'
import { CodeBlock } from '../../../composites/code-block/component'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export interface QueryInspectorProps extends DomProps {
  /** The query behind the panel: PromQL, LogQL, a Graylog search… */
  query: string
  /** What the panel shows, in one sentence. */
  help?: string
  language?: string
  /** Where the numbers come from right now, e.g. "mock" or "prometheus". */
  source?: string
  /** Names the button: "Query for Connections". */
  label?: string
}

/**
 * A small button on a panel that shows the query behind it, with copy (Grafana "Inspect › Query"): people can check the
 * number, paste it into Prometheus, and see whether the panel reads live data.
 */
export function QueryInspector({ query, help, language = 'promql', source, label: labelIn, ...rest }: QueryInspectorProps) {
  const { t } = useKitI18n()
  const label = labelIn ?? t('inspector.show')
  return (
    <Popover>
      <Button {...rest} isIconOnly size="sm" variant="ghost" aria-label={label} className="size-7 min-w-7 text-muted">
        <Code />
      </Button>
      <Popover.Content className="w-[min(36rem,calc(100vw-2rem))]">
        <Popover.Dialog className="flex flex-col gap-2">
          <Popover.Heading className="flex items-center gap-2 text-sm">
            {t('inspector.query')}
            {source && (
              <Chip size="sm" variant="soft" color={source === 'mock' ? 'default' : 'accent'}>
                {source}
              </Chip>
            )}
          </Popover.Heading>
          {help && <p className="text-xs text-muted">{help}</p>}
          <CodeBlock code={query} language={language} maxHeight={220} />
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  )
}

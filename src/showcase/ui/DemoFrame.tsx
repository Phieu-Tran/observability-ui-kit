import { Component, useEffect, useState, type ReactNode } from 'react'
import { Alert, Button, Card, Chip, Spinner } from '@heroui/react'
import { Code } from '@gravity-ui/icons'
import { CodeBlock } from '../../composites/code-block/component'
import { KitI18nProvider } from '../../composites/_i18n/i18n'

class DemoBoundary extends Component<{ children: ReactNode; name: string }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return (
        <Alert status="danger" data-testid="example-error">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Example “{this.props.name}” failed to render</Alert.Title>
            <Alert.Description>{this.state.error.message}</Alert.Description>
          </Alert.Content>
        </Alert>
      )
    }
    return this.props.children
  }
}

function Source({ load }: { load: () => Promise<string> }) {
  const [code, setCode] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    void load().then((c) => alive && setCode(c))
    return () => {
      alive = false
    }
  }, [load])
  return code === null ? <Spinner size="sm" /> : <CodeBlock code={code} language="tsx" />
}

export interface DemoFrameProps {
  id: string
  title: string
  description?: string
  chip?: string
  width: string
  dir: 'ltr' | 'rtl'
  /** Language of the preview (kit words, dates and numbers). */
  locale?: string
  /** Loads the source shown under "Show code". */
  loadCode?: () => Promise<string>
  children: ReactNode
}

/** One demo: title, live preview inside a resizable frame, optional source. */
export function DemoFrame({ id, title, description, chip, width, dir, locale, loadCode, children }: DemoFrameProps) {
  const [showCode, setShowCode] = useState(false)
  return (
    <Card id={id} className="scroll-mt-24" data-testid="example">
      <Card.Header className="flex-row items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <Card.Title className="text-base">{title}</Card.Title>
            {chip && (
              <Chip size="sm" variant="soft">
                {chip}
              </Chip>
            )}
          </div>
          {description && <Card.Description>{description}</Card.Description>}
        </div>
        {loadCode && (
          <Button size="sm" variant="ghost" aria-expanded={showCode} onPress={() => setShowCode((v) => !v)}>
            <Code />
            {showCode ? 'Hide code' : 'Show code'}
          </Button>
        )}
      </Card.Header>
      <Card.Content className="flex flex-col gap-4">
        <div className="overflow-x-auto rounded-xl border border-separator">
          <div dir={dir} lang={locale} className="mx-auto flex min-h-32 items-center justify-center p-6" style={{ maxWidth: width }}>
            <KitI18nProvider locale={locale}>
              <DemoBoundary name={title}>{children}</DemoBoundary>
            </KitI18nProvider>
          </div>
        </div>
        {showCode && loadCode && <Source load={loadCode} />}
      </Card.Content>
    </Card>
  )
}

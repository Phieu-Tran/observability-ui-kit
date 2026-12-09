import { Component, Suspense, lazy, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Alert, Button, Card, Chip, Spinner } from '@heroui/react'
import { Code } from '@gravity-ui/icons'
import { loadExample, loadSource, type ExampleMeta } from '../registry'
import { CodeBlock } from './CodeBlock'

class ExampleBoundary extends Component<{ children: ReactNode; name: string }, { error: Error | null }> {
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

function SourceView({ example }: { example: ExampleMeta }) {
  const [code, setCode] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    void loadSource(example).then((c) => alive && setCode(c))
    return () => {
      alive = false
    }
  }, [example])
  return code === null ? <Spinner size="sm" /> : <CodeBlock code={code} />
}

export function ExampleCard({ example, width, dir }: { example: ExampleMeta; width: string; dir: 'ltr' | 'rtl' }) {
  const Demo = useMemo(() => lazy(() => loadExample(example)), [example])
  const [showCode, setShowCode] = useState(false)
  return (
    <Card id={example.id} className="scroll-mt-24" data-testid="example">
      <Card.Header className="flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Card.Title className="text-base">{example.title}</Card.Title>
          {example.group === 'Customization' && (
            <Chip size="sm" variant="soft">
              {example.group}
            </Chip>
          )}
        </div>
        <Button size="sm" variant="ghost" aria-expanded={showCode} onPress={() => setShowCode((v) => !v)}>
          <Code />
          {showCode ? 'Hide code' : 'Show code'}
        </Button>
      </Card.Header>
      <Card.Content className="flex flex-col gap-4">
        <div className="overflow-x-auto rounded-xl border border-separator">
          <div
            dir={dir}
            className="mx-auto flex min-h-32 items-center justify-center p-6"
            style={{ maxWidth: width }}
          >
            <ExampleBoundary name={example.title}>
              <Suspense fallback={<Spinner size="sm" />}>
                <Demo />
              </Suspense>
            </ExampleBoundary>
          </div>
        </div>
        {showCode && <SourceView example={example} />}
      </Card.Content>
    </Card>
  )
}

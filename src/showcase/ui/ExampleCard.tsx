import { Suspense, lazy, useCallback, useMemo } from 'react'
import { Spinner } from '@heroui/react'
import { loadExample, loadSource, type ExampleMeta } from '../registry'
import { DemoFrame } from './DemoFrame'

/** A HeroUI doc example, loaded on demand, with its verbatim source. */
export function ExampleCard({ example, width, dir, locale }: { example: ExampleMeta; width: string; dir: 'ltr' | 'rtl'; locale?: string }) {
  const Demo = useMemo(() => lazy(() => loadExample(example)), [example])
  const load = useCallback(() => loadSource(example), [example])
  return (
    <DemoFrame id={example.id} title={example.title} chip={example.group === 'Customization' ? 'Customization' : undefined} width={width} dir={dir} locale={locale} loadCode={load}>
      <Suspense fallback={<Spinner size="sm" />}>
        <Demo />
      </Suspense>
    </DemoFrame>
  )
}

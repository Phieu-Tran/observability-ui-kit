import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { Chip, Separator, Tabs } from '@heroui/react'
import { AppShell } from '../AppShell'
import { findPrimitive } from '../registry'
import { ApiTables } from '../ui/ApiTables'
import { CodeBlock } from '../../composites/code-block/component'
import { ExampleCard } from '../ui/ExampleCard'
import { Markdown } from '../ui/Markdown'
import { QualityPanel } from '../ui/QualityPanel'
import { ExternalLink } from '../ui/ExternalLink'
import { PreviewBar, widthValue } from '../ui/PreviewBar'
import { NotFound } from './NotFound'

export function PrimitivePage() {
  const { slug } = useParams()
  const { hash } = useLocation()
  const p = findPrimitive(slug)
  const [width, setWidth] = useState<string>('full')
  const [dir, setDir] = useState<'ltr' | 'rtl'>('ltr')
  const [locale, setLocale] = useState('en-US')

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [slug, hash])

  if (!p) return <NotFound />
  const wv = widthValue(width)

  return (
    <AppShell crumbs={[{ label: 'Primitives', to: '/kit' }, { label: p.category }, { label: p.title }]}>
      <div className="flex flex-col gap-8">
        {/* 1. Header */}
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-semibold">{p.title}</h1>
            <Chip size="sm" variant="soft">
              {p.category}
            </Chip>
            <Chip size="sm" variant="soft" color="success">
              HeroUI primitive
            </Chip>
          </div>
          <p className="max-w-3xl text-muted">{p.description}</p>
          <div className="flex flex-wrap gap-4">
            <ExternalLink href={p.docsUrl}>HeroUI docs</ExternalLink>
            <ExternalLink href={p.sourceUrl}>Source</ExternalLink>
            <ExternalLink href={p.ariaUrl}>React Aria</ExternalLink>
          </div>
          {p.stylesPath && <p className="font-mono text-xs text-muted">Styles: {p.stylesPath}</p>}
        </header>

        {/* 2. Preview frame controls */}
        <PreviewBar width={width} setWidth={setWidth} dir={dir} setDir={setDir} locale={locale} setLocale={setLocale} note={`${p.examples.length} examples · theme switch in the header`} />

        <Tabs defaultSelectedKey="examples">
          <Tabs.ListContainer>
            <Tabs.List aria-label={`${p.title} sections`}>
              <Tabs.Tab id="examples">
                Examples ({p.examples.length})
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="props">
                Props
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="a11y">
                Accessibility
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="quality">
                Quality
                <Tabs.Indicator />
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.ListContainer>

          {/* 3. Examples */}
          <Tabs.Panel id="examples" className="flex flex-col gap-6 pt-6">
            {p.examples.map((ex) => (
              <ExampleCard key={ex.id} example={ex} width={wv} dir={dir} locale={locale} />
            ))}
          </Tabs.Panel>

          {/* 4. Props */}
          <Tabs.Panel id="props" className="pt-6">
            <ApiTables tables={p.api} />
          </Tabs.Panel>

          {/* 5. Accessibility + anatomy */}
          <Tabs.Panel id="a11y" className="flex flex-col gap-6 pt-6">
            {p.accessibility ? (
              <Markdown source={p.accessibility} />
            ) : (
              <p className="text-sm">
                {p.title} is built on React Aria, which provides keyboard interaction, focus management and ARIA semantics.
                See the React Aria page for the full keyboard map.
              </p>
            )}
            <ExternalLink href={p.ariaUrl}>React Aria accessibility reference</ExternalLink>
            {p.anatomy && (
              <>
                <Separator />
                <h3 className="font-semibold">Anatomy</h3>
                <CodeBlock code={p.anatomy} title="Anatomy" language="tsx" />
              </>
            )}
          </Tabs.Panel>

          {/* 6. Quality */}
          <Tabs.Panel id="quality" className="pt-6">
            <QualityPanel qualityKey={p.slug} examples={p.examples.length} />
          </Tabs.Panel>
        </Tabs>
      </div>
    </AppShell>
  )
}

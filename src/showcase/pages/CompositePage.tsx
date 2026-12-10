import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { Chip, Separator, Table, Tabs } from '@heroui/react'
import { CodeBlock } from '../../composites/code-block/component'
import { AppShell } from '../AppShell'
import { blockImportPath, findBlock, loadBlockDocSource, loadBlockSource } from '../blocks'
import { findComposite, importPath, loadComponentSource, loadDocSource } from '../composites'
import { DemoFrame } from '../ui/DemoFrame'
import { Inline } from '../ui/Markdown'
import { PreviewBar, widthValue } from '../ui/PreviewBar'
import { QualityPanel } from '../ui/QualityPanel'
import { NotFound } from './NotFound'

// Interaction tests import each component they cover; demo renders are covered for all.
const testSources = import.meta.glob<string>(['../../composites/*.test.tsx', '../../domains/*/*.test.tsx', '../../blocks/*.test.tsx'], { query: '?raw', import: 'default', eager: true })
const tested = (slug: string) => Object.values(testSources).some((src) => src.includes(`./${slug}/component'`))

/** Layer 2 (composites, domain packs) and layer 3 (blocks) share this page. */
const LAYERS = {
  composite: { find: findComposite, importPath, loadSource: loadComponentSource, loadDoc: loadDocSource, list: { label: 'Composites', to: '/kit/composites' }, chip: 'Kit composite' },
  block: { find: findBlock, importPath: blockImportPath, loadSource: loadBlockSource, loadDoc: loadBlockDocSource, list: { label: 'Blocks', to: '/kit/blocks' }, chip: 'Kit block' },
}
export type DocKind = keyof typeof LAYERS

function SourceTab({ slug, kind }: { slug: string; kind: DocKind }) {
  const layer = LAYERS[kind]
  const [code, setCode] = useState<{ component: string; doc: string } | null>(null)
  useEffect(() => {
    void Promise.all([layer.loadSource(slug), layer.loadDoc(slug)]).then(([component, doc]) => setCode({ component, doc }))
  }, [slug, layer])
  if (!code) return null
  const dir = layer.importPath(slug).replace(/^@/, 'src').replace(/\/component$/, '')
  return (
    <div className="flex flex-col gap-4">
      <CodeBlock title={`${dir}/component.tsx`} language="tsx" code={code.component} showLineNumbers maxHeight={640} />
      <CodeBlock title={`${dir}/doc.tsx (demos)`} language="tsx" code={code.doc} maxHeight={480} />
    </div>
  )
}

export function CompositePage({ kind = 'composite' }: { kind?: DocKind }) {
  const { slug } = useParams()
  const { hash } = useLocation()
  const layer = LAYERS[kind]
  const c = layer.find(slug)
  const [width, setWidth] = useState('full')
  const [dir, setDir] = useState<'ltr' | 'rtl'>('ltr')
  const [locale, setLocale] = useState('en-US')

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [slug, hash])

  if (!c) return <NotFound />
  const hasTests = tested(c.slug)

  return (
    <AppShell crumbs={[layer.list, { label: c.group }, { label: c.name }]}>
      <div className="flex flex-col gap-8">
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-semibold">{c.name}</h1>
            <Chip size="sm" variant="soft">
              {c.group}
            </Chip>
            <Chip size="sm" variant="soft" color="accent">
              {layer.chip}
            </Chip>
          </div>
          <p className="max-w-3xl text-muted">{c.description}</p>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Covers:</span>
            {c.covers.map((x) => (
              <Chip key={x} size="sm" variant="secondary">
                {x}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Built from:</span>
            {c.builtFrom.map((x) => (
              <Chip key={x} size="sm" variant="soft">
                {x}
              </Chip>
            ))}
          </div>
          <p className="font-mono text-xs text-muted">import {'{ … }'} from '{layer.importPath(c.slug)}'</p>
        </header>

        <PreviewBar width={width} setWidth={setWidth} dir={dir} setDir={setDir} locale={locale} setLocale={setLocale} note={`${c.demos.length} demos · theme switch in the header`} />

        <Tabs defaultSelectedKey="examples">
          <Tabs.ListContainer>
            <Tabs.List aria-label={`${c.name} sections`}>
              <Tabs.Tab id="examples">
                Examples ({c.demos.length})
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
              <Tabs.Tab id="source">
                Source
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="quality">
                Quality
                <Tabs.Indicator />
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.ListContainer>

          <Tabs.Panel id="examples" className="flex flex-col gap-6 pt-6" data-demo-count={c.demos.length}>
            {c.demos.map((d, i) => (
              <DemoFrame key={d.title} id={`demo-${i + 1}`} title={d.title} description={d.description} width={widthValue(width)} dir={dir} locale={locale}>
                <d.Demo />
              </DemoFrame>
            ))}
          </Tabs.Panel>

          <Tabs.Panel id="props" className="flex flex-col gap-6 pt-6">
            {c.props.map((t) => (
              <section key={t.component} className="flex flex-col gap-2">
                <h4 className="font-mono text-sm font-semibold">{t.component}</h4>
                <Table variant="secondary">
                  <Table.ScrollContainer>
                    <Table.Content aria-label={`${t.component} props`} className="min-w-[640px]">
                      <Table.Header>
                        <Table.Column isRowHeader>Prop</Table.Column>
                        <Table.Column>Type</Table.Column>
                        <Table.Column>Default</Table.Column>
                        <Table.Column>Description</Table.Column>
                      </Table.Header>
                      <Table.Body>
                        {t.rows.map((r) => (
                          <Table.Row key={r.name}>
                            <Table.Cell className="font-mono text-xs">{r.name}</Table.Cell>
                            <Table.Cell className="font-mono text-xs">{r.type}</Table.Cell>
                            <Table.Cell className="font-mono text-xs">{r.default ?? '—'}</Table.Cell>
                            <Table.Cell className="text-xs">
                              <Inline text={r.description} />
                            </Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table.Content>
                  </Table.ScrollContainer>
                </Table>
              </section>
            ))}
          </Tabs.Panel>

          <Tabs.Panel id="a11y" className="flex flex-col gap-4 pt-6">
            <ul className="ms-5 list-disc space-y-1 text-sm">
              {c.a11y.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            <Separator />
            <p className="text-sm text-muted">Built on HeroUI primitives, so focus rings, keyboard handling and ARIA from React Aria carry over.</p>
          </Tabs.Panel>

          <Tabs.Panel id="source" className="pt-6">
            <SourceTab slug={c.slug} kind={kind} />
          </Tabs.Panel>

          <Tabs.Panel id="quality" className="pt-6">
            <QualityPanel qualityKey={`${kind}:${c.slug}`} examples={c.demos.length} hasTests={hasTests} />
          </Tabs.Panel>
        </Tabs>
      </div>
    </AppShell>
  )
}

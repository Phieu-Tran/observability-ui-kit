import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { Alert, Chip, Link, Separator, Surface, Tabs, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { ArrowUpRightFromSquare, CircleCheck, CircleDashed, CircleXmark } from '@gravity-ui/icons'
import { AppShell } from '../AppShell'
import { QUALITY_CRITERIA } from '../catalog'
import quality from '../quality.json'
import { findPrimitive, type PrimitiveMeta } from '../registry'
import { ApiTables } from '../ui/ApiTables'
import { CodeBlock } from '../ui/CodeBlock'
import { ExampleCard } from '../ui/ExampleCard'
import { Markdown } from '../ui/Markdown'
import { NotFound } from './NotFound'

const WIDTHS = [
  { id: 'full', label: 'Full', value: '100%' },
  { id: '1440', label: '1440', value: '1440px' },
  { id: '768', label: '768', value: '768px' },
  { id: '375', label: '375', value: '375px' },
] as const

interface SchemeResult {
  ok: boolean
  errors: string[]
  upstream?: string[]
  network?: number
}

interface QualityEntry {
  light?: SchemeResult
  dark?: SchemeResult
  axe?: { violations: number; ids: string[]; themeContrastNodes?: number }
  checkedAt?: string
}

function ExternalLink({ href, children }: { href?: string; children: string }) {
  if (!href) return null
  return (
    <Link href={href} target="_blank" rel="noreferrer" className="text-sm">
      {children}
      <ArrowUpRightFromSquare className="size-3" />
    </Link>
  )
}

function QualityPanel({ p }: { p: PrimitiveMeta }) {
  const q = (quality as Record<string, QualityEntry>)[p.slug]
  // Criteria the automated run can verify for a HeroUI primitive.
  const auto: Record<number, boolean | undefined> = {
    0: true, // a HeroUI component by definition
    1: q ? Boolean(q.light?.ok && q.dark?.ok) : undefined,
    2: p.examples.length > 0 ? true : undefined,
    3: q?.axe ? q.axe.violations === 0 : undefined,
    6: q ? Boolean(q.light && q.dark) : undefined,
    7: true,
    8: true,
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">
        {q?.checkedAt ? `Last automated check: ${new Date(q.checkedAt).toLocaleString()}` : 'Not yet checked by the automated run (npm run e2e).'}
      </p>
      <ul className="flex flex-col gap-2">
        {QUALITY_CRITERIA.map((c, i) => {
          const v = auto[i]
          return (
            <li key={c} className="flex items-center gap-2 text-sm">
              {v === true ? (
                <CircleCheck className="size-4 text-success" aria-label="Pass" />
              ) : v === false ? (
                <CircleXmark className="size-4 text-danger" aria-label="Fail" />
              ) : (
                <CircleDashed className="size-4 text-muted" aria-label="Not checked" />
              )}
              <span>{c}</span>
            </li>
          )
        })}
      </ul>
      {q?.axe && q.axe.violations > 0 && (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>axe: {q.axe.ids.join(', ')}</Alert.Title>
            <Alert.Description>Found inside the official doc examples on this page.</Alert.Description>
          </Alert.Content>
        </Alert>
      )}
      {[...(q?.light?.errors ?? []), ...(q?.dark?.errors ?? [])].slice(0, 5).map((e) => (
        <p key={e} className="font-mono text-xs text-danger">
          {e}
        </p>
      ))}
      {Boolean(q?.light?.upstream?.length) && (
        <Alert status="warning">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Upstream doc example warning</Alert.Title>
            <Alert.Description>
              React warns on an example copied verbatim from the HeroUI docs: {q!.light!.upstream![0].slice(0, 140)}…
            </Alert.Description>
          </Alert.Content>
        </Alert>
      )}
      {Boolean(q?.axe?.themeContrastNodes) && (
        <Alert>
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Default theme contrast</Alert.Title>
            <Alert.Description>
              {q!.axe!.themeContrastNodes} elements use HeroUI’s default muted / soft tokens, which measure 4.0–4.46:1, just under WCAG AA 4.5:1.
              The kit keeps the default theme as required; see Getting started.
            </Alert.Description>
          </Alert.Content>
        </Alert>
      )}
    </div>
  )
}

export function PrimitivePage() {
  const { slug } = useParams()
  const { hash } = useLocation()
  const p = findPrimitive(slug)
  const [width, setWidth] = useState<string>('full')
  const [dir, setDir] = useState<'ltr' | 'rtl'>('ltr')

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [slug, hash])

  if (!p) return <NotFound />
  const widthValue = WIDTHS.find((w) => w.id === width)!.value

  return (
    <AppShell crumbs={[{ label: 'Primitives', to: '/' }, { label: p.category }, { label: p.title }]}>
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
        <Surface variant="secondary" className="flex flex-wrap items-center gap-4 rounded-2xl p-4">
            <span className="text-sm font-medium">Preview</span>
            <ToggleButtonGroup
              aria-label="Preview width"
              size="sm"
              selectionMode="single"
              disallowEmptySelection
              selectedKeys={[width]}
              onSelectionChange={(k) => setWidth(String([...k][0] ?? 'full'))}
            >
              {WIDTHS.map((w, i) => (
                <ToggleButton key={w.id} id={w.id}>
                  {i > 0 && <ToggleButtonGroup.Separator />}
                  {w.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <ToggleButtonGroup
              aria-label="Text direction"
              size="sm"
              selectionMode="single"
              disallowEmptySelection
              selectedKeys={[dir]}
              onSelectionChange={(k) => setDir(([...k][0] as 'ltr' | 'rtl') ?? 'ltr')}
            >
              <ToggleButton id="ltr">LTR</ToggleButton>
              <ToggleButton id="rtl">
                <ToggleButtonGroup.Separator />
                RTL
              </ToggleButton>
            </ToggleButtonGroup>
            <span className="text-sm text-muted">
              {p.examples.length} examples · theme switch in the header
            </span>
        </Surface>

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
              <ExampleCard key={ex.id} example={ex} width={widthValue} dir={dir} />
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
                <CodeBlock code={p.anatomy} label="Anatomy" />
              </>
            )}
          </Tabs.Panel>

          {/* 6. Quality */}
          <Tabs.Panel id="quality" className="pt-6">
            <QualityPanel p={p} />
          </Tabs.Panel>
        </Tabs>
      </div>
    </AppShell>
  )
}

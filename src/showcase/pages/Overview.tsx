import { Card, Chip, Link, ProgressBar, Label, Table } from '@heroui/react'
import { AppShell } from '../AppShell'
import { blocks, composites, observability, templates } from '../catalog'
import { exampleTotal, primitivesByCategory, primitives } from '../registry'

const layers = [
  { name: 'Layer 1 · Primitives', to: '/kit', done: primitives.length, total: primitives.length, note: `${exampleTotal} examples from the official docs` },
  { name: 'Layer 2 · Composites', to: '/kit/composites', done: composites.filter((c) => c.status === 'done').length, total: composites.length, note: `+ ${observability.length} observability components` },
  { name: 'Layer 3 · Blocks', to: '/kit/blocks', done: blocks.filter((c) => c.status === 'done').length, total: blocks.length, note: 'Reusable page sections' },
  { name: 'Layer 4 · Templates', to: '/kit/templates', done: templates.filter((c) => c.status === 'done').length, total: templates.length, note: '9 page packs' },
]

export function Overview() {
  return (
    <AppShell crumbs={[{ label: 'Overview' }]}>
      <div className="flex flex-col gap-8">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold">Observability UI Kit</h1>
          <p className="max-w-3xl text-muted">
            A general-purpose UI kit built only from HeroUI v3 with its default theme. Every HeroUI component has its own page with all
            official examples, props and accessibility notes. Composites, blocks and templates are added layer by layer.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {layers.map((l) => (
            <Card key={l.name}>
              <Card.Header>
                <Card.Description>{l.name}</Card.Description>
                <Card.Title className="text-2xl tabular-nums">
                  {l.done} / {l.total}
                </Card.Title>
              </Card.Header>
              <Card.Content className="flex flex-col gap-2">
                <ProgressBar aria-label={`${l.name} progress`} size="sm" value={l.done} maxValue={l.total} color={l.done === l.total ? 'success' : 'accent'}>
                  <Label className="sr-only">{l.name}</Label>
                  <ProgressBar.Track>
                    <ProgressBar.Fill />
                  </ProgressBar.Track>
                </ProgressBar>
                <p className="text-xs text-muted">{l.note}</p>
                {l.to !== '/kit' && (
                  <Link href={l.to} className="text-sm">
                    See list
                  </Link>
                )}
              </Card.Content>
            </Card>
          ))}
        </div>

        <section className="flex flex-col gap-3" aria-labelledby="all-primitives">
          <h2 id="all-primitives" className="text-xl font-semibold">
            All {primitives.length} HeroUI components
          </h2>
          <Table>
            <Table.ScrollContainer>
              <Table.Content aria-label="HeroUI components" className="min-w-[560px]">
                <Table.Header>
                  <Table.Column isRowHeader>Component</Table.Column>
                  <Table.Column>Category</Table.Column>
                  <Table.Column>Examples</Table.Column>
                  <Table.Column>Props tables</Table.Column>
                  <Table.Column>Status</Table.Column>
                </Table.Header>
                <Table.Body>
                  {primitivesByCategory.flatMap(({ items }) =>
                    items.map((p) => (
                      <Table.Row key={p.slug} id={p.slug}>
                        <Table.Cell>
                          <Link href={`/kit/primitives/${p.slug}`}>{p.title}</Link>
                        </Table.Cell>
                        <Table.Cell>{p.category}</Table.Cell>
                        <Table.Cell className="tabular-nums">{p.examples.length}</Table.Cell>
                        <Table.Cell className="tabular-nums">{p.api.length}</Table.Cell>
                        <Table.Cell>
                          <Chip size="sm" variant="soft" color="success">
                            Showcased
                          </Chip>
                        </Table.Cell>
                      </Table.Row>
                    )),
                  )}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </section>
      </div>
    </AppShell>
  )
}

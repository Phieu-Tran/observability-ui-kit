import { Alert, Chip, Link, Table } from '@heroui/react'
import { AppShell } from '../AppShell'
import type { CatalogItem } from '../catalog'

export function LayerList({ title, intro, items }: { title: string; intro: string; items: CatalogItem[] }) {
  const done = items.filter((i) => i.status === 'done').length
  return (
    <AppShell crumbs={[{ label: 'Overview', to: '/kit' }, { label: title }]}>
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="max-w-3xl text-muted">{intro}</p>
        </header>
        <Alert status="accent">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>
              {done} of {items.length} built
            </Alert.Title>
            <Alert.Description>Items move to “Built” with their own showcase page as each phase of the roadmap ships.</Alert.Description>
          </Alert.Content>
        </Alert>
        <Table>
          <Table.ScrollContainer>
            <Table.Content aria-label={`${title} list`} className="min-w-[480px]">
              <Table.Header>
                <Table.Column isRowHeader>Name</Table.Column>
                <Table.Column>Group</Table.Column>
                <Table.Column>Status</Table.Column>
              </Table.Header>
              <Table.Body>
                {items.map((i) => (
                  <Table.Row key={i.group + i.name} id={i.group + i.name}>
                    <Table.Cell>{i.to ? <Link href={i.to}>{i.name}</Link> : i.name}</Table.Cell>
                    <Table.Cell>{i.group}</Table.Cell>
                    <Table.Cell>
                      <Chip size="sm" variant="soft" color={i.status === 'done' ? 'success' : 'default'}>
                        {i.status === 'done' ? 'Built' : 'Planned'}
                      </Chip>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>
      </div>
    </AppShell>
  )
}

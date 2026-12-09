import { Table } from '@heroui/react'
import type { ApiTable } from '../registry'
import { Inline } from './Markdown'

export function ApiTables({ tables }: { tables: ApiTable[] }) {
  if (!tables.length) return <p className="text-sm text-muted">No API table in the docs for this component.</p>
  return (
    <div className="flex flex-col gap-6">
      {tables.map((t) => (
        <section key={t.name} className="flex flex-col gap-2" aria-label={`${t.name} props`}>
          <h4 className="font-mono text-sm font-semibold">{t.name}</h4>
          {t.intro && (
            <p className="text-sm text-muted">
              <Inline text={t.intro} />
            </p>
          )}
          <Table variant="secondary">
            <Table.ScrollContainer>
              <Table.Content aria-label={`${t.name} props`} className="min-w-[640px]">
                <Table.Header>
                  {t.head.map((h, i) => (
                    <Table.Column key={h + i} isRowHeader={i === 0}>
                      {h}
                    </Table.Column>
                  ))}
                </Table.Header>
                <Table.Body>
                  {t.rows.map((r, i) => (
                    <Table.Row key={i}>
                      {t.head.map((_, j) => (
                        <Table.Cell key={j} className="align-top text-xs">
                          <Inline text={r[j] ?? ''} />
                        </Table.Cell>
                      ))}
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </section>
      ))}
    </div>
  )
}

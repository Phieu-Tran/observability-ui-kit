import { useState } from 'react'
import { Card, Label, Meter, Table, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { DonutChart } from '../../../composites/donut-chart/component'
import { Statistic } from '../../../composites/statistic/component'
import { PageHeader } from '../../blocks/PageHeader'
import { hosts } from '../../data/telemetry'
import { AppLayout } from '../../layout/AppLayout'

const tone = (v: number) => (v >= 85 ? 'danger' : v >= 70 ? 'warning' : 'success')

function Gauge({ label, value }: { label: string; value: number }) {
  return (
    <Meter aria-label={label} size="sm" value={value} color={tone(value)} className="w-28">
      <Meter.Output className="text-xs" />
      <Meter.Track>
        <Meter.Fill />
      </Meter.Track>
    </Meter>
  )
}

/** Infrastructure: fleet summary, pods by zone, per-host CPU/memory/disk meters. */
export function Hosts() {
  const [zone, setZone] = useState('all')
  const zones = [...new Set(hosts.map((h) => h.zone))]
  const list = hosts.filter((h) => zone === 'all' || h.zone === zone)
  const avg = (k: 'cpu' | 'mem' | 'disk') => Math.round(list.reduce((a, h) => a + h[k], 0) / list.length)
  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Hosts' }]}>
      <PageHeader
        pretitle="Infrastructure"
        title="Hosts"
        description={`${list.length} nodes · ${list.reduce((a, h) => a + h.pods, 0)} pods`}
        actions={
          <ToggleButtonGroup aria-label="Zone" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[zone]} onSelectionChange={(k) => setZone(String([...k][0]))}>
            {['all', ...zones].map((z, i) => (
              <ToggleButton key={z} id={z}>
                {i > 0 && <ToggleButtonGroup.Separator />}
                {z === 'all' ? 'All zones' : z}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        }
      />
      <div className="grid gap-4 lg:grid-cols-4">
        {(['cpu', 'mem', 'disk'] as const).map((k) => (
          <Card key={k}>
            <Card.Content className="flex flex-col gap-3">
              <Statistic label={`Avg ${k === 'mem' ? 'memory' : k.toUpperCase()}`} value={avg(k)} suffix="%" size="sm" />
              <Meter aria-label={`Average ${k}`} value={avg(k)} color={tone(avg(k))}>
                <Label className="sr-only">{k}</Label>
                <Meter.Track>
                  <Meter.Fill />
                </Meter.Track>
              </Meter>
            </Card.Content>
          </Card>
        ))}
        <Card>
          <Card.Content>
            <DonutChart title="Pods by zone" size={110} thickness={14} segments={zones.map((z) => ({ id: z, label: z, value: hosts.filter((h) => h.zone === z).reduce((a, h) => a + h.pods, 0) }))} />
          </Card.Content>
        </Card>
      </div>
      <Card className="mt-4">
        <Card.Content>
          <Table variant="secondary">
            <Table.ScrollContainer>
              <Table.Content aria-label="Hosts" className="min-w-[680px]">
                <Table.Header>
                  <Table.Column isRowHeader>Host</Table.Column>
                  <Table.Column>Zone</Table.Column>
                  <Table.Column>CPU</Table.Column>
                  <Table.Column>Memory</Table.Column>
                  <Table.Column>Disk</Table.Column>
                  <Table.Column className="text-end">Pods</Table.Column>
                </Table.Header>
                <Table.Body>
                  {list.map((h) => (
                    <Table.Row key={h.id} id={h.id}>
                      <Table.Cell className="font-mono text-sm">{h.id}</Table.Cell>
                      <Table.Cell className="text-sm">{h.zone}</Table.Cell>
                      <Table.Cell>
                        <Gauge label={`${h.id} CPU`} value={h.cpu} />
                      </Table.Cell>
                      <Table.Cell>
                        <Gauge label={`${h.id} memory`} value={h.mem} />
                      </Table.Cell>
                      <Table.Cell>
                        <Gauge label={`${h.id} disk`} value={h.disk} />
                      </Table.Cell>
                      <Table.Cell className="text-end tabular-nums">{h.pods}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </Card.Content>
      </Card>
    </AppLayout>
  )
}

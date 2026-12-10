import { useState } from 'react'
import { Card, Meter, Table, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { DonutChart } from '../../../composites/donut-chart/component'
import { RadialGauge } from '../../../composites/radial-gauge/component'
import { Signal } from '../../../composites/signal/component'
import { PageHeader } from '../../../blocks/page-header/component'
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
          // Scrolls sideways on phones instead of pushing the page wider.
          <div className="max-w-full overflow-x-auto">
          <ToggleButtonGroup aria-label="Zone" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[zone]} onSelectionChange={(k) => setZone(String([...k][0]))}>
            {['all', ...zones].map((z, i) => (
              <ToggleButton key={z} id={z}>
                {i > 0 && <ToggleButtonGroup.Separator />}
                {z === 'all' ? 'All zones' : z}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          </div>
        }
      />
      <div className="grid gap-4 lg:grid-cols-4">
        {(['cpu', 'mem', 'disk'] as const).map((k) => (
          <Card key={k}>
            <Card.Header>
              <Card.Title>Avg {k === 'cpu' ? 'CPU' : k === 'mem' ? 'memory' : 'disk'}</Card.Title>
              <Card.Description>{zone === 'all' ? 'All zones' : zone} · {list.length} nodes</Card.Description>
            </Card.Header>
            <Card.Content className="flex items-center justify-center">
              <RadialGauge value={avg(k)} tone={tone(avg(k))} label={((n) => `${n} ${n === 1 ? "node" : "nodes"} at 70% or more`)(list.filter((h) => h[k] >= 70).length)} size={132} />
            </Card.Content>
          </Card>
        ))}
        <Card>
          <Card.Content>
            <DonutChart title="Pods by zone" size={132} thickness={16} segments={zones.map((z) => ({ id: z, label: z, value: hosts.filter((h) => h.zone === z).reduce((a, h) => a + h.pods, 0) }))} />
          </Card.Content>
        </Card>
      </div>
      <Card className="mt-4">
        <Card.Content>
          <Table variant="secondary">
            <Table.ScrollContainer>
              <Table.Content aria-label="Hosts" className="min-w-[820px]">
                <Table.Header>
                  <Table.Column isRowHeader>Host</Table.Column>
                  <Table.Column>Zone</Table.Column>
                  <Table.Column>CPU</Table.Column>
                  <Table.Column>Memory</Table.Column>
                  <Table.Column>Disk</Table.Column>
                  <Table.Column>Network</Table.Column>
                  <Table.Column className="text-end">Pods</Table.Column>
                </Table.Header>
                <Table.Body>
                  {list.map((h) => (
                    <Table.Row key={h.id} id={h.id}>
                      <Table.Cell className="font-mono text-sm whitespace-nowrap">{h.id}</Table.Cell>
                      <Table.Cell className="text-sm whitespace-nowrap">{h.zone}</Table.Cell>
                      <Table.Cell>
                        <Gauge label={`${h.id} CPU`} value={h.cpu} />
                      </Table.Cell>
                      <Table.Cell>
                        <Gauge label={`${h.id} memory`} value={h.mem} />
                      </Table.Cell>
                      <Table.Cell>
                        <Gauge label={`${h.id} disk`} value={h.disk} />
                      </Table.Cell>
                      <Table.Cell>
                        <Signal value={h.net} label={`${h.id} network`} showLabel size="sm" />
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

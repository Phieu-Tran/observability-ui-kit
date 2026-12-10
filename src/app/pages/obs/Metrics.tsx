import { useState } from 'react'
import type { Selection } from '@heroui/react'
import { Button, Card, Label, ListBox, Select, Tag, TagGroup, toast } from '@heroui/react'
import { Plus } from '@gravity-ui/icons'
import { TimeSeriesChart } from '../../../domains/observability/time-series-chart/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { TimeRangePicker, type Refresh } from '../../blocks/TimeRangePicker'
import type { DateRange } from '../../../composites/date-range-filter/component'
import { axis, RANGE_SPEC, serviceMetric, services, type TimeRange } from '../../data/telemetry'
import { AppLayout } from '../../layout/AppLayout'

const PANELS = [
  { id: 'rps', title: 'Throughput', unit: 'req/s', key: 'rps' as const, thresholds: [] },
  { id: 'errors', title: 'Error rate', unit: '%', key: 'errors' as const, thresholds: [{ value: 1, label: 'SLO 1%', level: 'warning' as const }] },
  {
    id: 'cpu',
    title: 'CPU',
    unit: '%',
    key: 'cpu' as const,
    thresholds: [
      { value: 70, label: 'warning 70%', level: 'warning' as const },
      { value: 90, label: 'critical 90%', level: 'critical' as const },
    ],
  },
  { id: 'mem', title: 'Memory', unit: '%', key: 'mem' as const, thresholds: [{ value: 85, label: 'critical 85%', level: 'critical' as const }] },
]

/** Metrics explorer: time range, service filter, group-by, a grid of panels with per-service series. */
export function Metrics() {
  const [range, setRange] = useState<TimeRange>('6h')
  const [custom, setCustom] = useState<DateRange | null>(null)
  const [refresh, setRefresh] = useState<Refresh>('off')
  const [picked, setPicked] = useState<Selection>(new Set(['api-gateway', 'checkout', 'auth']))
  const [groupBy, setGroupBy] = useState<string>('service')
  const ids = picked === 'all' ? services.map((s) => s.id) : [...picked].map(String)
  const chosen = services.filter((s) => ids.includes(s.id))
  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Metrics' }]}>
      <PageHeader
        pretitle="Observability"
        title="Metrics"
        description={`${RANGE_SPEC[range].title} · ${chosen.length} services`}
        actions={
          <>
            <TimeRangePicker value={range} onChange={setRange} refresh={refresh} onRefreshChange={setRefresh} custom={custom} onCustomChange={(r) => {
              setCustom(r)
              if (r) setRange('14d')
            }} />
            <Button size="sm" onPress={() => toast('Panel editor opens here')}>
              <Plus />
              Add panel
            </Button>
          </>
        }
      />
      <Card className="mb-4">
        <Card.Content className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <TagGroup aria-label="Services" selectionMode="multiple" selectedKeys={picked} onSelectionChange={(k) => (k === 'all' || k.size > 0) && setPicked(k)} className="flex min-w-0 flex-col items-start gap-2">
            <Label className="text-xs text-muted">Services · each keeps its own color</Label>
            <TagGroup.List className="flex flex-wrap justify-start gap-1.5">
              {services.map((s) => (
                <Tag key={s.id} id={s.id}>
                  {s.name}
                </Tag>
              ))}
            </TagGroup.List>
          </TagGroup>
          <Select value={groupBy} onChange={(k) => k && setGroupBy(String(k))} className="w-44">
            <Label>Group by</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {['service', 'region', 'version'].map((g) => (
                  <ListBox.Item key={g} id={g} textValue={g}>
                    {g}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
        </Card.Content>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        {PANELS.map((p) => (
          <Card key={p.id}>
            <Card.Content>
              <TimeSeriesChart
                title={p.title}
                description={`${p.unit} · drag to zoom`}
                height={220}
                mode={chosen.length <= 2 ? 'area' : 'line'}
                labels={axis(range)}
                thresholds={p.thresholds}
                formatValue={(v) => (p.unit === '%' ? `${v.toFixed(p.key === 'errors' ? 1 : 0)}%` : `${Math.round(v)}`)}
                onZoom={(a, b) => toast(`${p.title}: zoomed to ${a} – ${b}`)}
                series={chosen.map((s) => ({
                  id: s.id,
                  name: s.name,
                  slot: services.indexOf(s),
                  data: serviceMetric(s.id, p.key, range),
                }))}
              />
            </Card.Content>
          </Card>
        ))}
      </div>
    </AppLayout>
  )
}

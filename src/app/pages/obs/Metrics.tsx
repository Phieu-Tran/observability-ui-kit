import { useState } from 'react'
import type { Key, Selection } from '@heroui/react'
import { Button, Card, Label, ListBox, Modal, Select, Tag, TagGroup, toast } from '@heroui/react'
import { Plus } from '@gravity-ui/icons'
import { TimeSeriesChart } from '../../../domains/observability/time-series-chart/component'
import { BreakdownGrid } from '../../../domains/observability/breakdown-grid/component'
import { MetricPicker } from '../../../domains/observability/metric-picker/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { TimeRangePicker, type Refresh } from '../../blocks/TimeRangePicker'
import type { DateRange } from '../../../composites/date-range-filter/component'
import { anomalyScores, METRIC_CATALOG } from '../../data/infra'
import { axis, RANGE_SPEC, serviceMetric, services, type MetricKey, type TimeRange } from '../../data/telemetry'
import { AppLayout } from '../../layout/AppLayout'
import { Cardinality } from './metrics/Cardinality'

type Threshold = { value: number; label: string; level?: 'warning' | 'critical' }
interface Panel {
  id: string
  title: string
  unit: string
  key: MetricKey
  thresholds: Threshold[]
  anomalies?: boolean
}

const PANELS: Panel[] = [
  { id: 'rps', title: 'Throughput', unit: 'req/s', key: 'rps', thresholds: [], anomalies: true },
  { id: 'errors', title: 'Error rate', unit: '%', key: 'errors', thresholds: [{ value: 1, label: 'SLO 1%', level: 'warning' }], anomalies: true },
  {
    id: 'cpu',
    title: 'CPU',
    unit: '%',
    key: 'cpu',
    thresholds: [
      { value: 70, label: 'warning 70%', level: 'warning' },
      { value: 90, label: 'critical 90%', level: 'critical' },
    ],
  },
  { id: 'mem', title: 'Memory', unit: '%', key: 'mem', thresholds: [{ value: 85, label: 'critical 85%', level: 'critical' }] },
]

const REGIONS = [
  { id: 'ap-southeast-1', share: 0.45, slot: 0 },
  { id: 'eu-central-1', share: 0.35, slot: 2 },
  { id: 'us-east-1', share: 0.2, slot: 3 },
]
const AGG = { avg: 1, p95: 1.28, max: 1.6 } as const
type Agg = keyof typeof AGG

/** A metric name from the catalog mapped onto the demo series. */
const keyOf = (name: string): MetricKey => (/cpu/.test(name) ? 'cpu' : /memory/.test(name) ? 'mem' : /duration/.test(name) ? 'p95' : /error|attempt/.test(name) ? 'errors' : 'rps')

function MiniSelect<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <Select aria-label={label} value={value} onChange={(k: Key | null) => k && onChange(String(k) as T)} className="w-28">
      <Select.Trigger className="h-8 min-h-8 text-xs">
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {options.map((o) => (
            <ListBox.Item key={o} id={o} textValue={o}>
              {o}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  )
}

/** Metrics explorer: time range, service filter, panels with per-chart group by / aggregate and an anomaly ribbon, a queryless breakdown, and a metric picker to add panels. */
export function Metrics() {
  const [range, setRange] = useState<TimeRange>('6h')
  const [custom, setCustom] = useState<DateRange | null>(null)
  const [refresh, setRefresh] = useState<Refresh>('off')
  const [picked, setPicked] = useState<Selection>(new Set(['api-gateway', 'checkout', 'auth']))
  const [panels, setPanels] = useState<Panel[]>(PANELS)
  const [group, setGroup] = useState<Record<string, 'service' | 'region'>>({})
  const [agg, setAgg] = useState<Record<string, Agg>>({})
  const [breakdown, setBreakdown] = useState<MetricKey>('errors')
  const [adding, setAdding] = useState(false)
  const [metric, setMetric] = useState<string | null>(null)
  const ids = picked === 'all' ? services.map((s) => s.id) : [...picked].map(String)
  const chosen = services.filter((s) => ids.includes(s.id))

  const seriesFor = (p: Panel) => {
    const k = AGG[agg[p.id] ?? 'avg']
    const scale = (d: number[]) => d.map((v) => (p.unit === '%' ? Math.min(100, v * k) : v * k))
    if ((group[p.id] ?? 'service') === 'region') {
      const total = axis(range).map((_, i) => chosen.reduce((a, s) => a + serviceMetric(s.id, p.key, range)[i], 0) / (p.unit === '%' ? chosen.length || 1 : 1))
      return REGIONS.map((r, ri) => ({ id: r.id, name: r.id, slot: r.slot, data: scale(total.map((v, i) => (p.unit === '%' ? v * (0.9 + ri * 0.08) : v * r.share) * (1 + Math.sin(i / 5 + ri) * 0.04))) }))
    }
    return chosen.map((s) => ({ id: s.id, name: s.name, slot: services.indexOf(s), data: scale(serviceMetric(s.id, p.key, range)) }))
  }
  const fmt = (p: Panel) => (v: number) => (p.unit === '%' ? `${v.toFixed(p.key === 'errors' ? 1 : 0)}%` : p.unit === 'ms' ? `${Math.round(v)} ms` : `${Math.round(v)}`)

  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Metrics' }]}>
      <PageHeader
        pretitle="Observability"
        title="Metrics"
        description={`${RANGE_SPEC[range].title} · ${chosen.length} services`}
        actions={
          <>
            <TimeRangePicker
              value={range}
              onChange={setRange}
              refresh={refresh}
              onRefreshChange={setRefresh}
              custom={custom}
              onCustomChange={(r) => {
                setCustom(r)
                if (r) setRange('14d')
              }}
            />
            <Button size="sm" onPress={() => setAdding(true)}>
              <Plus />
              Add panel
            </Button>
          </>
        }
      />
      <Card className="mb-4">
        <Card.Content>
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
        </Card.Content>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        {panels.map((p) => {
          const series = seriesFor(p)
          const total = axis(range).map((_, i) => series.reduce((a, s) => a + s.data[i], 0))
          return (
            <Card key={p.id}>
              <Card.Content>
                <TimeSeriesChart
                  title={p.title}
                  description={`${p.unit} · drag to zoom`}
                  height={220}
                  mode={series.length <= 2 ? 'area' : 'line'}
                  labels={axis(range)}
                  thresholds={p.thresholds}
                  formatValue={fmt(p)}
                  onZoom={(a, b) => toast(`${p.title}: zoomed to ${a} – ${b}`)}
                  anomalies={p.anomalies ? anomalyScores(total) : undefined}
                  controls={
                    <>
                      <MiniSelect label={`${p.title} group by`} value={group[p.id] ?? 'service'} options={['service', 'region'] as const} onChange={(v) => setGroup((g) => ({ ...g, [p.id]: v }))} />
                      <MiniSelect label={`${p.title} aggregate`} value={agg[p.id] ?? 'avg'} options={['avg', 'p95', 'max'] as const} onChange={(v) => setAgg((g) => ({ ...g, [p.id]: v }))} />
                    </>
                  }
                  series={series}
                />
              </Card.Content>
            </Card>
          )
        })}
      </div>

      <Card className="mt-4">
        <Card.Header className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <Card.Title>Breakdown by service</Card.Title>
            <Card.Description>Every service at once, highest first · no query needed · filter to add it to the charts</Card.Description>
          </div>
          <MiniSelect label="Breakdown metric" value={breakdown} options={['errors', 'p95', 'rps', 'cpu', 'mem'] as const} onChange={setBreakdown} />
        </Card.Header>
        <Card.Content>
          <BreakdownGrid
            label="service"
            items={services.map((s, i) => ({ value: s.name, slot: i, data: serviceMetric(s.id, breakdown, range) }))}
            formatValue={(v) => (breakdown === 'errors' ? `${v.toFixed(1)}%` : breakdown === 'p95' ? `${Math.round(v)} ms` : breakdown === 'rps' ? `${Math.round(v)}/s` : `${Math.round(v)}%`)}
            onFilter={(name) => {
              const s = services.find((x) => x.name === name)
              if (!s) return
              setPicked((k) => new Set([...(k === 'all' ? services.map((x) => x.id) : [...k].map(String)), s.id]))
              toast(`${name} added to the charts`)
            }}
          />
        </Card.Content>
      </Card>

      <Cardinality />

      <Modal>
        <Modal.Backdrop isOpen={adding} onOpenChange={setAdding}>
          <Modal.Container size="lg">
            <Modal.Dialog>
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>Add a panel</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <MetricPicker metrics={METRIC_CATALOG} value={metric} onChange={setMetric} maxHeight={320} />
              </Modal.Body>
              <Modal.Footer>
                <Button slot="close" variant="secondary">
                  Cancel
                </Button>
                <Button
                  isDisabled={!metric}
                  onPress={() => {
                    if (!metric) return
                    const m = METRIC_CATALOG.find((x) => x.name === metric)!
                    const key = keyOf(metric)
                    setPanels((ps) => [...ps, { id: `${metric}-${ps.length}`, title: metric, unit: key === 'cpu' || key === 'mem' || key === 'errors' ? '%' : key === 'p95' ? 'ms' : (m.unit ?? ''), key, thresholds: [] }])
                    setAdding(false)
                    setMetric(null)
                  }}
                >
                  Add panel
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </AppLayout>
  )
}

'use client'

import { useId, useMemo, useState, type ReactNode } from 'react'
import { Button } from '@heroui/react'
import { Area, CartesianGrid, ComposedChart, Line, ReferenceArea, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowRotateLeft, ArrowUpFromLine, Gear, Sparkles, TriangleExclamation } from '@gravity-ui/icons'
import { ChartLegend } from '../../../composites/chart-legend/component'
import { ChartFrame, defaultFormat, seriesColor } from '../../../composites/_chart/core'
import { activeDot, areaCursor, gridProps, TooltipCard, useChartMotion, xAxisProps, yAxisProps } from '../../../composites/_chart/recharts'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export interface TimeSeries {
  id: string
  name: string
  data: number[]
  slot?: number
}

export interface TimeSeriesChartProps extends DomProps {
  series: TimeSeries[]
  /** One label per point (time). */
  labels: string[]
  title?: ReactNode
  description?: ReactNode
  /** Appended to values, e.g. "ms" or "%". */
  unit?: string
  height?: number
  /** Areas instead of lines; stacked when the series are parts of a total. */
  mode?: 'line' | 'area' | 'stacked'
  /**
   * Horizontal lines for SLOs or limits; warning is amber, critical red. `op` says which side breaks the rule ("<" for
   * free disk, Apdex, throughput floors; default ">"), `area` shades that side of the plot (the violation band).
   */
  thresholds?: Threshold[]
  /**
   * Shade the time windows where a visible series breaks a warning or critical threshold, and list them under the chart
   * ("10:05–10:20 above 500 ms"). The chart only draws where the rule is broken; whether that is an incident stays yours.
   */
  breaches?: boolean
  /** Called with the selected label range after a drag; the chart also zooms itself. */
  onZoom?: (from: string, to: string) => void
  /**
   * Drag selects a window instead of zooming (Netdata metric correlations, Honeycomb BubbleUp): the window stays
   * shaded and is reported as point indexes. Pass `selection` to control the shading, null to clear it.
   */
  onSelect?: (from: number, to: number) => void
  selection?: [number, number] | null
  formatValue?: (v: number) => string
  /** Changes on the time axis (Sentry releases, Coroot deploys): a vertical line, listed under the chart too. */
  markers?: ChartMarker[]
  /** Sample points that link to a trace (Grafana exemplars): a dot on the plot, listed under the chart as buttons. */
  exemplars?: Exemplar[]
  onExemplar?: (id: string) => void
  /** Anomaly score per point, 0–1 (Netdata anomaly rate): a thin ribbon above the plot, darker where it is higher. */
  anomalies?: number[]
  /** Controls in the chart header: group by, aggregate (Netdata NIDL dropdowns). */
  controls?: ReactNode
}

export interface Threshold {
  value: number
  label: string
  level?: 'warning' | 'critical'
  /** Which side breaks the rule: ">" (default) above the line, "<" below it. */
  op?: '>' | '>=' | '<' | '<='
  /** Shade the side that breaks the rule, from the line to the edge of the plot. */
  area?: boolean
}

/** True when `v` is on the breaking side of the threshold. */
export function breaks(v: number | null | undefined, t: Pick<Threshold, 'value' | 'op'>) {
  if (v === null || v === undefined || Number.isNaN(v)) return false
  switch (t.op ?? '>') {
    case '>': return v > t.value
    case '>=': return v >= t.value
    case '<': return v < t.value
    case '<=': return v <= t.value
  }
}

/** Runs of consecutive points that break the threshold, as [first, last] point indexes. */
export function breachWindows(data: (number | null | undefined)[], t: Pick<Threshold, 'value' | 'op'>) {
  const out: [number, number][] = []
  let start = -1
  data.forEach((v, i) => {
    const b = breaks(v, t)
    if (b && start < 0) start = i
    if (!b && start >= 0) {
      out.push([start, i - 1])
      start = -1
    }
  })
  if (start >= 0) out.push([start, data.length - 1])
  return out
}

const FAR = 1e15
const LEVEL_COLOR = { critical: 'var(--danger)', warning: 'var(--warning)' } as const

export interface ChartMarker {
  /** The label (time) it sits on. */
  at: string
  label: string
  kind?: 'deploy' | 'config' | 'incident'
}

export interface Exemplar {
  id: string
  at: string
  value: number
  /** "trace 9f3a31af". */
  label?: string
}

const MARK_ICON = { deploy: <ArrowUpFromLine />, config: <Gear />, incident: <TriangleExclamation /> } as const

/**
 * A metric chart for observability (Grafana time series panel): lines or areas, units, warning and critical
 * thresholds, a legend that toggles series, and drag across the plot to zoom into a time window.
 */
export function TimeSeriesChart({ series, labels, title, description, unit = '', height = 240, mode = 'line', thresholds = [], breaches, onZoom, onSelect, selection, formatValue, markers = [], exemplars = [], onExemplar, anomalies, controls, ...rest }: TimeSeriesChartProps) {
  const fmt = formatValue ?? ((v: number) => `${defaultFormat(Math.round(v * 10) / 10)}${unit ? ` ${unit}` : ''}`)
  const { t } = useKitI18n()
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [zoom, setZoom] = useState<[number, number] | null>(null)
  const [drag, setDrag] = useState<{ a: number; b: number } | null>(null)
  const motion = useChartMotion()
  const gid = useId().replace(/:/g, '')
  const [lo, hi] = zoom ?? [0, labels.length - 1]
  const slotOf = (s: TimeSeries) => s.slot ?? series.indexOf(s)
  const visible = series.filter((s) => !hidden.has(s.id))

  const rows = useMemo(
    () => labels.slice(lo, hi + 1).map((l, i) => Object.fromEntries([['label', l], ...series.map((s) => [s.id, s.data[lo + i]])])),
    [labels, series, lo, hi],
  )
  const indexOf = (label: unknown) => labels.indexOf(String(label))

  // Windows where a visible series breaks a warning / critical rule, inside the zoomed range; critical wins an overlap.
  const breachList = useMemo(() => {
    if (!breaches) return []
    const list: { from: number; to: number; level: 'warning' | 'critical'; text: string }[] = []
    for (const th of thresholds.filter((x) => x.level)) {
      for (const s of series.filter((x) => !hidden.has(x.id))) {
        for (const [a, b] of breachWindows(s.data, th)) {
          const from = Math.max(a, lo)
          const to = Math.min(b, hi)
          if (from > to) continue
          list.push({ from, to, level: th.level!, text: `${s.name} ${th.op ?? '>'} ${th.label}` })
        }
      }
    }
    return list.sort((x, y) => x.from - y.from || (x.level === 'critical' ? -1 : 1))
  }, [breaches, thresholds, series, hidden, lo, hi])

  const finish = () => {
    if (drag && Math.abs(drag.b - drag.a) >= 2) {
      const a = Math.min(drag.a, drag.b)
      const b = Math.max(drag.a, drag.b)
      if (onSelect) onSelect(a, b)
      else {
        setZoom([a, b])
        onZoom?.(labels[a], labels[b])
      }
    }
    setDrag(null)
  }

  return (
    <ChartFrame {...rest}
      title={title}
      description={description}
      table={{ columns: [t('ts.time'), ...series.map((s) => s.name)], rows: labels.slice(lo, hi + 1).map((l, i) => [l, ...series.map((s) => fmt(s.data[lo + i]))]) }}
      actions={
        zoom || controls ? (
          <span className="flex flex-wrap items-center gap-2">
            {controls}
            {zoom && (
              <Button size="sm" variant="ghost" onPress={() => setZoom(null)}>
                <ArrowRotateLeft />
                {t('ts.resetZoom')}
              </Button>
            )}
          </span>
        ) : undefined
      }
    >
      {anomalies && (
        <AnomalyRibbon scores={anomalies.slice(lo, hi + 1)} labels={labels.slice(lo, hi + 1)} />
      )}
      <div
        role="img"
        aria-label={t('ts.summary', { title: typeof title === 'string' ? title : t('ts.series'), series: visible.map((s) => s.name).join(', '), from: labels[lo], to: labels[hi] }) + (zoom ? t('ts.zoomed') : '')}
        className="w-full cursor-crosshair select-none"
        style={{ height }}
      >
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height }}>
          <ComposedChart
            data={rows}
            margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
            accessibilityLayer={false}
            onMouseDown={(s) => {
              const i = indexOf(s?.activeLabel)
              if (i >= 0) setDrag({ a: i, b: i })
            }}
            onMouseMove={(s) => {
              const i = indexOf(s?.activeLabel)
              if (drag && i >= 0) setDrag({ ...drag, b: i })
            }}
            onMouseUp={finish}
            onMouseLeave={() => setDrag(null)}
          >
            <defs>
              {series.map((s) => (
                <linearGradient key={s.id} id={`${gid}-${s.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={seriesColor(slotOf(s))} stopOpacity={mode === 'stacked' ? 0.5 : 0.28} />
                  <stop offset="95%" stopColor={seriesColor(slotOf(s))} stopOpacity={mode === 'stacked' ? 0.08 : 0.01} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="label" {...xAxisProps} />
            <YAxis {...yAxisProps} tickFormatter={(v: number) => fmt(v)} width={56} />
            <Tooltip cursor={areaCursor} content={(p) => <TooltipCard active={p.active && !drag} payload={p.payload} label={p.label} formatValue={fmt} showTotal={mode === 'stacked'} />} />
            {thresholds
              .filter((th) => th.area)
              .map((th) => {
                const below = th.op === '<' || th.op === '<='
                return (
                  <ReferenceArea
                    key={`area-${th.label}`}
                    // Far past the plot on the breaking side; the plot clips it (a missing y would not follow the direction).
                    y1={below ? -FAR : th.value}
                    y2={below ? th.value : FAR}
                    ifOverflow="hidden"
                    fill={th.level ? LEVEL_COLOR[th.level] : 'var(--foreground)'}
                    fillOpacity={th.level === 'critical' ? 0.1 : 0.07}
                    stroke="none"
                  />
                )
              })}
            {breachList.map((b, i) => (
              <ReferenceArea key={`breach-${i}`} x1={labels[b.from]} x2={labels[b.to]} fill={LEVEL_COLOR[b.level]} fillOpacity={0.08} stroke="none" ifOverflow="hidden" />
            ))}
            {thresholds.map((t) => (
              <ReferenceLine
                key={t.label}
                y={t.value}
                stroke={t.level === 'critical' ? 'var(--danger)' : t.level === 'warning' ? 'var(--warning)' : 'var(--foreground)'}
                strokeOpacity={t.level ? 0.8 : 0.45}
                strokeDasharray="6 4"
                label={{ value: t.label, position: 'insideTopRight', fill: 'var(--muted)', fontSize: 11 }}
              />
            ))}
            {visible.map((s) =>
              mode === 'line' ? (
                <Line key={s.id} dataKey={s.id} name={s.name} type="monotone" stroke={seriesColor(slotOf(s))} strokeWidth={2} dot={false} activeDot={{ ...activeDot, fill: seriesColor(slotOf(s)) }} {...motion} />
              ) : (
                <Area
                  key={s.id}
                  dataKey={s.id}
                  name={s.name}
                  type="monotone"
                  stackId={mode === 'stacked' ? 'a' : undefined}
                  stroke={seriesColor(slotOf(s))}
                  strokeWidth={2}
                  fill={`url(#${gid}-${s.id})`}
                  dot={false}
                  activeDot={{ ...activeDot, fill: seriesColor(slotOf(s)) }}
                  {...motion}
                />
              ),
            )}
            {markers
              .filter((m) => labels.indexOf(m.at) >= lo && labels.indexOf(m.at) <= hi)
              .map((m, i) => (
                <ReferenceLine
                  key={`${m.at}-${m.label}`}
                  x={m.at}
                  // Changes are context, not alarms: neutral unless they are an incident.
                  stroke={m.kind === 'incident' ? 'var(--danger)' : 'var(--foreground)'}
                  strokeOpacity={m.kind === 'incident' ? 0.7 : 0.35}
                  strokeDasharray="3 3"
                  // Alternate top and bottom so labels of close markers do not overlap.
                  label={{ value: m.label, position: i % 2 ? 'insideBottomLeft' : 'insideTopLeft', fill: 'var(--muted)', fontSize: 11 }}
                />
              ))}
            {exemplars
              .filter((e) => labels.indexOf(e.at) >= lo && labels.indexOf(e.at) <= hi)
              .map((e) => (
                <ReferenceDot key={e.id} x={e.at} y={e.value} r={4} fill="var(--surface)" stroke="var(--accent)" strokeWidth={2} style={{ cursor: onExemplar ? 'pointer' : undefined }} onClick={() => onExemplar?.(e.id)} />
              ))}
            {selection && !drag && <ReferenceArea x1={labels[selection[0]]} x2={labels[selection[1]]} fill="var(--accent)" fillOpacity={0.1} stroke="var(--accent)" strokeOpacity={0.5} strokeDasharray="4 3" />}
            {drag && drag.a !== drag.b && <ReferenceArea x1={labels[Math.min(drag.a, drag.b)]} x2={labels[Math.max(drag.a, drag.b)]} fill="var(--accent)" fillOpacity={0.12} stroke="var(--accent)" strokeOpacity={0.4} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      {breaches && (
        <p className="text-xs text-muted" aria-live="polite">
          {breachList.length
            ? t('ts.breaches', { list: breachList.map((b) => `${b.from === b.to ? labels[b.from] : `${labels[b.from]}–${labels[b.to]}`} ${b.text}`).join('; ') })
            : t('ts.noBreaches')}
        </p>
      )}
      {(markers.length > 0 || exemplars.length > 0) && (
        <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted" aria-label={t('ts.events')}>
          {markers.map((m) => (
            <li key={`${m.at}-${m.label}`} className={`flex items-center gap-1 [&>svg]:size-3.5 ${m.kind === 'incident' ? 'text-danger' : ''}`}>
              {MARK_ICON[m.kind ?? 'deploy']}
              <span className="text-foreground">{m.label}</span> at {m.at}
            </li>
          ))}
          {exemplars.map((e) => (
            <li key={e.id}>
              <Button size="sm" variant="ghost" className="h-6 gap-1 px-1.5 text-xs" isDisabled={!onExemplar} onPress={() => onExemplar?.(e.id)}>
                <Sparkles className="size-3.5 text-accent" />
                {e.label ?? e.id} · {fmt(e.value)} at {e.at}
              </Button>
            </li>
          ))}
        </ul>
      )}
      {series.length > 1 && (
        <ChartLegend
          shape="dot"
          items={series.map((s) => ({ id: s.id, name: s.name, color: seriesColor(slotOf(s)) }))}
          hidden={hidden}
          onToggle={(id) =>
            setHidden((h) => {
              const n = new Set(h)
              if (n.has(id)) n.delete(id)
              else if (series.length - n.size > 1) n.add(id)
              return n
            })
          }
        />
      )}
    </ChartFrame>
  )
}

/** Thin strip of cells over the plot; the spoken text names the windows above 0.5. */
function AnomalyRibbon({ scores, labels }: { scores: number[]; labels: string[] }) {
  const { t } = useKitI18n()
  const windows: string[] = []
  let start = -1
  scores.forEach((v, i) => {
    if (v >= 0.5 && start < 0) start = i
    if ((v < 0.5 || i === scores.length - 1) && start >= 0) {
      const end = v >= 0.5 ? i : i - 1
      windows.push(start === end ? labels[start] : `${labels[start]}–${labels[end]}`)
      start = -1
    }
  })
  return (
    <div className="flex items-center gap-2 ps-14 pe-2">
      <div className="flex h-1.5 flex-1 gap-px overflow-hidden rounded-full" aria-hidden>
        {scores.map((v, i) => (
          <span key={i} className="flex-1" style={{ background: v < 0.05 ? 'var(--default)' : `color-mix(in srgb, var(--warning) ${Math.round(25 + v * 75)}%, var(--default))` }} />
        ))}
      </div>
      <span className="text-[11px] text-muted">{windows.length ? t('ts.anomalies', { windows: windows.join(', ') }) : t('ts.noAnomalies')}</span>
    </div>
  )
}

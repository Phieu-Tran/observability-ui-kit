// A tiny Prometheus client for the demo app. Pages ask for named queries (src/app/data/exporters.ts); each query has the
// real PromQL for the exporter and a deterministic mock. Set VITE_PROMETHEUS_URL (e.g. "/prom", proxied to your
// Prometheus in vite.config.ts) and the same pages read live data from /api/v1/query and /api/v1/query_range.
import { useEffect, useState } from 'react'
import { NOW } from './seed'
import { RANGE_SPEC, type TimeRange } from './telemetry'

/** One series of an instant vector, as /api/v1/query returns it (value already parsed). */
export interface PromSample {
  metric: Record<string, string>
  value: number
}

/** One series of a range query, values aligned to the range's steps. */
export interface PromSeries {
  metric: Record<string, string>
  values: number[]
}

export interface PromQuery {
  id: string
  /** The PromQL the page runs against a real Prometheus. `$range` is replaced by the dashboard range (e.g. 1h). */
  promql: string
  /** What the panel shows, for the PromQL inspector. */
  help?: string
  mockInstant?: () => PromSample[]
  mockRange?: (points: number) => PromSeries[]
}

export interface PromResult<T> {
  data: T
  loading: boolean
  error?: string
  /** "mock" until VITE_PROMETHEUS_URL is set. */
  source: 'mock' | 'prometheus'
}

const BASE: string | undefined = import.meta.env?.VITE_PROMETHEUS_URL
const RANGE_TEXT: Record<TimeRange, string> = { '15m': '15m', '30m': '30m', '1h': '1h', '6h': '6h', '24h': '24h', '7d': '7d', '14d': '14d' }
export const withRange = (promql: string, range: TimeRange) => promql.replaceAll('$range', RANGE_TEXT[range])

async function get<T>(path: string, params: Record<string, string>): Promise<T> {
  const r = await fetch(`${BASE}${path}?${new URLSearchParams(params)}`)
  const body = await r.json()
  if (body.status !== 'success') throw new Error(body.error ?? `Prometheus ${r.status}`)
  return body.data as T
}

/** An instant query: mock data now, live data when VITE_PROMETHEUS_URL is set. */
export function useInstant(q: PromQuery, range: TimeRange = '1h'): PromResult<PromSample[]> {
  const [live, setLive] = useState<PromResult<PromSample[]> | null>(null)
  useEffect(() => {
    if (!BASE) return
    let off = false
    get<{ result: { metric: Record<string, string>; value: [number, string] }[] }>('/api/v1/query', { query: withRange(q.promql, range) })
      .then((d) => !off && setLive({ data: d.result.map((s) => ({ metric: s.metric, value: Number(s.value[1]) })), loading: false, source: 'prometheus' }))
      .catch((e) => !off && setLive({ data: [], loading: false, error: String(e.message ?? e), source: 'prometheus' }))
    return () => {
      off = true
    }
  }, [q.promql, range])
  if (!BASE) return { data: q.mockInstant?.() ?? [], loading: false, source: 'mock' }
  return live ?? { data: [], loading: true, source: 'prometheus' }
}

/** A range query over the dashboard range, one value per step. */
export function useRange(q: PromQuery, range: TimeRange): PromResult<PromSeries[]> {
  const spec = RANGE_SPEC[range]
  const [live, setLive] = useState<PromResult<PromSeries[]> | null>(null)
  useEffect(() => {
    if (!BASE) return
    let off = false
    const end = Math.floor(Date.now() / 1000)
    const step = spec.stepMin * 60
    get<{ result: { metric: Record<string, string>; values: [number, string][] }[] }>('/api/v1/query_range', {
      query: withRange(q.promql, range),
      start: String(end - step * (spec.points - 1)),
      end: String(end),
      step: String(step),
    })
      .then((d) => !off && setLive({ data: d.result.map((s) => ({ metric: s.metric, values: s.values.map((v) => Number(v[1])) })), loading: false, source: 'prometheus' }))
      .catch((e) => !off && setLive({ data: [], loading: false, error: String(e.message ?? e), source: 'prometheus' }))
    return () => {
      off = true
    }
  }, [q.promql, range, spec.points, spec.stepMin])
  if (!BASE) return { data: q.mockRange?.(spec.points) ?? [], loading: false, source: 'mock' }
  return live ?? { data: [], loading: true, source: 'prometheus' }
}

/** Value of the sample whose labels match, or undefined. */
export const pick = (samples: PromSample[], match: Record<string, string>) => samples.find((s) => Object.entries(match).every(([k, v]) => s.metric[k] === v))?.value

/** Seconds since the demo's "now", for exporter timestamps such as probe_ssl_earliest_cert_expiry. */
export const nowSeconds = () => Math.floor(NOW.getTime() / 1000)

/** One scrape target as /api/v1/targets reports it (Prometheus 3 "Target health"). */
export interface ScrapeTarget {
  job: string
  instance: string
  health: 'up' | 'down' | 'unknown'
  /** Seconds since the last scrape. */
  lastScrapeAgo: number
  /** Seconds the last scrape took. */
  lastScrapeDuration: number
  lastError: string
  scrapeInterval: string
}

/** Every active scrape target with its last scrape and last error. */
export function useTargets(mock: () => ScrapeTarget[]): PromResult<ScrapeTarget[]> {
  const [live, setLive] = useState<PromResult<ScrapeTarget[]> | null>(null)
  useEffect(() => {
    if (!BASE) return
    let off = false
    type Raw = { labels: Record<string, string>; health: ScrapeTarget['health']; lastScrape: string; lastScrapeDuration: number; lastError: string; scrapeInterval: string }
    get<{ activeTargets: Raw[] }>('/api/v1/targets', { state: 'active' })
      .then(
        (d) =>
          !off &&
          setLive({
            data: d.activeTargets.map((t) => ({ job: t.labels.job, instance: t.labels.instance, health: t.health, lastScrapeAgo: Math.max(0, (Date.now() - new Date(t.lastScrape).getTime()) / 1000), lastScrapeDuration: t.lastScrapeDuration, lastError: t.lastError, scrapeInterval: t.scrapeInterval })),
            loading: false,
            source: 'prometheus',
          }),
      )
      .catch((e) => !off && setLive({ data: [], loading: false, error: String(e.message ?? e), source: 'prometheus' }))
    return () => {
      off = true
    }
  }, [])
  if (!BASE) return { data: mock(), loading: false, source: 'mock' }
  return live ?? { data: [], loading: true, source: 'prometheus' }
}

/** Several range queries at once (one series each), e.g. every signal of a host for metric correlations. */
export function useRangeMany(qs: PromQuery[], range: TimeRange): PromResult<number[][]> {
  const spec = RANGE_SPEC[range]
  const key = qs.map((q) => q.promql).join('|')
  const [live, setLive] = useState<PromResult<number[][]> | null>(null)
  useEffect(() => {
    if (!BASE) return
    let off = false
    const end = Math.floor(Date.now() / 1000)
    const step = spec.stepMin * 60
    Promise.all(
      qs.map((q) =>
        get<{ result: { values: [number, string][] }[] }>('/api/v1/query_range', { query: withRange(q.promql, range), start: String(end - step * (spec.points - 1)), end: String(end), step: String(step) }).then(
          (d) => d.result[0]?.values.map((v) => Number(v[1])) ?? [],
        ),
      ),
    )
      .then((data) => !off && setLive({ data, loading: false, source: 'prometheus' }))
      .catch((e) => !off && setLive({ data: [], loading: false, error: String(e.message ?? e), source: 'prometheus' }))
    return () => {
      off = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, range])
  if (!BASE) return { data: qs.map((q) => q.mockRange?.(spec.points)[0]?.values ?? []), loading: false, source: 'mock' }
  return live ?? { data: [], loading: true, source: 'prometheus' }
}

/** /api/v1/status/tsdb: what the head block holds and which metrics and labels cost the most. */
export interface TsdbStatus {
  headStats: { numSeries: number; numLabelPairs: number; chunkCount: number; minTime: number; maxTime: number }
  seriesCountByMetricName: { name: string; value: number }[]
  labelValueCountByLabelName: { name: string; value: number }[]
  memoryInBytesByLabelName: { name: string; value: number }[]
  seriesCountByLabelValuePair: { name: string; value: number }[]
}

export function useTsdbStatus(mock: () => TsdbStatus): PromResult<TsdbStatus | null> {
  const [live, setLive] = useState<PromResult<TsdbStatus | null> | null>(null)
  useEffect(() => {
    if (!BASE) return
    let off = false
    get<TsdbStatus>('/api/v1/status/tsdb', { limit: '10' })
      .then((d) => !off && setLive({ data: d, loading: false, source: 'prometheus' }))
      .catch((e) => !off && setLive({ data: null, loading: false, error: String(e.message ?? e), source: 'prometheus' }))
    return () => {
      off = true
    }
  }, [])
  if (!BASE) return { data: mock(), loading: false, source: 'mock' }
  return live ?? { data: null, loading: true, source: 'prometheus' }
}

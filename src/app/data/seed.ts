// Deterministic mock data generators: every reload and every test sees the same app.

export function rng(seed: number) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

export function pick<T>(r: () => number, list: readonly T[]): T {
  return list[Math.floor(r() * list.length)]
}

/**
 * Realistic metric series: a random walk pulled back toward `base` (so it never drifts away),
 * a gentle daily wave, then a 3-point moving average to remove jitter. Clamped to [min, max].
 */
export function walk(seed: number, length: number, base: number, spread: number, min = 0, max = Infinity): number[] {
  const r = rng(seed)
  let v = base
  const raw = Array.from({ length }, (_, i) => {
    v += (r() - 0.5) * spread + (base - v) * 0.18
    return v + Math.sin((i / Math.max(1, length - 1)) * Math.PI * 1.5 + seed) * spread * 0.35
  })
  return raw.map((_, i) => {
    const a = raw[Math.max(0, i - 1)]
    const b = raw[i]
    const c = raw[Math.min(raw.length - 1, i + 1)]
    const avg = (a + 2 * b + c) / 4
    return Math.round(Math.min(max, Math.max(min, avg)) * 10) / 10
  })
}

/**
 * Business metric per day: a growth trend, a weekly rhythm (quieter weekends) and a little noise.
 * `lastWeekday` is the weekday of the final point (0 = Sunday), so dips land on real weekends.
 */
export function daily(seed: number, length: number, base: number, opts: { growth?: number; weekend?: number; noise?: number; lastWeekday?: number } = {}): number[] {
  const { growth = 0.2, weekend = 0.28, noise = 0.07, lastWeekday = 3 } = opts
  const r = rng(seed)
  return Array.from({ length }, (_, i) => {
    const dow = (((lastWeekday - (length - 1 - i)) % 7) + 7) % 7
    const week = dow === 0 || dow === 6 ? 1 - weekend : dow === 5 ? 1 - weekend * 0.35 : 1
    const trend = 1 + growth * (i / Math.max(1, length - 1) - 0.5)
    const jitter = 1 + (r() - 0.5) * 2 * noise
    return Math.round(base * trend * week * jitter * 10) / 10
  })
}

/** Monthly series that grows from `start` to `end` with a seasonal swell and some noise. */
export function monthly(seed: number, length: number, start: number, end: number, season = 0.08, noise = 0.04): number[] {
  const r = rng(seed)
  return Array.from({ length }, (_, i) => {
    const t = i / Math.max(1, length - 1)
    const v = start + (end - start) * t
    return Math.round(v * (1 + Math.sin(t * Math.PI * 2 - 1.2) * season) * (1 + (r() - 0.5) * 2 * noise))
  })
}

/** Fixed "now" so relative times never drift between runs. */
export const NOW = new Date('2026-12-09T14:30:00+07:00')

export function ago(minutes: number) {
  return new Date(NOW.getTime() - minutes * 60_000)
}

export function relative(d: Date) {
  const m = Math.round((NOW.getTime() - d.getTime()) / 60_000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  const days = Math.round(h / 24)
  return days === 1 ? 'yesterday' : `${days} days ago`
}

export const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
export const fmtTime = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
export const money = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)

// Deterministic mock data generators: every reload and every test sees the same app.

export function rng(seed: number) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

export function pick<T>(r: () => number, list: readonly T[]): T {
  return list[Math.floor(r() * list.length)]
}

export function walk(seed: number, length: number, base: number, spread: number, min = 0): number[] {
  const r = rng(seed)
  let v = base
  return Array.from({ length }, () => {
    v = Math.max(min, v + (r() - 0.5) * spread)
    return Math.round(v * 10) / 10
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

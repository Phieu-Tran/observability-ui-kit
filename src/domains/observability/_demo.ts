// Deterministic sample data for the observability docs (the demo app has its own in src/app/data).

export const BUCKETS = ['<25 ms', '25–50', '50–100', '100–200', '200–400', '400–800', '0.8–1.6 s', '>1.6 s']

/** Requests per latency bucket per minute: a log-normal-ish shape whose tail grows when `degrade` kicks in. */
export function heatmap(columns: number, seed = 1, degradeFrom = Infinity) {
  let s = seed * 7919
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  return Array.from({ length: columns }, (_, c) => {
    const tail = c >= degradeFrom ? 1.9 : 1
    const base = 900 + Math.sin(c / 4) * 180
    return BUCKETS.map((_, b) => {
      const centre = 2.3 + (tail - 1) * 1.6
      const w = Math.exp(-((b - centre) ** 2) / (2 * (1.05 * tail) ** 2))
      return Math.round(base * w * (0.85 + r() * 0.3))
    })
  })
}

export const MINUTES = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(2026, 11, 9, 14, 0)
  d.setMinutes(d.getMinutes() - (29 - i) * 2)
  return d.toTimeString().slice(0, 5)
})

export function wave(seed: number, n: number, base: number, amp: number) {
  let s = seed * 104729
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  return Array.from({ length: n }, (_, i) => Math.round((base + Math.sin(i / 3 + seed) * amp + (r() - 0.5) * amp * 0.6) * 10) / 10)
}

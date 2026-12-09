// Deterministic demo data (seeded) so demos and tests render the same every time.
export function series(seed: number, length: number, base: number, spread: number): number[] {
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
  let v = base
  return Array.from({ length }, () => {
    v = Math.max(0, v + (rnd() - 0.5) * spread)
    return Math.round(v * 10) / 10
  })
}

export const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`)
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

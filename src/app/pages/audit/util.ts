import { useSearchParams } from 'react-router-dom'
import type { StatusKind } from '../../../composites/status-dot/component'
import { NOW } from '../../data/seed'
import { PAL } from '../../palette'

/** State that lives in the URL, so a filtered view can be shared as a link. */
export function useUrl() {
  const [params, setParams] = useSearchParams()
  const set = (patch: Record<string, string | null>) =>
    setParams((p) => {
      const n = new URLSearchParams(p)
      Object.entries(patch).forEach(([k, v]) => (v === null || v === '' ? n.delete(k) : n.set(k, v)))
      return n
    })
  return { params, set }
}

/** "12 min", "3 h 05 min", "2 d 4 h". */
export function duration(from: Date, to: Date | null) {
  const m = Math.max(0, Math.round(((to ?? NOW).getTime() - from.getTime()) / 60_000))
  if (m < 1) return '< 1 min'
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  return h < 24 ? `${h} h ${String(m % 60).padStart(2, '0')} min` : `${Math.floor(h / 24)} d ${h % 24} h`
}

/** Exact time: audit records need the second, relative times are only for skimming. */
export const stamp = (d: Date) =>
  `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`

export const RESULT_DOT: Record<string, StatusKind> = { success: PAL.okDot, denied: 'warning', failed: 'error', blocked: 'warning' }

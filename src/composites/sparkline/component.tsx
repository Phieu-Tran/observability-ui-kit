import { useId } from 'react'
import { linePath, seriesColor, smoothPath } from '../_chart/core'

export interface SparklineProps {
  data: number[]
  type?: 'line' | 'area' | 'bar'
  /** Palette slot (0–7) or any CSS color. */
  color?: number | string
  width?: number
  height?: number
  /** Mark the last point. */
  showLast?: boolean
  /** Accessible summary; defaults to first → last values. */
  'aria-label'?: string
  className?: string
  curve?: 'smooth' | 'linear'
}

/** Word-sized trend chart without axes (Tabler sparkline). */
export function Sparkline({ data, type = 'line', color = 0, width = 120, height = 32, showLast, 'aria-label': ariaLabel, className, curve = 'smooth' }: SparklineProps) {
  const gid = useId().replace(/:/g, '')
  const c = typeof color === 'number' ? seriesColor(color) : color
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const pad = 2
  const x = (i: number) => (data.length > 1 ? pad + (i / (data.length - 1)) * (width - pad * 2) : width / 2)
  const y = (v: number) => pad + (height - pad * 2) - ((v - min) / range) * (height - pad * 2)
  const label = ariaLabel ?? `Trend from ${data[0]} to ${data[data.length - 1]}`

  if (type === 'bar') {
    const gap = 2
    const bw = Math.max(1, (width - gap * (data.length - 1)) / data.length)
    const base = Math.min(0, min)
    const yb = (v: number) => height - ((v - base) / (max - base || 1)) * height
    return (
      <svg width={width} height={height} role="img" aria-label={label} className={className}>
        {data.map((v, i) => (
          <rect key={i} x={i * (bw + gap)} y={yb(v)} width={bw} height={Math.max(1, height - yb(v))} rx={Math.min(2, bw / 2)} fill={c} opacity={i === data.length - 1 ? 1 : 0.55} />
        ))}
      </svg>
    )
  }

  const d = (curve === 'smooth' ? smoothPath : linePath)(data.map((v, i) => ({ x: x(i), y: y(v) })))
  return (
    <svg width={width} height={height} role="img" aria-label={label} className={`overflow-visible ${className ?? ''}`}>
      {type === 'area' && (
        <>
          <defs>
            <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={c} stopOpacity={0.3} />
              <stop offset="100%" stopColor={c} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={`${d}L${x(data.length - 1)},${height}L${x(0)},${height}Z`} fill={`url(#${gid})`} />
        </>
      )}
      <path d={d} fill="none" stroke={c} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      {showLast && <circle cx={x(data.length - 1)} cy={y(data[data.length - 1])} r={3} fill={c} stroke="var(--surface)" strokeWidth={2} />}
    </svg>
  )
}

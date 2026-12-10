import { describe, expect, it } from 'vitest'
import { servicesOn, techOf } from './exporters'
import { withRange } from './prom'

describe('exporters', () => {
  it('reads the exporter from common job names', () => {
    expect(techOf('node-exporter')).toBe('node')
    expect(techOf('windows_exporter')).toBe('windows')
    expect(techOf('wmi')).toBe('windows')
    expect(techOf('pg_exporter')).toBe('postgres')
    expect(techOf('redis')).toBe('redis')
    expect(techOf('mongodb-rs0')).toBe('mongodb')
    expect(techOf('es')).toBe('elasticsearch')
    expect(techOf('blackbox-http')).toBeUndefined()
  })

  it('finds the services on one host from up, whatever the jobs are called', () => {
    const up = [
      { metric: { job: 'node-exporter', instance: 'db-1:9100' }, value: 1 },
      { metric: { job: 'postgres_exporter', instance: 'db-1:9187' }, value: 0 },
      { metric: { job: 'redis', instance: 'db-2:9121' }, value: 1 },
    ]
    expect(servicesOn(up, 'db-1')).toEqual([
      { tech: 'node', instance: 'db-1:9100', up: true },
      { tech: 'postgres', instance: 'db-1:9187', up: false },
    ])
  })

  it('puts the dashboard range into range vectors', () => {
    expect(withRange('avg_over_time(probe_success[$range])', '24h')).toBe('avg_over_time(probe_success[24h])')
  })
})

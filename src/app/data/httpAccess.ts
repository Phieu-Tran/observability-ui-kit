// Nginx access log lines as the "Nginx access" stream holds them, deterministic and spread over the chosen range.
// Field names in comments are Nginx's own (log_format), so mapping a real stream is one function.

import { ago, pick, rng } from './seed'
import type { TimeRange } from './telemetry'
import { rangeMinutes } from './access'

export interface AccessLine {
  id: string
  /** $time_iso8601 */
  time: Date
  /** $request_method */
  method: string
  /** $uri, without the query string (it may hold tokens) */
  path: string
  /** $status */
  status: number
  /** $request_time in ms */
  ms: number
  /** $body_bytes_sent */
  bytes: number
  /** $remote_addr */
  ip: string
  country: string
  /** $http_user_agent, shortened to a name */
  agent: string
  bot: boolean
  /** $http_referer host */
  referrer?: string
  /** upstream */
  service: string
  asset: boolean
}

export const COUNTRIES: Record<string, { lat: number; lon: number }> = {
  Vietnam: { lat: 14.06, lon: 108.28 },
  Singapore: { lat: 1.35, lon: 103.82 },
  Germany: { lat: 51.16, lon: 10.45 },
  Japan: { lat: 36.2, lon: 138.25 },
  'United States': { lat: 39.8, lon: -98.58 },
  'United Kingdom': { lat: 54, lon: -2 },
  Australia: { lat: -25.27, lon: 133.78 },
  Romania: { lat: 45.94, lon: 24.97 },
}

const ROUTES: { path: string; method: string; service: string; ms: number; bytes: number; w: number }[] = [
  { path: '/', method: 'GET', service: 'api-gateway', ms: 42, bytes: 18_400, w: 14 },
  { path: '/search', method: 'GET', service: 'search', ms: 120, bytes: 9_200, w: 16 },
  { path: '/cart', method: 'GET', service: 'checkout', ms: 64, bytes: 4_100, w: 12 },
  { path: '/checkout', method: 'POST', service: 'checkout', ms: 310, bytes: 2_300, w: 7 },
  { path: '/charge', method: 'POST', service: 'billing', ms: 420, bytes: 900, w: 5 },
  { path: '/session', method: 'POST', service: 'auth', ms: 88, bytes: 1_200, w: 6 },
  { path: '/products/lamp-arc', method: 'GET', service: 'api-gateway', ms: 71, bytes: 22_800, w: 9 },
  { path: '/assets/app.js', method: 'GET', service: 'api-gateway', ms: 9, bytes: 312_000, w: 16 },
  { path: '/assets/app.css', method: 'GET', service: 'api-gateway', ms: 7, bytes: 64_000, w: 11 },
  { path: '/images/hero.webp', method: 'GET', service: 'api-gateway', ms: 14, bytes: 188_000, w: 8 },
]
const BAG = ROUTES.flatMap((r) => Array.from({ length: r.w }, () => r))
const AGENTS = ['Chrome', 'Chrome', 'Chrome', 'Safari', 'Safari', 'Edge', 'Firefox', 'Acme mobile app']
const BOTS = ['Googlebot', 'bingbot', 'UptimeRobot']
const REFERRERS = ['google.com', 'google.com', 'facebook.com', 'news.ycombinator.com', 'zalo.me', undefined, undefined, undefined, undefined]
const HOME = ['Vietnam', 'Vietnam', 'Vietnam', 'Vietnam', 'Singapore', 'Singapore', 'Germany', 'Japan', 'United States', 'United Kingdom', 'Australia']
const SCAN = ['/wp-login.php', '/.env', '/phpmyadmin/', '/.git/config', '/wp-login.php']
export const SCANNER_IP = '198.51.100.23'

export const LINES = 1600

export function accessLines(range: TimeRange): AccessLine[] {
  const r = rng(3301)
  const total = rangeMinutes(range)
  const clients = Array.from({ length: 90 }, (_, i) => ({ ip: `203.0.113.${(i * 7) % 254 + 1}`, country: pick(r, HOME), agent: pick(r, AGENTS), referrer: pick(r, REFERRERS) }))
  return Array.from({ length: LINES }, (_, i) => {
    // 0 is now, 1 the start of the range.
    const back = i / LINES
    const time = ago(back * total + r() * (total / LINES))
    // A scanner looks for open doors for a short while.
    if (back > 0.52 && back < 0.6 && r() < 0.45) {
      return { id: `h${i}`, time, method: 'GET', path: pick(r, SCAN), status: r() < 0.25 ? 403 : 404, ms: 3 + Math.round(r() * 6), bytes: 548, ip: SCANNER_IP, country: 'Romania', agent: 'python-requests', bot: true, service: 'api-gateway', asset: false }
    }
    const route = pick(r, BAG)
    const isBot = r() < 0.07
    const client = pick(r, clients)
    const roll = r()
    // Billing's database went down near the end of the range: /charge fails, /checkout waits for it.
    const down = back < 0.14 && (route.service === 'billing' || (route.path === '/checkout' && r() < 0.5))
    const status = down ? pick(r, [502, 504, 504]) : roll < 0.004 ? 500 : roll < 0.02 ? 404 : roll < 0.032 && route.path === '/session' ? 401 : roll < 0.09 && route.path.includes('.') ? 304 : roll < 0.05 ? 301 : route.method === 'POST' ? 201 : 200
    return {
      id: `h${i}`,
      time,
      method: route.method,
      path: route.path,
      status,
      ms: down ? 8000 + Math.round(r() * 22_000) : Math.max(2, Math.round(route.ms * (0.5 + r() ** 3 * 4))),
      bytes: status === 304 ? 0 : status >= 400 ? 548 : Math.round(route.bytes * (0.7 + r() * 0.6)),
      ip: isBot ? `192.0.2.${40 + Math.floor(r() * 6)}` : client.ip,
      country: isBot ? 'United States' : client.country,
      agent: isBot ? pick(r, BOTS) : client.agent,
      bot: isBot,
      referrer: isBot ? undefined : client.referrer,
      service: route.service,
      asset: /\.(js|css|webp|ico|png|svg)$/.test(route.path),
    }
  })
}

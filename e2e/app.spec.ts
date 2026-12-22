import { expect, test } from '@playwright/test'
import { checkPage } from './check-page'

// Every page of the Acme Console demo app: no console errors in light/dark, axe-clean (strict).
const ROUTES = [
  '/', '/dashboards/analytics', '/dashboards/crm', '/dashboards/finance', '/observability', '/observability/metrics', '/observability/logs', '/observability/traces', '/observability/traces/9f3a31af',
  '/observability/alerts', '/observability/incidents', '/observability/incidents/INC-213', '/observability/hosts', '/status', '/inbox', '/chat', '/tasks', '/calendar', '/files',
  '/users', '/users/u5', '/profile', '/settings', '/billing', '/billing/invoices/INV-2026-012', '/changelog',
  '/landing', '/pricing', '/faq', '/checkout', '/onboarding',
  '/sign-in', '/sign-up', '/forgot-password', '/two-factor', '/404', '/500', '/maintenance', '/trial-ended', '/search?q=checkout', '/tasks?view=list',
  '/sign-in/illustration', '/sign-in/magic-link', '/verify-email', '/lock', '/cart', '/careers', '/terms', '/about', '/blank', '/observability/services',
  '/observability/kubernetes', '/observability/hosts?host=sgp-pg-02',
  '/observability/kubernetes?view=timeline', '/observability/logs?view=patterns', '/observability/services?service=billing',
  '/observability/issues', '/observability/issues/ACME-1F3', '/dashboards/production',
  '/observability/hosts/sgp-pg-03', '/observability/hosts/sgp-pg-02?tab=postgres', '/observability/hosts/hcm-win-02', '/observability/hosts/sgp-vm-01?tab=kafka',
  '/observability/hosts/sgp-vm-03?tab=graylog', '/observability/hosts/sgp-pg-04?tab=mongodb', '/observability/hosts/sgp-vm-02?tab=elasticsearch', '/observability/hosts/sgp-sw-01',
  '/observability/hosts?view=services', '/observability/endpoints', '/observability/endpoints?tab=certificates', '/observability/endpoints?tab=domains',
  '/observability/endpoints?target=https%3A%2F%2Fbilling.acme.io%2Fhealth', '/observability/logs?stream=61b2a0f3c1e4',
  '/observability/alerts?tab=silences', '/observability/alerts?tab=history', '/observability/alerts?watchdog=missing', '/observability/hosts?view=services&show=coverage',
  '/observability/hosts/sgp-pg-03?tab=system', '/observability/hosts/sgp-vm-04?tab=graylog',
  '/observability/hosts?group=site', '/observability/hosts?q=sgp-pg', '/observability/hosts?view=list', '/observability/hosts?fleet=large',
  '/observability/hosts?fleet=large&view=list', '/observability/hosts?fleet=large&scope=cluster%3Asgp-vsphere-02',
  '/observability/hosts?split=project&group=cluster', '/observability/hosts?scope=job%3Apostgres', '/observability/hosts?view=list&project=checkout,billing&g1=service&g2=project',
  '/observability/hosts?view=list&host=sgp-pg-03', '/observability/hosts?view=list&fleet=large',
  '/audit', '/audit?event=ev9', '/audit?group=security', '/audit?tab=signins', '/audit?tab=sessions', '/audit?tab=sessions&kind=infra&state=all', '/audit/sessions/as_de0a47?t=100', '/audit/sessions/as_832b69', '/audit/sessions/nope',
  '/observability/logs?stream=61b7c2d1e0a9', '/observability/hosts/sgp-pg-02?tab=access',
  '/tasks?view=timeline', '/shop', '/shop/lamp-arc', '/blog', '/blog/calmer-on-call', '/help', '/help/escalation-policies',
]

for (const url of ROUTES) {
  test(`app ${url}: light + dark, axe (strict)`, async ({ page }) => {
    const r = await checkPage(page, { url, key: `app:${url}` })
    expect(r.light.errors, 'light console errors').toEqual([])
    expect(r.dark.errors, 'dark console errors').toEqual([])
    expect(r.axe.ids, 'axe violations').toEqual([])
  })
}

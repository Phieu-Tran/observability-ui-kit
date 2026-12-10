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
]

for (const url of ROUTES) {
  test(`app ${url}: light + dark, axe (strict)`, async ({ page }) => {
    const r = await checkPage(page, { url, key: `app:${url}` })
    expect(r.light.errors, 'light console errors').toEqual([])
    expect(r.dark.errors, 'dark console errors').toEqual([])
    expect(r.axe.ids, 'axe violations').toEqual([])
  })
}

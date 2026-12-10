import { BrowserRouter, Route, Routes, useHref, useNavigate } from 'react-router-dom'
import { RouterProvider, Toast } from '@heroui/react'
import type { ReactNode } from 'react'
import { ForgotPassword, LockScreen, MagicLink, SignIn, SignInIllustration, SignUp, TwoFactor, VerifyEmail } from './app/pages/Auth'
import { Blank } from './app/pages/Blank'
import { About, Careers, Terms } from './app/pages/site/Company'
import { ServiceCatalog } from './app/pages/obs/Services'
import { Kubernetes } from './app/pages/obs/Kubernetes'
import { HostDetail } from './app/pages/obs/HostDetail'
import { Endpoints } from './app/pages/obs/Endpoints'
import { IssueDetail, IssueList } from './app/pages/obs/Issues'
import { DashboardBuilder } from './app/pages/dashboards/Builder'
import { Billing, Invoice } from './app/pages/Billing'
import { CalendarPage } from './app/pages/CalendarPage'
import { Changelog } from './app/pages/Changelog'
import { Chat } from './app/pages/Chat'
import { Dashboard } from './app/pages/Dashboard'
import { Files } from './app/pages/Files'
import { Inbox } from './app/pages/Inbox'
import { Tasks } from './app/pages/Tasks'
import { Alerts } from './app/pages/obs/Alerts'
import { AnalyticsDashboard } from './app/pages/dashboards/Analytics'
import { Faq, Landing, Pricing } from './app/pages/site/Marketing'
import { Cart, Checkout, Onboarding } from './app/pages/site/Flows'
import { CrmDashboard } from './app/pages/dashboards/Crm'
import { FinanceDashboard } from './app/pages/dashboards/Finance'
import { IncidentDetail, IncidentList } from './app/pages/obs/Incidents'
import { Hosts } from './app/pages/obs/Hosts'
import { Logs } from './app/pages/obs/Logs'
import { Metrics } from './app/pages/obs/Metrics'
import { ObsOverview } from './app/pages/obs/ObsOverview'
import { StatusPage } from './app/pages/obs/StatusPage'
import { TraceDetail, TraceList } from './app/pages/obs/Traces'
import { MaintenancePage, NotFoundPage, ServerErrorPage, TrialEndedPage } from './app/pages/ErrorPages'
import { Search } from './app/pages/Search'
import { Profile } from './app/pages/Profile'
import { Settings } from './app/pages/Settings'
import { Users } from './app/pages/Users'
import { blocks, composites, observability, templates } from './showcase/catalog'
import { CompositePage } from './showcase/pages/CompositePage'
import { GettingStarted } from './showcase/pages/GettingStarted'
import { LayerList } from './showcase/pages/LayerList'
import { NotFound } from './showcase/pages/NotFound'
import { Overview } from './showcase/pages/Overview'
import { PrimitivePage } from './showcase/pages/PrimitivePage'

// External URLs must pass through untouched; react-router would resolve them as relative paths.
const isExternal = (to: string) => /^[a-z]+:/i.test(to)

function useHrefSafe(to: string) {
  const internal = useHref(isExternal(to) ? '/' : to)
  return isExternal(to) ? to : internal
}

// Lets HeroUI links (React Aria) navigate client-side through react-router.
export function HeroRouter({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  return (
    <RouterProvider navigate={(to) => (isExternal(to) ? window.location.assign(to) : navigate(to))} useHref={useHrefSafe}>
      {children}
    </RouterProvider>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      {/* The demo product: every page is a feature composed from the kit. */}
      <Route path="/" element={<Dashboard />} />
      <Route path="/observability" element={<ObsOverview />} />
      <Route path="/observability/metrics" element={<Metrics />} />
      <Route path="/observability/logs" element={<Logs />} />
      <Route path="/observability/traces" element={<TraceList />} />
      <Route path="/observability/traces/:id" element={<TraceDetail />} />
      <Route path="/landing" element={<Landing />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/faq" element={<Faq />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/dashboards/analytics" element={<AnalyticsDashboard />} />
      <Route path="/dashboards/crm" element={<CrmDashboard />} />
      <Route path="/dashboards/finance" element={<FinanceDashboard />} />
      <Route path="/observability/alerts" element={<Alerts />} />
      <Route path="/observability/incidents" element={<IncidentList />} />
      <Route path="/observability/incidents/:id" element={<IncidentDetail />} />
      <Route path="/observability/hosts" element={<Hosts />} />
      <Route path="/observability/hosts/:id" element={<HostDetail />} />
      <Route path="/observability/endpoints" element={<Endpoints />} />
      <Route path="/status" element={<StatusPage />} />
      <Route path="/users" element={<Users />} />
      <Route path="/users/:id" element={<Profile />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/billing" element={<Billing />} />
      <Route path="/billing/invoices/:id" element={<Invoice />} />
      <Route path="/inbox" element={<Inbox />} />
      <Route path="/chat" element={<Chat />} />
      <Route path="/tasks" element={<Tasks />} />
      <Route path="/calendar" element={<CalendarPage />} />
      <Route path="/files" element={<Files />} />
      <Route path="/changelog" element={<Changelog />} />
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/sign-up" element={<SignUp />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/two-factor" element={<TwoFactor />} />
      <Route path="/sign-in/illustration" element={<SignInIllustration />} />
      <Route path="/sign-in/magic-link" element={<MagicLink />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/lock" element={<LockScreen />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/careers" element={<Careers />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/about" element={<About />} />
      <Route path="/blank" element={<Blank />} />
      <Route path="/observability/services" element={<ServiceCatalog />} />
      <Route path="/observability/kubernetes" element={<Kubernetes />} />
      <Route path="/observability/issues" element={<IssueList />} />
      <Route path="/observability/issues/:id" element={<IssueDetail />} />
      <Route path="/dashboards/production" element={<DashboardBuilder />} />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="/500" element={<ServerErrorPage />} />
      <Route path="/maintenance" element={<MaintenancePage />} />
      <Route path="/trial-ended" element={<TrialEndedPage />} />
      <Route path="/search" element={<Search />} />

      {/* Component library reference. */}
      <Route path="/kit" element={<Overview />} />
      <Route path="/kit/getting-started" element={<GettingStarted />} />
      <Route path="/kit/primitives/:slug" element={<PrimitivePage />} />
      <Route path="/kit/composites/:slug" element={<CompositePage />} />
      <Route
        path="/kit/composites"
        element={<LayerList title="Layer 2 · Composites" intro="Components HeroUI does not ship, built from HeroUI primitives to cover Ant Design and Tabler." items={[...composites, ...observability]} />}
      />
      <Route path="/kit/blocks/:slug" element={<CompositePage kind="block" />} />
      <Route path="/kit/blocks" element={<LayerList title="Layer 3 · Blocks" intro="Reusable page sections. Data comes in through props and actions go out through callbacks, so a block can be copied into another project as is." items={blocks} />} />
      <Route path="/kit/templates" element={<LayerList title="Layer 4 · Templates" intro="Complete pages in 9 packs, including observability." items={templates} />} />
      <Route path="/kit/*" element={<NotFound />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <HeroRouter>
        <AppRoutes />
        <Toast.Provider />
      </HeroRouter>
    </BrowserRouter>
  )
}

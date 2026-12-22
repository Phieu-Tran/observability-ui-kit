import { BrowserRouter, Navigate, Route, Routes, useHref, useNavigate } from 'react-router-dom'
import { RouterProvider, Spinner, Toast } from '@heroui/react'
import { lazy, Suspense, type ReactNode } from 'react'
import { TopLoadingBar } from './composites/top-loading-bar/component'

// Every page is its own chunk, loaded when its route is opened (the first load only fetches the page you open).
const ForgotPassword = lazy(() => import('./app/pages/Auth').then((m) => ({ default: m.ForgotPassword })))
const LockScreen = lazy(() => import('./app/pages/Auth').then((m) => ({ default: m.LockScreen })))
const MagicLink = lazy(() => import('./app/pages/Auth').then((m) => ({ default: m.MagicLink })))
const SignIn = lazy(() => import('./app/pages/Auth').then((m) => ({ default: m.SignIn })))
const SignInIllustration = lazy(() => import('./app/pages/Auth').then((m) => ({ default: m.SignInIllustration })))
const SignUp = lazy(() => import('./app/pages/Auth').then((m) => ({ default: m.SignUp })))
const TwoFactor = lazy(() => import('./app/pages/Auth').then((m) => ({ default: m.TwoFactor })))
const VerifyEmail = lazy(() => import('./app/pages/Auth').then((m) => ({ default: m.VerifyEmail })))
const Blank = lazy(() => import('./app/pages/Blank').then((m) => ({ default: m.Blank })))
const About = lazy(() => import('./app/pages/site/Company').then((m) => ({ default: m.About })))
const Careers = lazy(() => import('./app/pages/site/Company').then((m) => ({ default: m.Careers })))
const Terms = lazy(() => import('./app/pages/site/Company').then((m) => ({ default: m.Terms })))
const ServiceCatalog = lazy(() => import('./app/pages/obs/Services').then((m) => ({ default: m.ServiceCatalog })))
const Kubernetes = lazy(() => import('./app/pages/obs/Kubernetes').then((m) => ({ default: m.Kubernetes })))
const HostDetail = lazy(() => import('./app/pages/obs/HostDetail').then((m) => ({ default: m.HostDetail })))
const Endpoints = lazy(() => import('./app/pages/obs/Endpoints').then((m) => ({ default: m.Endpoints })))
const IssueDetail = lazy(() => import('./app/pages/obs/Issues').then((m) => ({ default: m.IssueDetail })))
const IssueList = lazy(() => import('./app/pages/obs/Issues').then((m) => ({ default: m.IssueList })))
const DashboardBuilder = lazy(() => import('./app/pages/dashboards/Builder').then((m) => ({ default: m.DashboardBuilder })))
const Billing = lazy(() => import('./app/pages/Billing').then((m) => ({ default: m.Billing })))
const Invoice = lazy(() => import('./app/pages/Billing').then((m) => ({ default: m.Invoice })))
const CalendarPage = lazy(() => import('./app/pages/CalendarPage').then((m) => ({ default: m.CalendarPage })))
const Changelog = lazy(() => import('./app/pages/Changelog').then((m) => ({ default: m.Changelog })))
const Chat = lazy(() => import('./app/pages/Chat').then((m) => ({ default: m.Chat })))
const Dashboard = lazy(() => import('./app/pages/Dashboard').then((m) => ({ default: m.Dashboard })))
const Files = lazy(() => import('./app/pages/Files').then((m) => ({ default: m.Files })))
const Inbox = lazy(() => import('./app/pages/Inbox').then((m) => ({ default: m.Inbox })))
const Tasks = lazy(() => import('./app/pages/Tasks').then((m) => ({ default: m.Tasks })))
const Alerts = lazy(() => import('./app/pages/obs/Alerts').then((m) => ({ default: m.Alerts })))
const AnalyticsDashboard = lazy(() => import('./app/pages/dashboards/Analytics').then((m) => ({ default: m.AnalyticsDashboard })))
const Faq = lazy(() => import('./app/pages/site/Marketing').then((m) => ({ default: m.Faq })))
const Landing = lazy(() => import('./app/pages/site/Marketing').then((m) => ({ default: m.Landing })))
const Pricing = lazy(() => import('./app/pages/site/Marketing').then((m) => ({ default: m.Pricing })))
const Cart = lazy(() => import('./app/pages/site/Flows').then((m) => ({ default: m.Cart })))
const Checkout = lazy(() => import('./app/pages/site/Flows').then((m) => ({ default: m.Checkout })))
const Onboarding = lazy(() => import('./app/pages/site/Flows').then((m) => ({ default: m.Onboarding })))
const CrmDashboard = lazy(() => import('./app/pages/dashboards/Crm').then((m) => ({ default: m.CrmDashboard })))
const FinanceDashboard = lazy(() => import('./app/pages/dashboards/Finance').then((m) => ({ default: m.FinanceDashboard })))
const IncidentDetail = lazy(() => import('./app/pages/obs/Incidents').then((m) => ({ default: m.IncidentDetail })))
const IncidentList = lazy(() => import('./app/pages/obs/Incidents').then((m) => ({ default: m.IncidentList })))
const Hosts = lazy(() => import('./app/pages/obs/Hosts').then((m) => ({ default: m.Hosts })))
const Logs = lazy(() => import('./app/pages/obs/Logs').then((m) => ({ default: m.Logs })))
const Metrics = lazy(() => import('./app/pages/obs/Metrics').then((m) => ({ default: m.Metrics })))
const ObsOverview = lazy(() => import('./app/pages/obs/ObsOverview').then((m) => ({ default: m.ObsOverview })))
const StatusPage = lazy(() => import('./app/pages/obs/StatusPage').then((m) => ({ default: m.StatusPage })))
const TraceDetail = lazy(() => import('./app/pages/obs/Traces').then((m) => ({ default: m.TraceDetail })))
const TraceList = lazy(() => import('./app/pages/obs/Traces').then((m) => ({ default: m.TraceList })))
const MaintenancePage = lazy(() => import('./app/pages/ErrorPages').then((m) => ({ default: m.MaintenancePage })))
const NotFoundPage = lazy(() => import('./app/pages/ErrorPages').then((m) => ({ default: m.NotFoundPage })))
const ServerErrorPage = lazy(() => import('./app/pages/ErrorPages').then((m) => ({ default: m.ServerErrorPage })))
const TrialEndedPage = lazy(() => import('./app/pages/ErrorPages').then((m) => ({ default: m.TrialEndedPage })))
const Search = lazy(() => import('./app/pages/Search').then((m) => ({ default: m.Search })))
const Shop = lazy(() => import('./app/pages/site/Shop').then((m) => ({ default: m.Shop })))
const ProductPage = lazy(() => import('./app/pages/site/Shop').then((m) => ({ default: m.ProductPage })))
const Blog = lazy(() => import('./app/pages/site/Content').then((m) => ({ default: m.Blog })))
const BlogPostPage = lazy(() => import('./app/pages/site/Content').then((m) => ({ default: m.BlogPostPage })))
const HelpCenterPage = lazy(() => import('./app/pages/site/Content').then((m) => ({ default: m.HelpCenterPage })))
const HelpArticlePage = lazy(() => import('./app/pages/site/Content').then((m) => ({ default: m.HelpArticlePage })))
const Profile = lazy(() => import('./app/pages/Profile').then((m) => ({ default: m.Profile })))
const Settings = lazy(() => import('./app/pages/Settings').then((m) => ({ default: m.Settings })))
const AuditAccess = lazy(() => import('./app/pages/audit/AuditAccess').then((m) => ({ default: m.AuditAccess })))
const SessionDetail = lazy(() => import('./app/pages/audit/SessionDetail').then((m) => ({ default: m.SessionDetail })))
const Users = lazy(() => import('./app/pages/Users').then((m) => ({ default: m.Users })))
const CompositePage = lazy(() => import('./showcase/pages/CompositePage').then((m) => ({ default: m.CompositePage })))
const GettingStarted = lazy(() => import('./showcase/pages/GettingStarted').then((m) => ({ default: m.GettingStarted })))
const CompositesList = lazy(() => import('./showcase/pages/LayerPages').then((m) => ({ default: m.CompositesList })))
const BlocksList = lazy(() => import('./showcase/pages/LayerPages').then((m) => ({ default: m.BlocksList })))
const TemplatesList = lazy(() => import('./showcase/pages/LayerPages').then((m) => ({ default: m.TemplatesList })))
const NotFound = lazy(() => import('./showcase/pages/NotFound').then((m) => ({ default: m.NotFound })))
const Overview = lazy(() => import('./showcase/pages/Overview').then((m) => ({ default: m.Overview })))
const PrimitivePage = lazy(() => import('./showcase/pages/PrimitivePage').then((m) => ({ default: m.PrimitivePage })))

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

function PageLoading() {
  return (
    <>
      {/* Shown while a page's code downloads: the bar for the wait, the spinner after a moment. */}
      <TopLoadingBar loading />
      <div className="flex min-h-dvh items-center justify-center" role="status" aria-label="Loading page">
        <Spinner />
      </div>
    </>
  )
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoading />}>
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
      {/* The drafts of December 2026 now live in the Hosts page: By host (tree + map split by job) and List. */}
      <Route path="/observability/hosts-by-project" element={<Navigate to="/observability/hosts" replace />} />
      <Route path="/observability/host-inventory" element={<Navigate to="/observability/hosts?view=list" replace />} />
      <Route path="/observability/hosts/:id" element={<HostDetail />} />
      <Route path="/observability/endpoints" element={<Endpoints />} />
      <Route path="/status" element={<StatusPage />} />
      <Route path="/users" element={<Users />} />
      <Route path="/users/:id" element={<Profile />} />
      <Route path="/audit" element={<AuditAccess />} />
      <Route path="/audit/sessions/:id" element={<SessionDetail />} />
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
      <Route path="/shop" element={<Shop />} />
      <Route path="/shop/:id" element={<ProductPage />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<BlogPostPage />} />
      <Route path="/help" element={<HelpCenterPage />} />
      <Route path="/help/:slug" element={<HelpArticlePage />} />

      {/* Component library reference. */}
      <Route path="/kit" element={<Overview />} />
      <Route path="/kit/getting-started" element={<GettingStarted />} />
      <Route path="/kit/primitives/:slug" element={<PrimitivePage />} />
      <Route path="/kit/composites/:slug" element={<CompositePage />} />
      <Route
        path="/kit/composites"
        element={<CompositesList />}
      />
      <Route path="/kit/blocks/:slug" element={<CompositePage kind="block" />} />
      <Route path="/kit/blocks" element={<BlocksList />} />
      <Route path="/kit/templates" element={<TemplatesList />} />
      <Route path="/kit/*" element={<NotFound />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </Suspense>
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

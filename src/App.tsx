import { BrowserRouter, Route, Routes, useHref, useNavigate } from 'react-router-dom'
import { RouterProvider, Toast } from '@heroui/react'
import type { ReactNode } from 'react'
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
      <Route path="/" element={<Overview />} />
      <Route path="/getting-started" element={<GettingStarted />} />
      <Route path="/primitives/:slug" element={<PrimitivePage />} />
      <Route path="/composites/:slug" element={<CompositePage />} />
      <Route
        path="/composites"
        element={<LayerList title="Layer 2 · Composites" intro="Components HeroUI does not ship, built from HeroUI primitives to cover Ant Design and Tabler." items={[...composites, ...observability]} />}
      />
      <Route path="/blocks" element={<LayerList title="Layer 3 · Blocks" intro="Reusable page sections drawn from Tabler’s page catalog." items={blocks} />} />
      <Route path="/templates" element={<LayerList title="Layer 4 · Templates" intro="Complete pages in 9 packs, including observability." items={templates} />} />
      <Route path="*" element={<NotFound />} />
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

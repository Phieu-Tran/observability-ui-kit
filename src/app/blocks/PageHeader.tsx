import type { ReactNode } from 'react'

/** Page title row: pretitle, title, description and actions (Tabler page header). */
export function PageHeader({ pretitle, title, description, actions, children }: { pretitle?: string; title: ReactNode; description?: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          {pretitle && <span className="text-xs font-semibold tracking-wide text-muted uppercase">{pretitle}</span>}
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description && <p className="max-w-2xl text-sm text-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  )
}

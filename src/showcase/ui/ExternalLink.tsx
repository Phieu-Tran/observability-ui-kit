import { Link } from '@heroui/react'
import { ArrowUpRightFromSquare } from '@gravity-ui/icons'

export function ExternalLink({ href, children }: { href?: string; children: string }) {
  if (!href) return null
  return (
    <Link href={href} target="_blank" rel="noreferrer" className="text-sm">
      {children}
      <ArrowUpRightFromSquare className="size-3" />
    </Link>
  )
}
